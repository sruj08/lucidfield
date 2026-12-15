import { describe, expect, it } from "vitest";
import { computeKabschMirrorRmsd, solveRealEigen3x3 } from "../src/mathUtils";
import { type ConceptSceneIR, OKABE_ITO_INK } from "../src/schema";
import { verifyAndRepairUnknownScene, verifySceneIR } from "../src/verifier";

function makeBase(overrides: Partial<ConceptSceneIR> = {}) {
  return {
    id: "test-scene",
    title: "Test Scene",
    courseTag: "Calculus III" as const,
    summary: "Verification golden test scene.",
    latexEquation: "f(x,y) = \\htmlClass{sym-a}{a} x^2",
    symbolBindings: [
      {
        id: "sym-a",
        latexSymbol: "a",
        label: "Scale",
        colorHex: OKABE_ITO_INK.cobalt,
        meshTargetId: "mesh-0",
        parameterId: "a",
      },
    ],
    parameters: [
      { id: "a", label: "Scale", symbol: "a", value: 1, min: -3, max: 3, step: 0.1, isPrimary: true },
    ],
    socraticSnagStep: {
      oneNextActionPrompt: "Drag the handle to test how the local invariant changes.",
      targetHint: "Check the residual readout.",
    },
    llmRawConfidence: 0.95,
    assumptionsDisclosed: ["Smooth analytic test fixture."],
    ...overrides,
  };
}

describe("verifier — Post-Hoc Invariant Verifier & Decision-Calibrated Uncertainty", () => {
  describe("Tier 1: VERIFIED_EXACT across all 5 kernels", () => {
    it("verifies smooth SCALAR_SURFACE with gradient residual < 1e-5", () => {
      const scene: ConceptSceneIR = {
        ...makeBase(),
        kind: "SCALAR_SURFACE",
        fxy: "a * x^2 - y^2 + 0.5 * sin(x * y)",
        domain: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 },
        resolution: 40,
        probe: { x: 0.6, y: -0.4 },
        showGradientArrow: true,
        showTangentPlane: true,
        showLevelContours: true,
      };

      const report = verifySceneIR(scene);
      expect(report.tier).toBe("VERIFIED_EXACT");
      expect(report.badgeLabel).toBe("VERIFIED EXACT");
      expect(report.repaired).toBe(false);
      expect(report.maxResidual).toBeLessThan(1e-5);
      expect(report.calibratedConfidence).toBeGreaterThanOrEqual(0.9);
    });

    it("verifies rotational VECTOR_FIELD with curl & divergence residuals < 1e-5", () => {
      const scene: ConceptSceneIR = {
        ...makeBase({ courseTag: "Electromagnetism" }),
        kind: "VECTOR_FIELD",
        fx: "-a * y",
        fy: "a * x",
        fz: "0.2 * z",
        domain: { min: -2, max: 2 },
        density: 5,
        streamlineSeeds: [[1, 0, 0]],
        probe: { x: 1, y: 0.5, z: -0.2 },
        showCurlRings: true,
        showStreamlines: true,
      };

      const report = verifySceneIR(scene);
      expect(report.tier).toBe("VERIFIED_EXACT");
      expect(report.maxResidual).toBeLessThan(1e-5);
      expect(report.checks.every((c) => c.passed)).toBe(true);
    });

    it("verifies symmetric LINEAR_TRANSFORM with ||Av - λv|| < 1e-6", () => {
      const scene: ConceptSceneIR = {
        ...makeBase({ courseTag: "Linear Algebra" }),
        kind: "LINEAR_TRANSFORM",
        matrix3x3: [
          [2.2, 0.4, 0],
          [0.4, 1.3, 0],
          [0, 0, 0.8],
        ],
        morphT: 1,
        probeVector: [1, 0.5, 0],
        showUnitSphere: true,
        showEigenvectors: true,
        gridRange: 2,
      };

      const report = verifySceneIR(scene);
      expect(report.tier).toBe("VERIFIED_EXACT");
      expect(report.maxResidual).toBeLessThan(1e-6);
    });

    it("verifies non-symmetric real-eigenvalue LINEAR_TRANSFORM (upper-triangular shear)", () => {
      const scene: ConceptSceneIR = {
        ...makeBase({ courseTag: "Linear Algebra" }),
        kind: "LINEAR_TRANSFORM",
        matrix3x3: [
          [2, 1, 0],
          [0, 1, 0],
          [0, 0, 1],
        ],
        morphT: 1,
        probeVector: [1, 0, 0],
        showUnitSphere: true,
        showEigenvectors: true,
        gridRange: 2,
      };

      const report = verifySceneIR(scene);
      expect(report.tier).toBe("VERIFIED_EXACT");
      expect(report.maxResidual).toBeLessThan(1e-6);
    });

    it("verifies 3D rotation matrix with 1 real axis and complex-conjugate pair", () => {
      const theta = Math.PI / 3;
      const scene: ConceptSceneIR = {
        ...makeBase({ courseTag: "Linear Algebra" }),
        kind: "LINEAR_TRANSFORM",
        matrix3x3: [
          [Math.cos(theta), -Math.sin(theta), 0],
          [Math.sin(theta), Math.cos(theta), 0],
          [0, 0, 1.5],
        ],
        morphT: 1,
        probeVector: [0, 0, 1],
        showUnitSphere: true,
        showEigenvectors: true,
        gridRange: 2,
      };

      const report = verifySceneIR(scene);
      expect(report.tier).toBe("VERIFIED_EXACT");
      expect(report.disclosures.some((d) => d.includes("complex-conjugate"))).toBe(true);
    });

    it("verifies orthogonal WAVE_FOURIER via Parseval energy conservation < 1e-4", () => {
      const scene: ConceptSceneIR = {
        ...makeBase({ courseTag: "Waves & Signals" }),
        kind: "WAVE_FOURIER",
        harmonics: [
          { n: 1, amplitude: 1, phase: 0, frequencyScale: 1 },
          { n: 3, amplitude: 0.3333, phase: 0.2, frequencyScale: 1 },
          { n: 5, amplitude: 0.2, phase: -0.4, frequencyScale: 1 },
        ],
        waveSpeed: 1.5,
        damping: 0,
        domainLength: 8,
        showComponents: true,
        is2DMembrane: false,
      };

      const report = verifySceneIR(scene);
      expect(report.tier).toBe("VERIFIED_EXACT");
      expect(report.maxResidual).toBeLessThan(1e-4);
    });

    it("verifies chiral STEREO_MOLECULE (CHBrClF) with Kabsch mirror RMSD > 0.05", () => {
      const scene: ConceptSceneIR = {
        ...makeBase({ courseTag: "Organic Chemistry" }),
        kind: "STEREO_MOLECULE",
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
        mirrorOffset: 2.5,
        enantiomerRotationDeg: 0,
        chiralConfiguration: "R",
      };

      const report = verifySceneIR(scene);
      expect(report.tier).toBe("VERIFIED_EXACT");
      expect(report.repaired).toBe(false);
    });

    it("verifies achiral 3D tetrahedral CH2Cl2 with Kabsch mirror RMSD ~ 0", () => {
      const scene: ConceptSceneIR = {
        ...makeBase({ courseTag: "Organic Chemistry" }),
        kind: "STEREO_MOLECULE",
        atoms: [
          { id: "C1", element: "C", position: [0, 0, 0] },
          { id: "Cl1", element: "Cl", position: [1.02, 1.02, 1.02] },
          { id: "Cl2", element: "Cl", position: [-1.02, -1.02, 1.02] },
          { id: "H1", element: "H", position: [-0.63, 0.63, -0.63] },
          { id: "H2", element: "H", position: [0.63, -0.63, -0.63] },
        ],
        bonds: [
          { from: "C1", to: "Cl1", order: 1 },
          { from: "C1", to: "Cl2", order: 1 },
          { from: "C1", to: "H1", order: 1 },
          { from: "C1", to: "H2", order: 1 },
        ],
        showMirrorPlane: true,
        mirrorOffset: 2.5,
        enantiomerRotationDeg: 0,
        chiralConfiguration: "ACHIRAL",
      };

      const report = verifySceneIR(scene);
      expect(report.tier).toBe("VERIFIED_EXACT");
    });
  });

  describe("Tier 2: IDEALIZED_ANALOGUE with explicit disclosures & calibrated uncertainty", () => {
    it("classifies SCALAR_SURFACE with isolated origin pole 1/(x^2+y^2) as IDEALIZED_ANALOGUE", () => {
      const scene: ConceptSceneIR = {
        ...makeBase(),
        kind: "SCALAR_SURFACE",
        fxy: "1 / (x^2 + y^2)",
        domain: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 },
        resolution: 40,
        probe: { x: 1, y: 1 },
        showGradientArrow: true,
        showTangentPlane: true,
        showLevelContours: true,
      };

      const report = verifySceneIR(scene);
      expect(report.tier).toBe("IDEALIZED_ANALOGUE");
      expect(report.badgeLabel).toBe("IDEALIZED ANALOGUE");
      expect(report.repaired).toBe(false);
      expect(report.disclosures.some((d) => d.includes("poles"))).toBe(true);
      expect(report.calibratedConfidence).toBeLessThan(0.9);
      expect(report.calibratedConfidence).toBeGreaterThanOrEqual(0.55);
    });

    it("classifies singular projection matrix (det(A) = 0) as IDEALIZED_ANALOGUE with disclosure", () => {
      const scene: ConceptSceneIR = {
        ...makeBase({ courseTag: "Linear Algebra" }),
        kind: "LINEAR_TRANSFORM",
        matrix3x3: [
          [1, 0, 0],
          [0, 1, 0],
          [0, 0, 0],
        ],
        morphT: 1,
        probeVector: [1, 1, 1],
        showUnitSphere: true,
        showEigenvectors: true,
        gridRange: 2,
      };

      const report = verifySceneIR(scene);
      expect(report.tier).toBe("IDEALIZED_ANALOGUE");
      expect(report.disclosures.some((d) => d.includes("Singular matrix"))).toBe(true);
    });

    it("classifies damped or non-orthogonal WAVE_FOURIER as IDEALIZED_ANALOGUE", () => {
      const scene: ConceptSceneIR = {
        ...makeBase({ courseTag: "Waves & Signals" }),
        kind: "WAVE_FOURIER",
        harmonics: [
          { n: 1, amplitude: 1, phase: 0, frequencyScale: 1 },
          { n: 2, amplitude: 0.7, phase: 0, frequencyScale: 1.08 },
        ],
        waveSpeed: 1.2,
        damping: 0.25,
        domainLength: 8,
        showComponents: true,
        is2DMembrane: false,
      };

      const report = verifySceneIR(scene);
      expect(report.tier).toBe("IDEALIZED_ANALOGUE");
      expect(report.disclosures.some((d) => d.includes("damping"))).toBe(true);
    });

    it("demotes low-prior LLM output (llmRawConfidence = 0.55) to IDEALIZED_ANALOGUE", () => {
      const scene: ConceptSceneIR = {
        ...makeBase({ llmRawConfidence: 0.55 }),
        kind: "SCALAR_SURFACE",
        fxy: "x^2 + y^2",
        domain: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 },
        resolution: 32,
        probe: { x: 0.5, y: 0.5 },
        showGradientArrow: true,
        showTangentPlane: true,
        showLevelContours: true,
      };

      const report = verifySceneIR(scene);
      expect(report.tier).toBe("IDEALIZED_ANALOGUE");
      expect(report.disclosures.some((d) => d.includes("Epistemic calibration"))).toBe(true);
    });

    it("classifies VECTOR_FIELD with singularity at origin as IDEALIZED_ANALOGUE", () => {
      const scene: ConceptSceneIR = {
        ...makeBase({ courseTag: "Electromagnetism" }),
        kind: "VECTOR_FIELD",
        fx: "x / (x^2 + y^2 + z^2)^1.5",
        fy: "y / (x^2 + y^2 + z^2)^1.5",
        fz: "z / (x^2 + y^2 + z^2)^1.5",
        domain: { min: -2, max: 2 },
        density: 5,
        streamlineSeeds: [[1, 0, 0]],
        probe: { x: 1, y: 0.5, z: 0.5 },
        showCurlRings: true,
        showStreamlines: true,
      };

      const report = verifySceneIR(scene);
      expect(report.tier).toBe("IDEALIZED_ANALOGUE");
      expect(report.disclosures.some((d) => d.includes("singularities"))).toBe(true);
    });
  });

  describe("Tier 3: SAFE_PRESET_REPAIR & overconfidence shrinkage", () => {
    it("auto-repairs all-NaN SCALAR_SURFACE (sqrt(-x^2 - y^2 - 1)) and shrinks overconfident 0.99 prior", () => {
      const broken: ConceptSceneIR = {
        ...makeBase({ llmRawConfidence: 0.99 }),
        kind: "SCALAR_SURFACE",
        fxy: "sqrt(-x^2 - y^2 - 1)",
        domain: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 },
        resolution: 32,
        probe: { x: 0, y: 0 },
        showGradientArrow: true,
        showTangentPlane: true,
        showLevelContours: true,
      };

      const report = verifySceneIR(broken);
      expect(report.tier).toBe("SAFE_PRESET_REPAIR");
      expect(report.badgeLabel).toBe("SAFE PRESET REPAIR");
      expect(report.repaired).toBe(true);
      expect(report.scene.id).toBe("safe-repair-saddle");
      expect(report.calibratedConfidence).toBeLessThan(0.76);
      expect(report.maxResidual).toBeLessThan(1e-5);
    });

    it("auto-repairs out-of-bounds SCALAR_SURFACE probe", () => {
      const broken: ConceptSceneIR = {
        ...makeBase(),
        kind: "SCALAR_SURFACE",
        fxy: "x^2 + y^2",
        domain: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 },
        resolution: 32,
        probe: { x: 9, y: 0 },
        showGradientArrow: true,
        showTangentPlane: true,
        showLevelContours: true,
      };

      const report = verifySceneIR(broken);
      expect(report.tier).toBe("SAFE_PRESET_REPAIR");
      expect(report.repaired).toBe(true);
    });

    it("auto-repairs VECTOR_FIELD that evaluates to NaN everywhere", () => {
      const broken: ConceptSceneIR = {
        ...makeBase({ courseTag: "Electromagnetism" }),
        kind: "VECTOR_FIELD",
        fx: "ln(-abs(x) - 1)",
        fy: "0",
        fz: "0",
        domain: { min: -2, max: 2 },
        density: 5,
        streamlineSeeds: [[1, 0, 0]],
        probe: { x: 0, y: 0, z: 0 },
        showCurlRings: true,
        showStreamlines: true,
      };

      const report = verifySceneIR(broken);
      expect(report.tier).toBe("SAFE_PRESET_REPAIR");
      expect(report.scene.kind).toBe("VECTOR_FIELD");
    });

    it("auto-repairs STEREO_MOLECULE with broken bond references", () => {
      const broken: ConceptSceneIR = {
        ...makeBase({ courseTag: "Organic Chemistry" }),
        kind: "STEREO_MOLECULE",
        atoms: [
          { id: "C1", element: "C", position: [0, 0, 0] },
          { id: "H1", element: "H", position: [1, 0, 0] },
        ],
        bonds: [{ from: "C1", to: "MISSING_ATOM", order: 1 }],
        showMirrorPlane: true,
        mirrorOffset: 2,
        enantiomerRotationDeg: 0,
        chiralConfiguration: "ACHIRAL",
      };

      const report = verifySceneIR(broken);
      expect(report.tier).toBe("SAFE_PRESET_REPAIR");
      expect(report.scene.kind).toBe("STEREO_MOLECULE");
    });

    it("auto-repairs STEREO_MOLECULE that falsely claims R chirality on an achiral planar molecule", () => {
      const falseChiral: ConceptSceneIR = {
        ...makeBase({ courseTag: "Organic Chemistry" }),
        kind: "STEREO_MOLECULE",
        atoms: [
          { id: "C1", element: "C", position: [0, 0, 0], chiralCenter: true },
          { id: "Br", element: "Br", position: [1.5, 0, 0], priority: 1 },
          { id: "Cl", element: "Cl", position: [-1.4, 0, 0], priority: 2 },
          { id: "F", element: "F", position: [0, 1.3, 0], priority: 3 },
          { id: "H", element: "H", position: [0, -1.1, 0], priority: 4 },
        ],
        bonds: [
          { from: "C1", to: "Br", order: 1 },
          { from: "C1", to: "Cl", order: 1 },
          { from: "C1", to: "F", order: 1 },
          { from: "C1", to: "H", order: 1 },
        ],
        showMirrorPlane: true,
        mirrorOffset: 2,
        enantiomerRotationDeg: 0,
        chiralConfiguration: "R",
      };

      const report = verifySceneIR(falseChiral);
      expect(report.tier).toBe("SAFE_PRESET_REPAIR");
      expect(report.repaired).toBe(true);
    });

    it("auto-repairs WAVE_FOURIER with zero total amplitude", () => {
      const flatWave: ConceptSceneIR = {
        ...makeBase({ courseTag: "Waves & Signals" }),
        kind: "WAVE_FOURIER",
        harmonics: [{ n: 1, amplitude: 0, phase: 0, frequencyScale: 1 }],
        waveSpeed: 1,
        damping: 0,
        domainLength: 8,
        showComponents: true,
        is2DMembrane: false,
      };

      const report = verifySceneIR(flatWave);
      expect(report.tier).toBe("SAFE_PRESET_REPAIR");
      expect(report.scene.kind).toBe("WAVE_FOURIER");
    });

    it("verifyAndRepairUnknownScene cleanly recovers from malformed raw LLM JSON", () => {
      const report = verifyAndRepairUnknownScene(
        { kind: "SCALAR_SURFACE", fxy: "eval('evil')" },
        "LINEAR_TRANSFORM"
      );
      expect(report.tier).toBe("SAFE_PRESET_REPAIR");
      expect(report.repaired).toBe(true);
      expect(report.scene.kind).toBe("LINEAR_TRANSFORM");
      expect(report.disclosures[0]).toContain("Schema rejected");
    });
  });

  describe("numerical primitives (mathUtils)", () => {
    it("solves identity and repeated-eigenvalue matrices with residual < 1e-10", () => {
      const id = solveRealEigen3x3([
        [1, 0, 0],
        [0, 1, 0],
        [0, 0, 1],
      ]);
      expect(id.eigenpairs).toHaveLength(3);
      for (const pair of id.eigenpairs) {
        expect(pair.eigenvalue).toBeCloseTo(1, 10);
        expect(pair.residual).toBeLessThan(1e-10);
      }
    });

    it("separates chiral vs achiral geometries with Kabsch SO(3) mirror RMSD", () => {
      const chiralRmsd = computeKabschMirrorRmsd([
        { position: [0, 0, 0], weight: 12, label: "C" },
        { position: [1.1, 1.1, 1.1], weight: 80, label: "Br" },
        { position: [-1.0, -1.0, 1.0], weight: 35.5, label: "Cl" },
        { position: [-0.8, 0.8, -0.8], weight: 19, label: "F" },
        { position: [0.6, -0.6, -0.6], weight: 1, label: "H" },
      ]);
      const achiralRmsd = computeKabschMirrorRmsd([
        { position: [0, 0, 0], weight: 12, label: "C" },
        { position: [1, 1, 1], weight: 1, label: "H" },
        { position: [-1, -1, 1], weight: 1, label: "H" },
        { position: [-1, 1, -1], weight: 1, label: "H" },
        { position: [1, -1, -1], weight: 1, label: "H" },
      ]);

      expect(chiralRmsd).toBeGreaterThan(0.3);
      expect(achiralRmsd).toBeLessThan(1e-6);
    });
  });
});
