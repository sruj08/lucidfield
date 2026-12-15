import { compileMathExpression, differentiateAst, evaluateAst, parseMathExpression } from "./astParser";
import {
  computeKabschMirrorRmsd,
  mat3Determinant,
  mat3Trace,
  solveRealEigen3x3,
  vec3Norm,
  vec3Sub,
} from "./mathUtils";
import {
  type ConceptSceneIR,
  ConceptSceneIRSchema,
  type LinearTransformSceneIR,
  OKABE_ITO_INK,
  type ScalarSurfaceSceneIR,
  type SceneKind,
  type StereoMoleculeSceneIR,
  type VectorFieldSceneIR,
  type WaveFourierSceneIR,
} from "./schema";

export type VerificationTier =
  | "VERIFIED_EXACT"
  | "IDEALIZED_ANALOGUE"
  | "SAFE_PRESET_REPAIR";

export interface InvariantCheck {
  readonly name: string;
  readonly passed: boolean;
  readonly residual: number;
  readonly tolerance: number;
  readonly detail: string;
}

export interface VerificationReport {
  readonly tier: VerificationTier;
  readonly badgeLabel: "VERIFIED EXACT" | "IDEALIZED ANALOGUE" | "SAFE PRESET REPAIR";
  readonly calibratedConfidence: number;
  readonly maxResidual: number;
  readonly checks: readonly InvariantCheck[];
  readonly disclosures: readonly string[];
  readonly repaired: boolean;
  readonly scene: ConceptSceneIR;
}

const ELEMENT_MASS_WEIGHT: Record<string, number> = {
  H: 1.008,
  C: 12.011,
  N: 14.007,
  O: 15.999,
  F: 18.998,
  P: 30.974,
  S: 32.06,
  Cl: 35.45,
  Br: 79.904,
  I: 126.904,
};

function buildParamEnv(scene: ConceptSceneIR): Record<string, number> {
  const env: Record<string, number> = {};
  for (const p of scene.parameters) {
    env[p.id] = p.value;
  }
  return env;
}

function getSafeRepairScene(kind: SceneKind): ConceptSceneIR {
  switch (kind) {
    case "SCALAR_SURFACE":
      return {
        id: "safe-repair-saddle",
        kind: "SCALAR_SURFACE",
        title: "Hyperbolic Paraboloid Saddle",
        courseTag: "Calculus III",
        summary: "Verified fallback surface z = a*x^2 - y^2 demonstrating gradient reversal at a saddle point.",
        latexEquation: "f(x, y) = \\htmlClass{sym-a}{a} x^2 - y^2",
        symbolBindings: [
          {
            id: "sym-a",
            latexSymbol: "a",
            label: "x-curvature",
            colorHex: OKABE_ITO_INK.cobalt,
            meshTargetId: "surface-mesh",
            parameterId: "a",
          },
        ],
        parameters: [
          { id: "a", label: "x-curvature", symbol: "a", value: 1, min: -2, max: 2, step: 0.1, isPrimary: true },
        ],
        fxy: "a * x^2 - y^2",
        domain: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 },
        resolution: 44,
        probe: { x: 0.8, y: 0.5 },
        showGradientArrow: true,
        showTangentPlane: true,
        showLevelContours: true,
        socraticSnagStep: {
          oneNextActionPrompt: "Drag the teal probe across the origin along x, then along y. Watch the gradient reverse direction.",
          targetHint: "At (0, 0), both partial derivatives vanish yet height increases along x and drops along y.",
        },
        llmRawConfidence: 1,
        assumptionsDisclosed: ["Smooth analytic saddle surface over [-2, 2]^2."],
      };
    case "VECTOR_FIELD":
      return {
        id: "safe-repair-vortex",
        kind: "VECTOR_FIELD",
        title: "Rotational Vortex Field",
        courseTag: "Electromagnetism",
        summary: "Verified rotational vector field F = (-omega*y, omega*x, 0) with constant axial curl.",
        latexEquation: "\\vec{F}(x,y,z) = (-\\htmlClass{sym-omega}{\\omega} y, \\htmlClass{sym-omega}{\\omega} x, 0)",
        symbolBindings: [
          {
            id: "sym-omega",
            latexSymbol: "\\omega",
            label: "Angular spin",
            colorHex: OKABE_ITO_INK.teal,
            meshTargetId: "curl-ring",
            parameterId: "omega",
          },
        ],
        parameters: [
          { id: "omega", label: "Angular spin", symbol: "ω", value: 1, min: -3, max: 3, step: 0.1, isPrimary: true },
        ],
        fx: "-omega * y",
        fy: "omega * x",
        fz: "0",
        domain: { min: -2, max: 2 },
        density: 5,
        streamlineSeeds: [[1, 0, 0], [1.5, 0, 0.4], [0, 1.2, -0.4]],
        probe: { x: 1, y: 0, z: 0 },
        showCurlRings: true,
        showStreamlines: true,
        socraticSnagStep: {
          oneNextActionPrompt: "Move the curl probe radially outward and watch whether the curl magnitude changes.",
          targetHint: "Rigid-body rotation has constant curl 2*omega everywhere.",
        },
        llmRawConfidence: 1,
        assumptionsDisclosed: ["Incompressible divergence-free 3D field with constant curl."],
      };
    case "LINEAR_TRANSFORM":
      return {
        id: "safe-repair-eigen",
        kind: "LINEAR_TRANSFORM",
        title: "Symmetric Eigen-Stretch Lattice",
        courseTag: "Linear Algebra",
        summary: "Verified 3x3 linear transformation highlighting invariant eigenvector axes.",
        latexEquation: "A \\htmlClass{sym-v}{\\vec{v}} = \\htmlClass{sym-lambda}{\\lambda} \\htmlClass{sym-v}{\\vec{v}}",
        symbolBindings: [
          {
            id: "sym-lambda",
            latexSymbol: "\\lambda",
            label: "Primary stretch",
            colorHex: OKABE_ITO_INK.cobalt,
            meshTargetId: "eigen-axis-0",
            parameterId: "lambda1",
          },
          {
            id: "sym-v",
            latexSymbol: "\\vec{v}",
            label: "Probe vector",
            colorHex: OKABE_ITO_INK.teal,
            meshTargetId: "probe-vector",
          },
        ],
        parameters: [
          { id: "lambda1", label: "Primary stretch", symbol: "λ₁", value: 1.8, min: -2, max: 3, step: 0.1, isPrimary: true },
        ],
        matrix3x3: [
          [1.8, 0.3, 0],
          [0.3, 1.1, 0],
          [0, 0, 0.7],
        ],
        morphT: 1,
        probeVector: [1, 0.4, 0],
        showUnitSphere: true,
        showEigenvectors: true,
        gridRange: 2,
        socraticSnagStep: {
          oneNextActionPrompt: "Drag the teal probe vector until it aligns with its transformed image without rotating.",
          targetHint: "Eigenvectors stay on their own span and only scale by lambda.",
        },
        llmRawConfidence: 1,
        assumptionsDisclosed: ["Real symmetric 3x3 operator with orthogonal real eigenbasis."],
      };
    case "WAVE_FOURIER":
      return {
        id: "safe-repair-fourier",
        kind: "WAVE_FOURIER",
        title: "Fourier Harmonic Superposition",
        courseTag: "Waves & Signals",
        summary: "Verified standing-wave harmonic synthesis demonstrating Parseval energy conservation.",
        latexEquation: "u(x, t) = \\sum_{n} \\htmlClass{sym-amp}{A_n} \\sin(k_n x - \\omega_n t)",
        symbolBindings: [
          {
            id: "sym-amp",
            latexSymbol: "A_n",
            label: "Harmonic amplitude",
            colorHex: OKABE_ITO_INK.cobalt,
            meshTargetId: "wave-ribbon",
            parameterId: "amp",
          },
        ],
        parameters: [
          { id: "amp", label: "Fundamental amplitude", symbol: "A₁", value: 1, min: 0.1, max: 2, step: 0.1, isPrimary: true },
        ],
        harmonics: [
          { n: 1, amplitude: 1, phase: 0, frequencyScale: 1 },
          { n: 3, amplitude: 0.3333, phase: 0, frequencyScale: 1 },
          { n: 5, amplitude: 0.2, phase: 0, frequencyScale: 1 },
        ],
        waveSpeed: 1.4,
        damping: 0,
        domainLength: 8,
        showComponents: true,
        is2DMembrane: false,
        socraticSnagStep: {
          oneNextActionPrompt: "Adjust the fundamental amplitude and compare individual sine modes against the summed wave.",
          targetHint: "Odd harmonics sharpen the rising edge toward a square wave.",
        },
        llmRawConfidence: 1,
        assumptionsDisclosed: ["Finite 3-harmonic truncation of a periodic Fourier series."],
      };
    case "STEREO_MOLECULE":
      return {
        id: "safe-repair-chiral",
        kind: "STEREO_MOLECULE",
        title: "Bromochlorofluoromethane (R)-Enantiomer",
        courseTag: "Organic Chemistry",
        summary: "Verified tetrahedral chiral center illustrating non-superimposable mirror images.",
        latexEquation: "\\text{CHBrClF} \\; (\\htmlClass{sym-center}{R}\\text{-configuration})",
        symbolBindings: [
          {
            id: "sym-center",
            latexSymbol: "R",
            label: "Chiral carbon center",
            colorHex: OKABE_ITO_INK.violet,
            meshTargetId: "atom-C1",
          },
        ],
        parameters: [
          { id: "mirrorOffset", label: "Mirror separation", symbol: "d", value: 2.6, min: 0, max: 5, step: 0.1, isPrimary: true },
        ],
        atoms: [
          { id: "C1", element: "C", position: [0, 0, 0], chiralCenter: true },
          { id: "Br", element: "Br", position: [1.12, 1.12, 1.12], priority: 1 },
          { id: "Cl", element: "Cl", position: [-1.02, -1.02, 1.02], priority: 2 },
          { id: "F", element: "F", position: [-0.78, 0.78, -0.78], priority: 3 },
          { id: "H", element: "H", position: [0.63, -0.63, -0.63], priority: 4 },
        ],
        bonds: [
          { from: "C1", to: "Br", order: 1 },
          { from: "C1", to: "Cl", order: 1 },
          { from: "C1", to: "F", order: 1 },
          { from: "C1", to: "H", order: 1 },
        ],
        showMirrorPlane: true,
        mirrorOffset: 2.6,
        enantiomerRotationDeg: 0,
        chiralConfiguration: "R",
        socraticSnagStep: {
          oneNextActionPrompt: "Slide mirror separation to zero and rotate the reflection to test whether it can superimpose.",
          targetHint: "No proper 3D rotation aligns all four distinct substituents simultaneously.",
        },
        llmRawConfidence: 1,
        assumptionsDisclosed: ["Idealized sp3 tetrahedral bond angles (109.5 deg) with realistic C-X bond lengths."],
      };
  }
}

function calibrateConfidence(
  llmRawConfidence: number,
  checks: readonly InvariantCheck[],
  maxResidual: number,
  tier: VerificationTier
): number {
  const passedCount = checks.filter((c) => c.passed).length;
  const passRatio = checks.length > 0 ? passedCount / checks.length : 0;

  // Penalize high residuals smoothly and shrink overconfident raw LLM priors
  const residualPenalty =
    !Number.isFinite(maxResidual)
      ? 0.5
      : maxResidual <= 1e-6
        ? 0
        : Math.min(0.35, Math.max(0, (Math.log10(maxResidual) + 6) * 0.055));

  // Temperature-scaled shrinkage of LLM confidence toward empirical verifier evidence
  const shrunkLlm = 0.5 + (llmRawConfidence - 0.5) * 0.6;
  let score = 0.72 * passRatio + 0.28 * shrunkLlm - residualPenalty;

  if (tier === "VERIFIED_EXACT") {
    score = Math.max(0.9, Math.min(0.99, score));
  } else if (tier === "IDEALIZED_ANALOGUE") {
    score = Math.max(0.55, Math.min(0.89, score));
  } else {
    score = Math.max(0.35, Math.min(0.75, score));
  }

  return Math.round(score * 1000) / 1000;
}

function verifyScalarSurface(scene: ScalarSurfaceSceneIR): {
  checks: InvariantCheck[];
  disclosures: string[];
  criticalFailure: boolean;
  idealized: boolean;
} {
  const checks: InvariantCheck[] = [];
  const disclosures = [...scene.assumptionsDisclosed];
  let criticalFailure = false;
  let idealized = false;

  const baseEnv = buildParamEnv(scene);
  const compiled = compileMathExpression(scene.fxy);
  const dfdxAst = differentiateAst(compiled.ast, "x");
  const dfdyAst = differentiateAst(compiled.ast, "y");

  // 1. Domain finiteness across 15x15 grid
  const N = 15;
  let finiteCount = 0;
  let totalCount = 0;
  const dxStep = (scene.domain.xMax - scene.domain.xMin) / (N - 1);
  const dyStep = (scene.domain.yMax - scene.domain.yMin) / (N - 1);

  for (let ix = 0; ix < N; ix++) {
    for (let iy = 0; iy < N; iy++) {
      const x = scene.domain.xMin + ix * dxStep;
      const y = scene.domain.yMin + iy * dyStep;
      const z = compiled.evaluate({ ...baseEnv, x, y });
      totalCount++;
      if (Number.isFinite(z) && Math.abs(z) < 1e6) {
        finiteCount++;
      }
    }
  }

  const finiteRatio = finiteCount / totalCount;
  if (finiteRatio < 0.5) {
    criticalFailure = true;
  } else if (finiteRatio < 0.999) {
    idealized = true;
    disclosures.push(
      `Domain contains isolated poles or undefined regions (${(finiteRatio * 100).toFixed(1)}% finite); singular vertices are clipped for numerical stability.`
    );
  }
  checks.push({
    name: "Domain Finiteness",
    passed: finiteRatio >= 0.5,
    residual: 1 - finiteRatio,
    tolerance: 0.01,
    detail: `${finiteCount}/${totalCount} sampled grid nodes finite`,
  });

  // 2. Central-difference vs exact symbolic partial derivative residual (< 1e-5)
  const h = 1e-5;
  const samplePoints: [number, number][] = [
    [scene.probe.x, scene.probe.y],
    [
      scene.domain.xMin + 0.37 * (scene.domain.xMax - scene.domain.xMin),
      scene.domain.yMin + 0.61 * (scene.domain.yMax - scene.domain.yMin),
    ],
    [
      scene.domain.xMin + 0.71 * (scene.domain.xMax - scene.domain.xMin),
      scene.domain.yMin + 0.29 * (scene.domain.yMax - scene.domain.yMin),
    ],
  ];

  let maxGradResidual = 0;
  let validGradSamples = 0;
  for (const [px, py] of samplePoints) {
    const env = { ...baseEnv, x: px, y: py };
    const fpx = compiled.evaluate({ ...env, x: px + h });
    const fmx = compiled.evaluate({ ...env, x: px - h });
    const fpy = compiled.evaluate({ ...env, y: py + h });
    const fmy = compiled.evaluate({ ...env, y: py - h });
    const symX = evaluateAst(dfdxAst, env);
    const symY = evaluateAst(dfdyAst, env);

    if (
      Number.isFinite(fpx) &&
      Number.isFinite(fmx) &&
      Number.isFinite(fpy) &&
      Number.isFinite(fmy) &&
      Number.isFinite(symX) &&
      Number.isFinite(symY)
    ) {
      const numX = (fpx - fmx) / (2 * h);
      const numY = (fpy - fmy) / (2 * h);
      const err = Math.max(Math.abs(symX - numX), Math.abs(symY - numY));
      maxGradResidual = Math.max(maxGradResidual, err);
      validGradSamples++;
    }
  }

  const gradPassed = validGradSamples > 0 && maxGradResidual < 1e-5;
  if (validGradSamples === 0) {
    criticalFailure = true;
  } else if (!gradPassed) {
    idealized = true;
    disclosures.push(`Non-smooth gradient region detected (residual ${maxGradResidual.toExponential(2)}).`);
  }

  checks.push({
    name: "Gradient Central-Difference Residual",
    passed: gradPassed,
    residual: validGradSamples > 0 ? maxGradResidual : Number.POSITIVE_INFINITY,
    tolerance: 1e-5,
    detail:
      validGradSamples > 0
        ? `max |∇f_sym - ∇f_num| = ${maxGradResidual.toExponential(2)}`
        : "No finite gradient samples available",
  });

  // 3. Probe bounds check
  const probeInBounds =
    scene.probe.x >= scene.domain.xMin &&
    scene.probe.x <= scene.domain.xMax &&
    scene.probe.y >= scene.domain.yMin &&
    scene.probe.y <= scene.domain.yMax;
  if (!probeInBounds) {
    criticalFailure = true;
  }
  checks.push({
    name: "Probe Domain Bounds",
    passed: probeInBounds,
    residual: probeInBounds ? 0 : 1,
    tolerance: 0,
    detail: probeInBounds ? "Probe lies inside surface domain" : "Probe lies outside surface domain",
  });

  return { checks, disclosures, criticalFailure, idealized };
}

function verifyVectorField(scene: VectorFieldSceneIR): {
  checks: InvariantCheck[];
  disclosures: string[];
  criticalFailure: boolean;
  idealized: boolean;
} {
  const checks: InvariantCheck[] = [];
  const disclosures = [...scene.assumptionsDisclosed];
  let criticalFailure = false;
  let idealized = false;

  const baseEnv = buildParamEnv(scene);
  const fx = compileMathExpression(scene.fx);
  const fy = compileMathExpression(scene.fy);
  const fz = compileMathExpression(scene.fz);

  const dFxDx = differentiateAst(fx.ast, "x");
  const dFyDy = differentiateAst(fy.ast, "y");
  const dFzDz = differentiateAst(fz.ast, "z");
  const dFzDy = differentiateAst(fz.ast, "y");
  const dFyDz = differentiateAst(fy.ast, "z");
  const dFxDz = differentiateAst(fx.ast, "z");
  const dFzDx = differentiateAst(fz.ast, "x");
  const dFyDx = differentiateAst(fy.ast, "x");
  const dFxDy = differentiateAst(fx.ast, "y");

  // 1. Sample 5x5x5 lattice finiteness
  const N = 5;
  let finiteCount = 0;
  let totalCount = 0;
  const step = (scene.domain.max - scene.domain.min) / (N - 1);
  for (let ix = 0; ix < N; ix++) {
    for (let iy = 0; iy < N; iy++) {
      for (let iz = 0; iz < N; iz++) {
        const env = {
          ...baseEnv,
          x: scene.domain.min + ix * step,
          y: scene.domain.min + iy * step,
          z: scene.domain.min + iz * step,
        };
        const vx = fx.evaluate(env);
        const vy = fy.evaluate(env);
        const vz = fz.evaluate(env);
        totalCount++;
        if (Number.isFinite(vx) && Number.isFinite(vy) && Number.isFinite(vz)) {
          finiteCount++;
        }
      }
    }
  }
  const ratio = finiteCount / totalCount;
  if (ratio < 0.5) criticalFailure = true;
  else if (ratio < 0.999) {
    idealized = true;
    disclosures.push(`Vector field has singularities (${(ratio * 100).toFixed(1)}% finite); field arrows near poles are clamped.`);
  }
  checks.push({
    name: "Field Lattice Finiteness",
    passed: ratio >= 0.5,
    residual: 1 - ratio,
    tolerance: 0.01,
    detail: `${finiteCount}/${totalCount} 3D lattice nodes finite`,
  });

  // 2. Curl & divergence symbolic vs numerical central difference at probe
  const h = 1e-5;
  const { x, y, z } = scene.probe;
  const env = { ...baseEnv, x, y, z };
  const numPart = (fn: typeof fx, axis: "x" | "y" | "z") =>
    (fn.evaluate({ ...env, [axis]: env[axis] + h }) - fn.evaluate({ ...env, [axis]: env[axis] - h })) / (2 * h);

  const symDiv = evaluateAst(dFxDx, env) + evaluateAst(dFyDy, env) + evaluateAst(dFzDz, env);
  const numDiv = numPart(fx, "x") + numPart(fy, "y") + numPart(fz, "z");

  const symCurl = [
    evaluateAst(dFzDy, env) - evaluateAst(dFyDz, env),
    evaluateAst(dFxDz, env) - evaluateAst(dFzDx, env),
    evaluateAst(dFyDx, env) - evaluateAst(dFxDy, env),
  ] as const;
  const numCurl = [
    numPart(fz, "y") - numPart(fy, "z"),
    numPart(fx, "z") - numPart(fz, "x"),
    numPart(fy, "x") - numPart(fx, "y"),
  ] as const;

  const divErr = Math.abs(symDiv - numDiv);
  const curlErr = Math.hypot(
    symCurl[0] - numCurl[0],
    symCurl[1] - numCurl[1],
    symCurl[2] - numCurl[2]
  );

  const finiteDiffOps = Number.isFinite(divErr) && Number.isFinite(curlErr);
  if (!finiteDiffOps) criticalFailure = true;
  const opsPassed = finiteDiffOps && divErr < 1e-5 && curlErr < 1e-5;
  if (finiteDiffOps && !opsPassed) {
    idealized = true;
    disclosures.push("Vector derivatives evaluated near high-curvature or non-smooth point.");
  }

  checks.push({
    name: "Divergence Invariant (∇·F)",
    passed: finiteDiffOps && divErr < 1e-5,
    residual: finiteDiffOps ? divErr : Number.POSITIVE_INFINITY,
    tolerance: 1e-5,
    detail: `∇·F = ${Number.isFinite(symDiv) ? symDiv.toFixed(4) : "NaN"} (err ${divErr.toExponential(2)})`,
  });

  checks.push({
    name: "Curl Invariant (∇×F)",
    passed: finiteDiffOps && curlErr < 1e-5,
    residual: finiteDiffOps ? curlErr : Number.POSITIVE_INFINITY,
    tolerance: 1e-5,
    detail: `|∇×F| = ${Number.isFinite(symCurl[0]) ? Math.hypot(...symCurl).toFixed(4) : "NaN"} (err ${curlErr.toExponential(2)})`,
  });

  return { checks, disclosures, criticalFailure, idealized };
}

function verifyLinearTransform(scene: LinearTransformSceneIR): {
  checks: InvariantCheck[];
  disclosures: string[];
  criticalFailure: boolean;
  idealized: boolean;
} {
  const checks: InvariantCheck[] = [];
  const disclosures = [...scene.assumptionsDisclosed];
  let criticalFailure = false;
  let idealized = false;

  const m = scene.matrix3x3;
  const allFinite = m.every((row) => row.every((val) => Number.isFinite(val)));
  if (!allFinite) {
    criticalFailure = true;
  }

  const det = mat3Determinant(m);
  const tr = mat3Trace(m);
  const spec = solveRealEigen3x3(m);

  const maxEigenRes =
    spec.eigenpairs.length > 0
      ? Math.max(...spec.eigenpairs.map((p) => p.residual))
      : 0;

  const eigenPassed = allFinite && spec.eigenpairs.length >= 1 && maxEigenRes < 1e-6;
  if (!eigenPassed) criticalFailure = true;

  checks.push({
    name: "Eigenpair Residual ||Av - λv||",
    passed: eigenPassed,
    residual: maxEigenRes,
    tolerance: 1e-6,
    detail: `${spec.eigenpairs.length} real eigenpair(s), max residual ${maxEigenRes.toExponential(2)}`,
  });

  // Trace & determinant identity when all 3 roots are real
  if (!spec.hasComplexConjugatePair && spec.realEigenvalues.length === 3) {
    const sumLam = spec.realEigenvalues[0]! + spec.realEigenvalues[1]! + spec.realEigenvalues[2]!;
    const prodLam = spec.realEigenvalues[0]! * spec.realEigenvalues[1]! * spec.realEigenvalues[2]!;
    const trErr = Math.abs(sumLam - tr);
    const detErr = Math.abs(prodLam - det);
    checks.push({
      name: "Trace / Determinant Spectral Identity",
      passed: trErr < 1e-6 && detErr < 1e-6,
      residual: Math.max(trErr, detErr),
      tolerance: 1e-6,
      detail: `tr(A)=${tr.toFixed(3)}, det(A)=${det.toFixed(3)}`,
    });
  } else {
    disclosures.push(
      "Matrix has a complex-conjugate eigenvalue pair (rotational plane) plus 1 real invariant axis."
    );
    checks.push({
      name: "Real Invariant Axis + Complex Rotation",
      passed: spec.eigenpairs.length >= 1 && maxEigenRes < 1e-6,
      residual: maxEigenRes,
      tolerance: 1e-6,
      detail: `1 real eigenvalue (${spec.realEigenvalues[0]?.toFixed(3) ?? "n/a"}), det(A)=${det.toFixed(3)}`,
    });
  }

  if (Math.abs(det) < 1e-6) {
    idealized = true;
    disclosures.push("Singular matrix (det(A) = 0) collapses 3D volume onto a lower-dimensional subspace.");
  }

  return { checks, disclosures, criticalFailure, idealized };
}

function verifyWaveFourier(scene: WaveFourierSceneIR): {
  checks: InvariantCheck[];
  disclosures: string[];
  criticalFailure: boolean;
  idealized: boolean;
} {
  const checks: InvariantCheck[] = [];
  const disclosures = [...scene.assumptionsDisclosed];
  let criticalFailure = false;
  let idealized = false;

  const L = scene.domainLength;
  const N = 512;
  const dx = L / N;

  // Compute numerical mean-square energy at t = 0: (1/L) ∫_0^L u(x, 0)^2 dx
  let numericEnergy = 0;
  let allFinite = true;
  for (let i = 0; i < N; i++) {
    const x = i * dx;
    let u = 0;
    for (const h of scene.harmonics) {
      const k = (2 * Math.PI * h.n * h.frequencyScale) / L;
      u += h.amplitude * Math.sin(k * x + h.phase);
    }
    if (!Number.isFinite(u)) {
      allFinite = false;
      break;
    }
    numericEnergy += u * u * dx;
  }
  numericEnergy /= L;

  // Analytic Parseval identity holds exactly for distinct integer harmonics with frequencyScale === 1
  const allOrthogonal =
    scene.harmonics.every((h) => Math.abs(h.frequencyScale - 1) < 1e-9) &&
    new Set(scene.harmonics.map((h) => h.n)).size === scene.harmonics.length;

  const analyticEnergy =
    0.5 * scene.harmonics.reduce((sum, h) => sum + h.amplitude * h.amplitude, 0);

  if (!allFinite || analyticEnergy < 1e-12) {
    criticalFailure = true;
  }

  if (allOrthogonal) {
    const parsevalErr = Math.abs(numericEnergy - analyticEnergy);
    checks.push({
      name: "Parseval Energy Conservation",
      passed: allFinite && parsevalErr < 1e-4,
      residual: parsevalErr,
      tolerance: 1e-4,
      detail: `E_num=${numericEnergy.toFixed(5)} vs E_parseval=${analyticEnergy.toFixed(5)}`,
    });
  } else {
    idealized = true;
    disclosures.push("Non-orthogonal frequency ratios produce beating envelopes; numerical RMS energy tracked.");
    checks.push({
      name: "Bounded Wave Energy",
      passed: allFinite && Number.isFinite(numericEnergy),
      residual: 0,
      tolerance: 1e-4,
      detail: `Numerical RMS energy = ${numericEnergy.toFixed(5)}`,
    });
  }

  if (scene.damping > 0) {
    idealized = true;
    disclosures.push(`Exponential viscous damping (γ = ${scene.damping}) dissipates wave energy over time.`);
  }

  return { checks, disclosures, criticalFailure, idealized };
}

function verifyStereoMolecule(scene: StereoMoleculeSceneIR): {
  checks: InvariantCheck[];
  disclosures: string[];
  criticalFailure: boolean;
  idealized: boolean;
} {
  const checks: InvariantCheck[] = [];
  const disclosures = [...scene.assumptionsDisclosed];
  let criticalFailure = false;
  const idealized = false;

  const atomMap = new Map(scene.atoms.map((a) => [a.id, a]));
  let badBondCount = 0;
  let worstBondViolation = 0;

  for (const bond of scene.bonds) {
    const a = atomMap.get(bond.from);
    const b = atomMap.get(bond.to);
    if (!a || !b || a.id === b.id) {
      badBondCount++;
      worstBondViolation = 1;
      continue;
    }
    const dist = vec3Norm(vec3Sub(a.position, b.position));
    if (dist < 0.4 || dist > 3.5) {
      badBondCount++;
      worstBondViolation = Math.max(worstBondViolation, dist < 0.4 ? 0.4 - dist : dist - 3.5);
    }
  }

  if (badBondCount > 0) {
    criticalFailure = true;
  }

  checks.push({
    name: "Molecular Bond Topology & Lengths",
    passed: badBondCount === 0,
    residual: worstBondViolation,
    tolerance: 0,
    detail:
      badBondCount === 0
        ? `${scene.bonds.length} bonds within physical 0.4–3.5 Å bounds`
        : `${badBondCount} invalid or unphysical bond(s)`,
  });

  // Kabsch 3D Chirality RMSD using atomic-mass-weighted proper SO(3) superposition
  const rmsd = computeKabschMirrorRmsd(
    scene.atoms.map((a) => ({
      position: a.position,
      weight: ELEMENT_MASS_WEIGHT[a.element] ?? 12,
      label: a.element,
    }))
  );

  const isChiralClaimed = scene.chiralConfiguration === "R" || scene.chiralConfiguration === "S";
  const chiralityConsistent = isChiralClaimed ? rmsd > 0.05 : rmsd <= 0.05;
  if (!chiralityConsistent) {
    criticalFailure = true;
  }

  checks.push({
    name: "Kabsch 3D Chirality Mirror RMSD",
    passed: chiralityConsistent,
    residual: isChiralClaimed ? Math.max(0, 0.05 - rmsd) : Math.max(0, rmsd - 0.05),
    tolerance: 0.05,
    detail: `SO(3) mirror RMSD = ${rmsd.toFixed(4)} Å (declared ${scene.chiralConfiguration})`,
  });

  return { checks, disclosures, criticalFailure, idealized };
}

export function verifySceneIR(scene: ConceptSceneIR): VerificationReport {
  let result: {
    checks: InvariantCheck[];
    disclosures: string[];
    criticalFailure: boolean;
    idealized: boolean;
  };

  switch (scene.kind) {
    case "SCALAR_SURFACE":
      result = verifyScalarSurface(scene);
      break;
    case "VECTOR_FIELD":
      result = verifyVectorField(scene);
      break;
    case "LINEAR_TRANSFORM":
      result = verifyLinearTransform(scene);
      break;
    case "WAVE_FOURIER":
      result = verifyWaveFourier(scene);
      break;
    case "STEREO_MOLECULE":
      result = verifyStereoMolecule(scene);
      break;
  }

  // If critical invariants fail, deterministically auto-repair and re-verify
  if (result.criticalFailure) {
    const repairedScene = getSafeRepairScene(scene.kind);
    const repairedCheck = verifySceneIR(repairedScene);
    const failedReasons = result.checks
      .filter((c) => !c.passed)
      .map((c) => `${c.name}: ${c.detail}`);

    return {
      tier: "SAFE_PRESET_REPAIR",
      badgeLabel: "SAFE PRESET REPAIR",
      calibratedConfidence: calibrateConfidence(
        scene.llmRawConfidence,
        result.checks,
        Math.max(...result.checks.map((c) => c.residual)),
        "SAFE_PRESET_REPAIR"
      ),
      maxResidual: repairedCheck.maxResidual,
      checks: repairedCheck.checks,
      disclosures: [
        `Auto-repaired to verified ${scene.kind} baseline after invariant failure (${failedReasons.join("; ")}).`,
        ...repairedCheck.disclosures,
      ],
      repaired: true,
      scene: repairedScene,
    };
  }

  const maxResidual = result.checks.reduce(
    (acc, c) => (Number.isFinite(c.residual) ? Math.max(acc, c.residual) : acc),
    0
  );

  // Classify Tier 1 vs Tier 2 (also demote to Tier 2 if raw LLM confidence < 0.72)
  const tier: VerificationTier =
    result.idealized || scene.llmRawConfidence < 0.72
      ? "IDEALIZED_ANALOGUE"
      : "VERIFIED_EXACT";

  const disclosures = [...result.disclosures];
  if (scene.llmRawConfidence < 0.72 && !result.idealized) {
    disclosures.push(
      `Epistemic calibration: low compiler prior (${Math.round(scene.llmRawConfidence * 100)}%) flagged as idealized analogue.`
    );
  }

  return {
    tier,
    badgeLabel: tier === "VERIFIED_EXACT" ? "VERIFIED EXACT" : "IDEALIZED ANALOGUE",
    calibratedConfidence: calibrateConfidence(scene.llmRawConfidence, result.checks, maxResidual, tier),
    maxResidual,
    checks: result.checks,
    disclosures,
    repaired: false,
    scene,
  };
}

export function verifyAndRepairUnknownScene(
  raw: unknown,
  fallbackKind: SceneKind = "SCALAR_SURFACE"
): VerificationReport {
  const parsed = ConceptSceneIRSchema.safeParse(raw);
  if (!parsed.success) {
    const repairedScene = getSafeRepairScene(fallbackKind);
    const baseReport = verifySceneIR(repairedScene);
    const firstIssue = parsed.error.issues[0]?.message ?? "Schema validation failed";
    return {
      tier: "SAFE_PRESET_REPAIR",
      badgeLabel: "SAFE PRESET REPAIR",
      calibratedConfidence: 0.62,
      maxResidual: baseReport.maxResidual,
      checks: baseReport.checks,
      disclosures: [
        `Schema rejected raw compiler payload (${firstIssue}); restored verified ${fallbackKind} lab.`,
        ...baseReport.disclosures,
      ],
      repaired: true,
      scene: repairedScene,
    };
  }
  return verifySceneIR(parsed.data);
}
