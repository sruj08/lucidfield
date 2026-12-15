import { describe, expect, it } from "vitest";
import {
  evaluateLinearTransform,
  fillTransformedLatticeSegments,
  getLatticeSegmentCount,
} from "../src/kernels/eigenKernel";
import {
  allocateSurfaceBuffers,
  evaluateSurfaceProbe,
  fillSurfaceBuffers,
} from "../src/kernels/surfaceKernel";
import {
  type LinearTransformSceneIR,
  OKABE_ITO_INK,
  type ScalarSurfaceSceneIR,
} from "../src/schema";

const saddleScene: ScalarSurfaceSceneIR = {
  id: "saddle-kernel-test",
  kind: "SCALAR_SURFACE",
  title: "Saddle Surface",
  courseTag: "Calculus III",
  summary: "Test saddle surface.",
  latexEquation: "f(x,y) = \\htmlClass{sym-a}{a} x^2 - y^2",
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
    { id: "a", label: "x-curvature", symbol: "a", value: 1.5, min: -2, max: 2, step: 0.1, isPrimary: true },
  ],
  fxy: "a * x^2 - y^2",
  domain: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 },
  resolution: 24,
  probe: { x: 1, y: -0.5 },
  showGradientArrow: true,
  showTangentPlane: true,
  showLevelContours: true,
  socraticSnagStep: {
    oneNextActionPrompt: "Move the probe to the origin to inspect zero gradient.",
    targetHint: "df/dx = 2ax, df/dy = -2y.",
  },
  llmRawConfidence: 0.96,
  assumptionsDisclosed: ["Smooth surface."],
};

const eigenScene: LinearTransformSceneIR = {
  id: "eigen-kernel-test",
  kind: "LINEAR_TRANSFORM",
  title: "Eigen Stretch",
  courseTag: "Linear Algebra",
  summary: "Test linear transform.",
  latexEquation: "A \\htmlClass{sym-v}{\\vec{v}} = \\lambda \\vec{v}",
  symbolBindings: [
    {
      id: "sym-v",
      latexSymbol: "\\vec{v}",
      label: "Probe",
      colorHex: OKABE_ITO_INK.teal,
      meshTargetId: "probe-vector",
    },
  ],
  parameters: [
    { id: "lambda1", label: "Stretch", symbol: "λ₁", value: 2, min: -2, max: 3, step: 0.1, isPrimary: true },
  ],
  matrix3x3: [
    [2, 0, 0],
    [0, 1.25, 0],
    [0, 0, 0.5],
  ],
  morphT: 1,
  probeVector: [1, 0, 0],
  showUnitSphere: true,
  showEigenvectors: true,
  gridRange: 2,
  socraticSnagStep: {
    oneNextActionPrompt: "Drag the probe vector until it locks onto an eigenvector.",
    targetHint: "Look for collinearity between v and Av.",
  },
  llmRawConfidence: 0.98,
  assumptionsDisclosed: ["Diagonal matrix."],
};

describe("Kernel 1 — surfaceKernel", () => {
  it("fills pre-allocated Float32Array buffers in-place with finite vertices and unit normals", () => {
    const buffers = allocateSurfaceBuffers(24);
    const { zMin, zMax } = fillSurfaceBuffers(saddleScene, buffers);

    expect(buffers.vertexCount).toBe(25 * 25);
    expect(zMax).toBeGreaterThan(zMin);
    for (let i = 0; i < buffers.positions.length; i++) {
      expect(Number.isFinite(buffers.positions[i])).toBe(true);
    }
    // Check sample normal length === 1
    const nx = buffers.normals[0]!;
    const ny = buffers.normals[1]!;
    const nz = buffers.normals[2]!;
    expect(Math.hypot(nx, ny, nz)).toBeCloseTo(1, 6);
  });

  it("computes exact probe value and analytic gradient for f(x,y) = 1.5*x^2 - y^2", () => {
    const readout = evaluateSurfaceProbe(saddleScene, 1, -0.5);
    expect(readout.z).toBeCloseTo(1.5 - 0.25, 8);
    expect(readout.dfdx).toBeCloseTo(3.0, 8);
    expect(readout.dfdy).toBeCloseTo(1.0, 8);
    expect(readout.gradMagnitude).toBeCloseTo(Math.hypot(3, 1), 8);
  });
});

describe("Kernel 3 — eigenKernel", () => {
  it("computes exact det(A), eigenpairs with residual < 1e-6, and detects eigenvector lock", () => {
    const locked = evaluateLinearTransform(eigenScene, 1, [1.5, 0, 0]);
    expect(locked.determinant).toBeCloseTo(2 * 1.25 * 0.5, 10);
    expect(locked.eigenpairs).toHaveLength(3);
    for (const pair of locked.eigenpairs) {
      expect(pair.residual).toBeLessThan(1e-6);
    }
    expect(locked.isEigenLocked).toBe(true);
    expect(locked.matchedEigenvalue).toBeCloseTo(2, 6);

    const unlocked = evaluateLinearTransform(eigenScene, 1, [1, 1, 0]);
    expect(unlocked.isEigenLocked).toBe(false);
    expect(unlocked.matchedEigenvalue).toBeNull();
  });

  it("fills transformed 3D lattice line segments into pre-allocated Float32Array", () => {
    const segs = getLatticeSegmentCount(2);
    const buf = new Float32Array(segs * 6);
    fillTransformedLatticeSegments(eigenScene.matrix3x3, 2, buf);

    expect(segs).toBe(75);
    let maxAbsX = 0;
    for (let i = 0; i < buf.length; i += 3) {
      expect(Number.isFinite(buf[i])).toBe(true);
      maxAbsX = Math.max(maxAbsX, Math.abs(buf[i]!));
    }
    // x range [-2, 2] scaled by lambda1=2 => max |x| = 4
    expect(maxAbsX).toBeCloseTo(4, 6);
  });
});
