import { compileMathExpression, differentiateAst, evaluateAst } from "../astParser";
import type { Vec3 } from "../mathUtils";
import type { VectorFieldSceneIR } from "../schema";

export interface FieldArrowSample {
  readonly origin: [number, number, number];
  readonly vector: [number, number, number];
  readonly magnitude: number;
}

export interface FieldProbeReadout {
  readonly x: number;
  readonly y: number;
  readonly z: number;
  readonly fx: number;
  readonly fy: number;
  readonly fz: number;
  readonly magnitude: number;
  readonly divergence: number;
  readonly curl: [number, number, number];
  readonly curlMagnitude: number;
}

function buildEnv(scene: VectorFieldSceneIR, overrides?: Record<string, number>): Record<string, number> {
  const env: Record<string, number> = {};
  for (const p of scene.parameters) {
    env[p.id] = overrides && overrides[p.id] !== undefined ? overrides[p.id]! : p.value;
  }
  return env;
}

/**
 * 4th-order Runge-Kutta (RK4) streamline integrator for dp/dt = F(p).
 * Returns a flat Float32Array of length (actualPoints * 3) in math coordinates (x, y, z).
 */
export function integrateStreamlineRK4(
  scene: VectorFieldSceneIR,
  seed: Vec3,
  options?: {
    dt?: number;
    steps?: number;
    paramOverrides?: Record<string, number>;
    boundMargin?: number;
  }
): Float32Array {
  const dt = options?.dt ?? 0.05;
  const steps = options?.steps ?? 126;
  const margin = options?.boundMargin ?? 1.4;
  const minBound = scene.domain.min * margin;
  const maxBound = scene.domain.max * margin;

  const baseEnv = buildEnv(scene, options?.paramOverrides);
  const fx = compileMathExpression(scene.fx);
  const fy = compileMathExpression(scene.fy);
  const fz = compileMathExpression(scene.fz);

  const evalField = (x: number, y: number, z: number): [number, number, number] | null => {
    const env = { ...baseEnv, x, y, z };
    const vx = fx.evaluate(env);
    const vy = fy.evaluate(env);
    const vz = fz.evaluate(env);
    if (!Number.isFinite(vx) || !Number.isFinite(vy) || !Number.isFinite(vz)) {
      return null;
    }
    // Soft cap extreme velocities near singularities to keep integration stable
    const mag = Math.hypot(vx, vy, vz);
    if (mag > 25) {
      const s = 25 / mag;
      return [vx * s, vy * s, vz * s];
    }
    return [vx, vy, vz];
  };

  const raw = new Float32Array((steps + 1) * 3);
  let x = seed[0];
  let y = seed[1];
  let z = seed[2];
  raw[0] = x;
  raw[1] = y;
  raw[2] = z;
  let count = 1;

  for (let i = 0; i < steps; i++) {
    const k1 = evalField(x, y, z);
    if (!k1) break;
    const k2 = evalField(x + 0.5 * dt * k1[0], y + 0.5 * dt * k1[1], z + 0.5 * dt * k1[2]);
    if (!k2) break;
    const k3 = evalField(x + 0.5 * dt * k2[0], y + 0.5 * dt * k2[1], z + 0.5 * dt * k2[2]);
    if (!k3) break;
    const k4 = evalField(x + dt * k3[0], y + dt * k3[1], z + dt * k3[2]);
    if (!k4) break;

    x += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    y += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    z += (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);

    if (
      !Number.isFinite(x) ||
      !Number.isFinite(y) ||
      !Number.isFinite(z) ||
      x < minBound ||
      x > maxBound ||
      y < minBound ||
      y > maxBound ||
      z < minBound ||
      z > maxBound
    ) {
      break;
    }

    const offset = count * 3;
    raw[offset] = x;
    raw[offset + 1] = y;
    raw[offset + 2] = z;
    count++;
  }

  return raw.subarray(0, count * 3);
}

export function buildFieldLatticeArrows(
  scene: VectorFieldSceneIR,
  paramOverrides?: Record<string, number>
): FieldArrowSample[] {
  const baseEnv = buildEnv(scene, paramOverrides);
  const fx = compileMathExpression(scene.fx);
  const fy = compileMathExpression(scene.fy);
  const fz = compileMathExpression(scene.fz);

  const n = scene.density;
  const step = (scene.domain.max - scene.domain.min) / Math.max(1, n - 1);
  const samples: FieldArrowSample[] = [];

  for (let ix = 0; ix < n; ix++) {
    for (let iy = 0; iy < n; iy++) {
      for (let iz = 0; iz < n; iz++) {
        const x = scene.domain.min + ix * step;
        const y = scene.domain.min + iy * step;
        const z = scene.domain.min + iz * step;
        const env = { ...baseEnv, x, y, z };
        const vx = fx.evaluateSafe(env, 0);
        const vy = fy.evaluateSafe(env, 0);
        const vz = fz.evaluateSafe(env, 0);
        const mag = Math.hypot(vx, vy, vz);
        if (mag > 1e-4 && mag < 1e4) {
          samples.push({
            origin: [x, y, z],
            vector: [vx, vy, vz],
            magnitude: mag,
          });
        }
      }
    }
  }
  return samples;
}

export function evaluateFieldProbe(
  scene: VectorFieldSceneIR,
  px: number,
  py: number,
  pz: number,
  paramOverrides?: Record<string, number>
): FieldProbeReadout {
  const clamp = (v: number) => Math.min(Math.max(v, scene.domain.min), scene.domain.max);
  const x = clamp(px);
  const y = clamp(py);
  const z = clamp(pz);
  const env = { ...buildEnv(scene, paramOverrides), x, y, z };

  const fx = compileMathExpression(scene.fx);
  const fy = compileMathExpression(scene.fy);
  const fz = compileMathExpression(scene.fz);

  const vx = fx.evaluateSafe(env, 0);
  const vy = fy.evaluateSafe(env, 0);
  const vz = fz.evaluateSafe(env, 0);

  const dFxDx = evaluateAst(differentiateAst(fx.ast, "x"), env);
  const dFyDy = evaluateAst(differentiateAst(fy.ast, "y"), env);
  const dFzDz = evaluateAst(differentiateAst(fz.ast, "z"), env);

  const dFzDy = evaluateAst(differentiateAst(fz.ast, "y"), env);
  const dFyDz = evaluateAst(differentiateAst(fy.ast, "z"), env);
  const dFxDz = evaluateAst(differentiateAst(fx.ast, "z"), env);
  const dFzDx = evaluateAst(differentiateAst(fz.ast, "x"), env);
  const dFyDx = evaluateAst(differentiateAst(fy.ast, "x"), env);
  const dFxDy = evaluateAst(differentiateAst(fx.ast, "y"), env);

  const divergence = Number.isFinite(dFxDx + dFyDy + dFzDz) ? dFxDx + dFyDy + dFzDz : 0;
  const cx = Number.isFinite(dFzDy - dFyDz) ? dFzDy - dFyDz : 0;
  const cy = Number.isFinite(dFxDz - dFzDx) ? dFxDz - dFzDx : 0;
  const cz = Number.isFinite(dFyDx - dFxDy) ? dFyDx - dFxDy : 0;

  return {
    x,
    y,
    z,
    fx: vx,
    fy: vy,
    fz: vz,
    magnitude: Math.hypot(vx, vy, vz),
    divergence,
    curl: [cx, cy, cz],
    curlMagnitude: Math.hypot(cx, cy, cz),
  };
}
