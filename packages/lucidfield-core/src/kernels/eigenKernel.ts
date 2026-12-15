import {
  type Mat3,
  type RealEigenpair,
  type Vec3,
  mat3Determinant,
  mat3LerpFromIdentity,
  mat3MulVec,
  mat3Trace,
  solveRealEigen3x3,
  vec3Dot,
  vec3Norm,
  vec3Normalize,
} from "../mathUtils";
import type { LinearTransformSceneIR } from "../schema";

export interface LinearTransformReadout {
  readonly effectiveMatrix: [[number, number, number], [number, number, number], [number, number, number]];
  readonly morphedMatrix: [[number, number, number], [number, number, number], [number, number, number]];
  readonly determinant: number;
  readonly morphedDeterminant: number;
  readonly trace: number;
  readonly eigenpairs: readonly RealEigenpair[];
  readonly hasComplexConjugatePair: boolean;
  readonly probeVector: [number, number, number];
  readonly transformedProbe: [number, number, number];
  readonly alignmentCosine: number;
  readonly isEigenLocked: boolean;
  readonly matchedEigenvalue: number | null;
}

export function resolveEffectiveMatrix(
  scene: LinearTransformSceneIR,
  paramOverrides?: Record<string, number>
): [[number, number, number], [number, number, number], [number, number, number]] {
  const m: [[number, number, number], [number, number, number], [number, number, number]] = [
    [scene.matrix3x3[0][0], scene.matrix3x3[0][1], scene.matrix3x3[0][2]],
    [scene.matrix3x3[1][0], scene.matrix3x3[1][1], scene.matrix3x3[1][2]],
    [scene.matrix3x3[2][0], scene.matrix3x3[2][1], scene.matrix3x3[2][2]],
  ];

  const getParam = (id: string): number | undefined => {
    if (paramOverrides && paramOverrides[id] !== undefined) return paramOverrides[id];
    const found = scene.parameters.find((p) => p.id === id);
    return found?.value;
  };

  const lambda1 = getParam("lambda1");
  if (lambda1 !== undefined) m[0][0] = lambda1;
  const lambda2 = getParam("lambda2");
  if (lambda2 !== undefined) m[1][1] = lambda2;
  const shear = getParam("shear");
  if (shear !== undefined) m[0][1] = shear;
  const theta = getParam("theta");
  if (theta !== undefined) {
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    m[0][0] = c;
    m[0][1] = -s;
    m[1][0] = s;
    m[1][1] = c;
  }

  return m;
}

export function evaluateLinearTransform(
  scene: LinearTransformSceneIR,
  morphT: number,
  probeVector: Vec3,
  paramOverrides?: Record<string, number>
): LinearTransformReadout {
  const effectiveMatrix = resolveEffectiveMatrix(scene, paramOverrides);
  const clampedT = Math.min(Math.max(morphT, 0), 1);
  const morphedMatrix = mat3LerpFromIdentity(effectiveMatrix, clampedT);

  const determinant = mat3Determinant(effectiveMatrix);
  const morphedDeterminant = mat3Determinant(morphedMatrix);
  const trace = mat3Trace(effectiveMatrix);
  const spec = solveRealEigen3x3(effectiveMatrix);

  const v: [number, number, number] = [probeVector[0], probeVector[1], probeVector[2]];
  const av = mat3MulVec(effectiveMatrix, v);
  const vNorm = vec3Norm(v);
  const avNorm = vec3Norm(av);

  let alignmentCosine = 0;
  let isEigenLocked = false;
  let matchedEigenvalue: number | null = null;

  if (vNorm > 1e-6 && avNorm > 1e-6) {
    const vHat = vec3Normalize(v);
    const avHat = vec3Normalize(av);
    alignmentCosine = Math.abs(vec3Dot(vHat, avHat));
    // Within ~2% cosine alignment (angle < ~3.6 degrees) counts as an eigenvector lock!
    isEigenLocked = alignmentCosine >= 0.998;
    if (isEigenLocked) {
      const sign = vec3Dot(vHat, avHat) >= 0 ? 1 : -1;
      matchedEigenvalue = (sign * avNorm) / vNorm;
    }
  }

  return {
    effectiveMatrix,
    morphedMatrix,
    determinant,
    morphedDeterminant,
    trace,
    eigenpairs: spec.eigenpairs,
    hasComplexConjugatePair: spec.hasComplexConjugatePair,
    probeVector: v,
    transformedProbe: av,
    alignmentCosine,
    isEigenLocked,
    matchedEigenvalue,
  };
}

/**
 * Computes exact segment count for a 3D lattice in [-R..R]^3.
 */
export function getLatticeSegmentCount(gridRange: number): number {
  const countPerAxis = 2 * gridRange + 1;
  return 3 * countPerAxis * countPerAxis;
}

/**
 * Fills pre-allocated Float32Array line-segment positions (2 vertices = 6 floats per segment)
 * for a transformed 3D lattice M * grid. Zero per-frame heap allocation.
 */
export function fillTransformedLatticeSegments(
  matrix: Mat3,
  gridRange: number,
  outPositions: Float32Array
): void {
  const R = Math.max(1, Math.min(4, Math.floor(gridRange)));
  let ptr = 0;

  const writePoint = (x: number, y: number, z: number) => {
    // Map math (x, y, z) -> Three.js Y-up (x, z, -y) after M * p
    const mx = matrix[0][0] * x + matrix[0][1] * y + matrix[0][2] * z;
    const my = matrix[1][0] * x + matrix[1][1] * y + matrix[1][2] * z;
    const mz = matrix[2][0] * x + matrix[2][1] * y + matrix[2][2] * z;
    outPositions[ptr++] = mx;
    outPositions[ptr++] = mz;
    outPositions[ptr++] = -my;
  };

  // Lines parallel to X
  for (let y = -R; y <= R; y++) {
    for (let z = -R; z <= R; z++) {
      writePoint(-R, y, z);
      writePoint(R, y, z);
    }
  }
  // Lines parallel to Y
  for (let x = -R; x <= R; x++) {
    for (let z = -R; z <= R; z++) {
      writePoint(x, -R, z);
      writePoint(x, R, z);
    }
  }
  // Lines parallel to Z
  for (let x = -R; x <= R; x++) {
    for (let y = -R; y <= R; y++) {
      writePoint(x, y, -R);
      writePoint(x, y, R);
    }
  }
}

export function mathVecToThree(v: Vec3): [number, number, number] {
  return [v[0], v[2], -v[1]];
}

export function threeVecToMath(v: Vec3): [number, number, number] {
  return [v[0], -v[2], v[1]];
}
