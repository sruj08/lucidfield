import { compileMathExpression, differentiateAst, evaluateAst } from "../astParser";
import type { ScalarSurfaceSceneIR } from "../schema";

export interface SurfaceMeshBuffers {
  readonly resolution: number;
  readonly vertexCount: number;
  readonly positions: Float32Array;
  readonly normals: Float32Array;
  readonly colors: Float32Array;
  readonly indices: Uint32Array;
  readonly zMin: number;
  readonly zMax: number;
}

export interface SurfaceProbeReadout {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly dfdx: number;
  readonly dfdy: number;
  readonly gradMagnitude: number;
  readonly normal: [number, number, number];
  readonly classification: "critical" | "ascending" | "steep";
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.min(Math.max(v, lo), hi);
}

/**
 * Maps normalized height t in [0, 1] onto a calm, colorblind-safe Okabe-Ito-inspired
 * light-stage ramp: soft cobalt (#0B57D0) -> deep teal (#0F766E) -> warm amber (#D97706).
 */
function heightToRgb(t: number): [number, number, number] {
  const u = clamp(t, 0, 1);
  if (u < 0.5) {
    const k = u * 2;
    // Cobalt (11, 87, 208) -> Teal (15, 118, 110)
    return [
      (11 + (15 - 11) * k) / 255,
      (87 + (118 - 87) * k) / 255,
      (208 + (110 - 208) * k) / 255,
    ];
  }
  const k = (u - 0.5) * 2;
  // Teal (15, 118, 110) -> Amber (217, 119, 6)
  return [
    (15 + (217 - 15) * k) / 255,
    (118 + (119 - 118) * k) / 255,
    (110 + (6 - 110) * k) / 255,
  ];
}

function buildEnv(scene: ScalarSurfaceSceneIR, overrides?: Record<string, number>): Record<string, number> {
  const env: Record<string, number> = {};
  for (const p of scene.parameters) {
    env[p.id] = overrides && overrides[p.id] !== undefined ? overrides[p.id]! : p.value;
  }
  return env;
}

export function allocateSurfaceBuffers(resolution: number): SurfaceMeshBuffers {
  const n = Math.max(8, Math.min(96, Math.floor(resolution)));
  const vertexCount = (n + 1) * (n + 1);
  const quadCount = n * n;
  const positions = new Float32Array(vertexCount * 3);
  const normals = new Float32Array(vertexCount * 3);
  const colors = new Float32Array(vertexCount * 3);
  const indices = new Uint32Array(quadCount * 6);

  let ptr = 0;
  for (let iy = 0; iy < n; iy++) {
    for (let ix = 0; ix < n; ix++) {
      const a = iy * (n + 1) + ix;
      const b = a + 1;
      const c = a + (n + 1);
      const d = c + 1;
      indices[ptr++] = a;
      indices[ptr++] = c;
      indices[ptr++] = b;
      indices[ptr++] = b;
      indices[ptr++] = c;
      indices[ptr++] = d;
    }
  }

  return {
    resolution: n,
    vertexCount,
    positions,
    normals,
    colors,
    indices,
    zMin: -1,
    zMax: 1,
  };
}

/**
 * Fills pre-allocated Float32Arrays in-place (zero per-frame heap churn when reused).
 * Uses right-handed Three.js Y-up coordinates: (threeX, threeY, threeZ) = (mathX, mathZ, -mathY).
 */
export function fillSurfaceBuffers(
  scene: ScalarSurfaceSceneIR,
  target: SurfaceMeshBuffers,
  paramOverrides?: Record<string, number>
): { zMin: number; zMax: number } {
  const n = target.resolution;
  const baseEnv = buildEnv(scene, paramOverrides);
  const compiled = compileMathExpression(scene.fxy);
  const dfdxAst = differentiateAst(compiled.ast, "x");
  const dfdyAst = differentiateAst(compiled.ast, "y");

  const { xMin, xMax, yMin, yMax } = scene.domain;
  const dx = (xMax - xMin) / n;
  const dy = (yMax - yMin) / n;

  const Z_CLIP = 3.2;
  let zMin = Number.POSITIVE_INFINITY;
  let zMax = Number.NEGATIVE_INFINITY;

  // First pass: positions & analytic normals
  let idx = 0;
  for (let iy = 0; iy <= n; iy++) {
    const y = yMin + iy * dy;
    for (let ix = 0; ix <= n; ix++) {
      const x = xMin + ix * dx;
      const env = { ...baseEnv, x, y };
      const rawZ = compiled.evaluate(env);
      const z = Number.isFinite(rawZ) ? clamp(rawZ, -Z_CLIP, Z_CLIP) : 0;

      if (z < zMin) zMin = z;
      if (z > zMax) zMax = z;

      const gxRaw = evaluateAst(dfdxAst, env);
      const gyRaw = evaluateAst(dfdyAst, env);
      const gx = Number.isFinite(gxRaw) ? clamp(gxRaw, -12, 12) : 0;
      const gy = Number.isFinite(gyRaw) ? clamp(gyRaw, -12, 12) : 0;

      // In math coords normal is (-gx, -gy, 1); mapped to Three.js (x, z, -y) => (-gx, 1, gy)
      const nLen = Math.hypot(-gx, 1, gy) || 1;

      target.positions[idx] = x;
      target.positions[idx + 1] = z;
      target.positions[idx + 2] = -y;

      target.normals[idx] = -gx / nLen;
      target.normals[idx + 1] = 1 / nLen;
      target.normals[idx + 2] = gy / nLen;
      idx += 3;
    }
  }

  if (!Number.isFinite(zMin) || !Number.isFinite(zMax) || Math.abs(zMax - zMin) < 1e-6) {
    zMin = -1;
    zMax = 1;
  }

  // Second pass: height-mapped Okabe-Ito vertex colors
  const span = zMax - zMin;
  for (let v = 0; v < target.vertexCount; v++) {
    const offset = v * 3;
    const z = target.positions[offset + 1]!;
    const [r, g, b] = heightToRgb((z - zMin) / span);
    target.colors[offset] = r;
    target.colors[offset + 1] = g;
    target.colors[offset + 2] = b;
  }

  return { zMin, zMax };
}

export function evaluateSurfaceProbe(
  scene: ScalarSurfaceSceneIR,
  px: number,
  py: number,
  paramOverrides?: Record<string, number>
): SurfaceProbeReadout {
  const x = clamp(px, scene.domain.xMin, scene.domain.xMax);
  const y = clamp(py, scene.domain.yMin, scene.domain.yMax);
  const env = { ...buildEnv(scene, paramOverrides), x, y };

  const compiled = compileMathExpression(scene.fxy);
  const dfdxAst = differentiateAst(compiled.ast, "x");
  const dfdyAst = differentiateAst(compiled.ast, "y");

  const zRaw = compiled.evaluate(env);
  const z = Number.isFinite(zRaw) ? clamp(zRaw, -3.2, 3.2) : 0;
  const dfdx = evaluateAst(dfdxAst, env);
  const dfdy = evaluateAst(dfdyAst, env);
  const gx = Number.isFinite(dfdx) ? dfdx : 0;
  const gy = Number.isFinite(dfdy) ? dfdy : 0;
  const gradMagnitude = Math.hypot(gx, gy);
  const nLen = Math.hypot(-gx, 1, gy) || 1;

  const classification: SurfaceProbeReadout["classification"] =
    gradMagnitude < 0.08 ? "critical" : gradMagnitude > 2.0 ? "steep" : "ascending";

  return {
    x,
    y,
    z,
    dfdx: gx,
    dfdy: gy,
    gradMagnitude,
    normal: [-gx / nLen, 1 / nLen, gy / nLen],
    classification,
  };
}
