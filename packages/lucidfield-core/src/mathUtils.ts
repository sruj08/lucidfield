export type Vec3 = readonly [number, number, number];
export type Mat3 = readonly [Vec3, Vec3, Vec3];

export interface RealEigenpair {
  readonly eigenvalue: number;
  readonly eigenvector: [number, number, number];
  readonly residual: number;
}

export function vec3Dot(a: Vec3, b: Vec3): number {
  return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
}

export function vec3Cross(a: Vec3, b: Vec3): [number, number, number] {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}

export function vec3Norm(v: Vec3): number {
  return Math.hypot(v[0], v[1], v[2]);
}

export function vec3Normalize(v: Vec3): [number, number, number] {
  const n = vec3Norm(v);
  if (n < 1e-12) return [0, 0, 0];
  return [v[0] / n, v[1] / n, v[2] / n];
}

export function vec3Sub(a: Vec3, b: Vec3): [number, number, number] {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

export function vec3Add(a: Vec3, b: Vec3): [number, number, number] {
  return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
}

export function vec3Scale(v: Vec3, s: number): [number, number, number] {
  return [v[0] * s, v[1] * s, v[2] * s];
}

export function mat3MulVec(m: Mat3, v: Vec3): [number, number, number] {
  return [
    m[0][0] * v[0] + m[0][1] * v[1] + m[0][2] * v[2],
    m[1][0] * v[0] + m[1][1] * v[1] + m[1][2] * v[2],
    m[2][0] * v[0] + m[2][1] * v[1] + m[2][2] * v[2],
  ];
}

export function mat3Trace(m: Mat3): number {
  return m[0][0] + m[1][1] + m[2][2];
}

export function mat3Determinant(m: Mat3): number {
  const [a, b, c] = m[0];
  const [d, e, f] = m[1];
  const [g, h, i] = m[2];
  return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g);
}

export function mat3LerpFromIdentity(m: Mat3, t: number): [[number, number, number], [number, number, number], [number, number, number]] {
  const s = 1 - t;
  return [
    [s + t * m[0][0], t * m[0][1], t * m[0][2]],
    [t * m[1][0], s + t * m[1][1], t * m[1][2]],
    [t * m[2][0], t * m[2][1], s + t * m[2][2]],
  ];
}

function solveCubicRealRoots(a2: number, a1: number, a0: number): number[] {
  // Solve x^3 + a2*x^2 + a1*x + a0 = 0
  const shift = a2 / 3;
  const p = a1 - (a2 * a2) / 3;
  const q = (2 * a2 * a2 * a2) / 27 - (a2 * a1) / 3 + a0;
  const disc = (q * q) / 4 + (p * p * p) / 27;

  const eps = 1e-12;
  if (disc > eps) {
    const sqrtD = Math.sqrt(disc);
    const u = Math.cbrt(-q / 2 + sqrtD);
    const v = Math.cbrt(-q / 2 - sqrtD);
    return [u + v - shift];
  }

  if (Math.abs(p) < eps && Math.abs(q) < eps) {
    return [-shift, -shift, -shift];
  }

  if (Math.abs(disc) <= eps) {
    const u = Math.cbrt(-q / 2);
    return [2 * u - shift, -u - shift, -u - shift];
  }

  // Three distinct real roots (casus irreducibilis)
  const r = Math.sqrt(Math.max(0, -p / 3));
  const cosArg = Math.max(-1, Math.min(1, -q / (2 * r * r * r)));
  const phi = Math.acos(cosArg) / 3;
  return [
    2 * r * Math.cos(phi) - shift,
    2 * r * Math.cos(phi + (2 * Math.PI) / 3) - shift,
    2 * r * Math.cos(phi + (4 * Math.PI) / 3) - shift,
  ];
}

function polishRealRoot(m: Mat3, lambda0: number): number {
  const tr = mat3Trace(m);
  const c1 =
    m[0][0] * m[1][1] -
    m[0][1] * m[1][0] +
    m[0][0] * m[2][2] -
    m[0][2] * m[2][0] +
    m[1][1] * m[2][2] -
    m[1][2] * m[2][1];
  const det = mat3Determinant(m);

  let x = lambda0;
  for (let k = 0; k < 8; k++) {
    const fx = ((x - tr) * x + c1) * x - det;
    const dfx = (3 * x - 2 * tr) * x + c1;
    if (Math.abs(dfx) < 1e-12) break;
    const dx = fx / dfx;
    x -= dx;
    if (Math.abs(dx) < 1e-14) break;
  }
  return x;
}

function findNullspaceBasis3x3(b: Mat3): [number, number, number][] {
  // Compute nullspace vectors of B = A - lambda*I via row cross-products + canonical probes
  const r0 = b[0];
  const r1 = b[1];
  const r2 = b[2];

  const maxEntry = Math.max(
    Math.abs(r0[0]), Math.abs(r0[1]), Math.abs(r0[2]),
    Math.abs(r1[0]), Math.abs(r1[1]), Math.abs(r1[2]),
    Math.abs(r2[0]), Math.abs(r2[1]), Math.abs(r2[2])
  );

  // Zero matrix => full R^3 eigenspace
  if (maxEntry < 1e-10) {
    return [
      [1, 0, 0],
      [0, 1, 0],
      [0, 0, 1],
    ];
  }

  // Try all three pairs of rows via cross product
  const candidates: [number, number, number][] = [
    vec3Cross(r0, r1),
    vec3Cross(r0, r2),
    vec3Cross(r1, r2),
  ];

  let best: [number, number, number] = [0, 0, 0];
  let bestNorm = 0;
  for (const c of candidates) {
    const n = vec3Norm(c);
    if (n > bestNorm) {
      bestNorm = n;
      best = c;
    }
  }

  if (bestNorm > 1e-9 * maxEntry * maxEntry) {
    return [vec3Normalize(best)];
  }

  // Rank-1 matrix: all rows are collinear with a single normal vector n => 2D eigenspace orthogonal to n
  let pivotRow: Vec3 = r0;
  if (vec3Norm(r1) > vec3Norm(pivotRow)) pivotRow = r1;
  if (vec3Norm(r2) > vec3Norm(pivotRow)) pivotRow = r2;
  const n = vec3Normalize(pivotRow);

  const ref: Vec3 = Math.abs(n[0]) < 0.8 ? [1, 0, 0] : [0, 1, 0];
  const u1 = vec3Normalize(vec3Cross(n, ref));
  const u2 = vec3Normalize(vec3Cross(n, u1));
  return [u1, u2];
}

function eigenResidual(m: Mat3, lambda: number, v: Vec3): number {
  const av = mat3MulVec(m, v);
  return Math.hypot(av[0] - lambda * v[0], av[1] - lambda * v[1], av[2] - lambda * v[2]);
}

export function solveRealEigen3x3(m: Mat3): {
  readonly realEigenvalues: number[];
  readonly eigenpairs: RealEigenpair[];
  readonly hasComplexConjugatePair: boolean;
} {
  const tr = mat3Trace(m);
  const c1 =
    m[0][0] * m[1][1] -
    m[0][1] * m[1][0] +
    m[0][0] * m[2][2] -
    m[0][2] * m[2][0] +
    m[1][1] * m[2][2] -
    m[1][2] * m[2][1];
  const det = mat3Determinant(m);

  // Characteristic polynomial: lambda^3 - tr*lambda^2 + c1*lambda - det = 0
  const rawRoots = solveCubicRealRoots(-tr, c1, -det)
    .map((r) => polishRealRoot(m, r))
    .sort((a, b) => b - a);

  const hasComplexConjugatePair = rawRoots.length === 1;

  // Group nearly equal roots so repeated eigenvalues don't emit duplicate eigenvectors
  const uniqueRoots: number[] = [];
  for (const r of rawRoots) {
    if (!uniqueRoots.some((u) => Math.abs(u - r) < 1e-6)) {
      uniqueRoots.push(r);
    }
  }

  const eigenpairs: RealEigenpair[] = [];
  for (const lambda of uniqueRoots) {
    const shifted: Mat3 = [
      [m[0][0] - lambda, m[0][1], m[0][2]],
      [m[1][0], m[1][1] - lambda, m[1][2]],
      [m[2][0], m[2][1], m[2][2] - lambda],
    ];
    const basis = findNullspaceBasis3x3(shifted);
    for (const v of basis) {
      const residual = eigenResidual(m, lambda, v);
      if (residual < 1e-4) {
        // Canonical sign convention for deterministic visuals/tests
        const canonical: [number, number, number] =
          v[0] < -1e-9 || (Math.abs(v[0]) <= 1e-9 && v[1] < -1e-9) || (Math.abs(v[0]) <= 1e-9 && Math.abs(v[1]) <= 1e-9 && v[2] < 0)
            ? [-v[0], -v[1], -v[2]]
            : [v[0], v[1], v[2]];
        eigenpairs.push({ eigenvalue: lambda, eigenvector: canonical, residual });
      }
    }
  }

  return {
    realEigenvalues: rawRoots,
    eigenpairs,
    hasComplexConjugatePair,
  };
}

function jacobiSymmetricEigen3x3(aIn: [[number, number, number], [number, number, number], [number, number, number]]) {
  const a: number[][] = [
    [aIn[0][0], aIn[0][1], aIn[0][2]],
    [aIn[1][0], aIn[1][1], aIn[1][2]],
    [aIn[2][0], aIn[2][1], aIn[2][2]],
  ];
  const v: number[][] = [
    [1, 0, 0],
    [0, 1, 0],
    [0, 0, 1],
  ];

  for (let iter = 0; iter < 40; iter++) {
    let p = 0;
    let q = 1;
    let maxVal = Math.abs(a[0]![1]!);
    if (Math.abs(a[0]![2]!) > maxVal) {
      p = 0;
      q = 2;
      maxVal = Math.abs(a[0]![2]!);
    }
    if (Math.abs(a[1]![2]!) > maxVal) {
      p = 1;
      q = 2;
      maxVal = Math.abs(a[1]![2]!);
    }
    if (maxVal < 1e-12) break;

    const app = a[p]![p]!;
    const aqq = a[q]![q]!;
    const apq = a[p]![q]!;
    const tau = (aqq - app) / (2 * apq);
    const t = tau >= 0 ? 1 / (tau + Math.sqrt(1 + tau * tau)) : -1 / (-tau + Math.sqrt(1 + tau * tau));
    const c = 1 / Math.sqrt(1 + t * t);
    const s = t * c;

    a[p]![p] = app - t * apq;
    a[q]![q] = aqq + t * apq;
    a[p]![q] = 0;
    a[q]![p] = 0;

    for (let r = 0; r < 3; r++) {
      if (r !== p && r !== q) {
        const arp = a[r]![p]!;
        const arq = a[r]![q]!;
        a[r]![p] = c * arp - s * arq;
        a[p]![r] = a[r]![p]!;
        a[r]![q] = s * arp + c * arq;
        a[q]![r] = a[r]![q]!;
      }
      const vrp = v[r]![p]!;
      const vrq = v[r]![q]!;
      v[r]![p] = c * vrp - s * vrq;
      v[r]![q] = s * vrp + c * vrq;
    }
  }

  return {
    values: [a[0]![0]!, a[1]![1]!, a[2]![2]!] as [number, number, number],
    vectors: v as [[number, number, number], [number, number, number], [number, number, number]],
  };
}

function kabschRmsdPaired(
  points: readonly { readonly position: Vec3; readonly weight?: number }[],
  reflected: readonly Vec3[]
): number {
  const n = points.length;
  let wSum = 0;
  const cP: [number, number, number] = [0, 0, 0];
  const cQ: [number, number, number] = [0, 0, 0];

  for (let i = 0; i < n; i++) {
    const w = points[i]!.weight ?? 1;
    const p = points[i]!.position;
    const q = reflected[i]!;
    wSum += w;
    cP[0] += w * p[0];
    cP[1] += w * p[1];
    cP[2] += w * p[2];
    cQ[0] += w * q[0];
    cQ[1] += w * q[1];
    cQ[2] += w * q[2];
  }
  cP[0] /= wSum;
  cP[1] /= wSum;
  cP[2] /= wSum;
  cQ[0] /= wSum;
  cQ[1] /= wSum;
  cQ[2] /= wSum;

  const P: [number, number, number][] = [];
  const Q: [number, number, number][] = [];
  for (let i = 0; i < n; i++) {
    const p = points[i]!.position;
    const q = reflected[i]!;
    P.push([p[0] - cP[0], p[1] - cP[1], p[2] - cP[2]]);
    Q.push([q[0] - cQ[0], q[1] - cQ[1], q[2] - cQ[2]]);
  }

  // Covariance matrix H = sum w_i * p_i * q_i^T (3x3)
  const H: [[number, number, number], [number, number, number], [number, number, number]] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let i = 0; i < n; i++) {
    const w = points[i]!.weight ?? 1;
    const p = P[i]!;
    const q = Q[i]!;
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 3; c++) {
        H[r]![c] = H[r]![c]! + w * p[r]! * q[c]!;
      }
    }
  }

  // Compute H^T * H symmetric 3x3 and eigendecompose for SVD: H = U S V^T
  const HtH: [[number, number, number], [number, number, number], [number, number, number]] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      HtH[r]![c] = H[0][r]! * H[0][c]! + H[1][r]! * H[1][c]! + H[2][r]! * H[2][c]!;
    }
  }

  const eig = jacobiSymmetricEigen3x3(HtH);
  const order = [0, 1, 2].sort((a, b) => eig.values[b]! - eig.values[a]!);
  const sigmas = order.map((idx) => Math.sqrt(Math.max(0, eig.values[idx]!)));
  const Vcols = order.map((idx) =>
    vec3Normalize([eig.vectors[0][idx]!, eig.vectors[1][idx]!, eig.vectors[2][idx]!])
  );

  // Ensure V is right-handed
  const detV = mat3Determinant([
    [Vcols[0]![0], Vcols[1]![0], Vcols[2]![0]],
    [Vcols[0]![1], Vcols[1]![1], Vcols[2]![1]],
    [Vcols[0]![2], Vcols[1]![2], Vcols[2]![2]],
  ]);
  if (detV < 0) {
    Vcols[2] = vec3Scale(Vcols[2]!, -1);
  }

  const Ucols: [number, number, number][] = [];
  for (let k = 0; k < 2; k++) {
    if (sigmas[k]! > 1e-10) {
      Ucols.push(vec3Normalize(mat3MulVec(H, Vcols[k]!)));
    } else {
      Ucols.push(k === 0 ? [1, 0, 0] : [0, 1, 0]);
    }
  }
  Ucols.push(vec3Normalize(vec3Cross(Ucols[0]!, Ucols[1]!)));

  const R: [[number, number, number], [number, number, number], [number, number, number]] = [
    [0, 0, 0],
    [0, 0, 0],
    [0, 0, 0],
  ];
  for (let r = 0; r < 3; r++) {
    for (let c = 0; c < 3; c++) {
      R[r]![c] =
        Vcols[0]![r]! * Ucols[0]![c]! +
        Vcols[1]![r]! * Ucols[1]![c]! +
        Vcols[2]![r]! * Ucols[2]![c]!;
    }
  }

  let sqErr = 0;
  for (let i = 0; i < n; i++) {
    const w = points[i]!.weight ?? 1;
    const rp = mat3MulVec(R, P[i]!);
    const diff = vec3Sub(rp, Q[i]!);
    sqErr += w * vec3Dot(diff, diff);
  }
  return Math.sqrt(Math.max(0, sqErr / wSum));
}

function generateGroupPermutations(indices: number[], limit: number): number[][] {
  if (indices.length <= 1) return [indices];
  const results: number[][] = [];
  const arr = [...indices];
  function backtrack(start: number) {
    if (results.length >= limit) return;
    if (start === arr.length - 1) {
      results.push([...arr]);
      return;
    }
    for (let i = start; i < arr.length; i++) {
      [arr[start], arr[i]] = [arr[i]!, arr[start]!];
      backtrack(start + 1);
      [arr[start], arr[i]] = [arr[i]!, arr[start]!];
    }
  }
  backtrack(0);
  return results;
}

/**
 * Computes exact Kabsch optimal proper-rotation (SO(3)) RMSD between a labeled point set
 * and its mirror reflection across the YZ plane (x -> -x), taking the minimum over
 * same-label permutations so symmetric achiral molecules (e.g. CH2Cl2, CH4) yield RMSD ~ 0
 * while genuine chiral enantiomers (e.g. CHBrClF) yield RMSD > 0.
 */
export function computeKabschMirrorRmsd(
  points: readonly { readonly position: Vec3; readonly weight?: number; readonly label?: string }[]
): number {
  const n = points.length;
  if (n < 4) return 0;

  const baseReflected: [number, number, number][] = points.map((pt) => [
    -pt.position[0],
    pt.position[1],
    pt.position[2],
  ]);

  if (!points.some((p) => p.label !== undefined)) {
    return kabschRmsdPaired(points, baseReflected);
  }

  // Group indices by element label so identical atoms can permute under reflection
  const groups = new Map<string, number[]>();
  for (let i = 0; i < n; i++) {
    const key = points[i]!.label ?? String(i);
    const list = groups.get(key) ?? [];
    list.push(i);
    groups.set(key, list);
  }

  // Enumerate element-preserving permutations (bounded to 64 total combinations)
  let mappings: number[][] = [Array.from({ length: n }, (_, i) => i)];
  for (const idxs of groups.values()) {
    if (idxs.length <= 1) continue;
    const perms = generateGroupPermutations(idxs, 24);
    const nextMappings: number[][] = [];
    for (const baseMap of mappings) {
      for (const perm of perms) {
        if (nextMappings.length >= 64) break;
        const copy = [...baseMap];
        for (let k = 0; k < idxs.length; k++) {
          copy[idxs[k]!] = perm[k]!;
        }
        nextMappings.push(copy);
      }
      if (nextMappings.length >= 64) break;
    }
    mappings = nextMappings;
  }

  let bestRmsd = Number.POSITIVE_INFINITY;
  for (const map of mappings) {
    const permutedReflected = map.map((targetIdx) => baseReflected[targetIdx]!);
    const rmsd = kabschRmsdPaired(points, permutedReflected);
    if (rmsd < bestRmsd) {
      bestRmsd = rmsd;
      if (bestRmsd < 1e-6) break;
    }
  }
  return bestRmsd;
}
