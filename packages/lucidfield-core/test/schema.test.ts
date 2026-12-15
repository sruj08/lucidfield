import { describe, expect, it } from "vitest";
import { ConceptSceneIRSchema, OKABE_ITO_INK } from "../src/schema";

const baseCommon = {
  id: "calc3-saddle",
  title: "Hyperbolic Paraboloid Saddle",
  courseTag: "Calculus III" as const,
  summary: "Explore positive and negative curvature across a classic Calc III saddle point.",
  latexEquation: "f(x, y) = \\htmlClass{sym-a}{a} x^2 - \\htmlClass{sym-b}{b} y^2",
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
    {
      id: "a",
      label: "x-curvature",
      symbol: "a",
      value: 1,
      min: -2,
      max: 2,
      step: 0.1,
      isPrimary: true,
    },
  ],
  socraticSnagStep: {
    oneNextActionPrompt: "Drag the teal probe along the x-axis, then along the y-axis. Notice how the gradient reverses sign at the origin.",
    targetHint: "Compare df/dx and df/dy near (0, 0).",
  },
  llmRawConfidence: 0.96,
  assumptionsDisclosed: ["Smooth C2 surface evaluated over [-2, 2]^2."],
};

describe("ConceptSceneIRSchema", () => {
  it("accepts a valid SCALAR_SURFACE scene IR", () => {
    const parsed = ConceptSceneIRSchema.safeParse({
      ...baseCommon,
      kind: "SCALAR_SURFACE",
      fxy: "a * x^2 - y^2",
      domain: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 },
      resolution: 44,
      probe: { x: 0.8, y: 0.5 },
    });
    expect(parsed.success).toBe(true);
  });

  it("accepts a valid LINEAR_TRANSFORM scene IR", () => {
    const parsed = ConceptSceneIRSchema.safeParse({
      ...baseCommon,
      id: "linalg-eigen",
      courseTag: "Linear Algebra",
      kind: "LINEAR_TRANSFORM",
      matrix3x3: [
        [2, 0, 0],
        [0, 1, 0],
        [0, 0, 0.5],
      ],
      morphT: 1,
      probeVector: [1, 0.4, 0],
    });
    expect(parsed.success).toBe(true);
  });

  it("accepts a valid VECTOR_FIELD, WAVE_FOURIER, and STEREO_MOLECULE scene IR", () => {
    const vf = ConceptSceneIRSchema.safeParse({
      ...baseCommon,
      id: "em-curl",
      courseTag: "Electromagnetism",
      kind: "VECTOR_FIELD",
      fx: "-y",
      fy: "x",
      fz: "0",
      domain: { min: -2, max: 2 },
      streamlineSeeds: [[1, 0, 0]],
      probe: { x: 1, y: 0, z: 0 },
    });
    const wf = ConceptSceneIRSchema.safeParse({
      ...baseCommon,
      id: "wave-square",
      courseTag: "Waves & Signals",
      kind: "WAVE_FOURIER",
      harmonics: [{ n: 1, amplitude: 1, phase: 0, frequencyScale: 1 }],
    });
    const sm = ConceptSceneIRSchema.safeParse({
      ...baseCommon,
      id: "orgo-chiral",
      courseTag: "Organic Chemistry",
      kind: "STEREO_MOLECULE",
      atoms: [
        { id: "C1", element: "C", position: [0, 0, 0], chiralCenter: true },
        { id: "Br", element: "Br", position: [1, 1, 1], priority: 1 },
      ],
      bonds: [{ from: "C1", to: "Br", order: 1 }],
      chiralConfiguration: "R",
    });

    expect(vf.success).toBe(true);
    expect(wf.success).toBe(true);
    expect(sm.success).toBe(true);
  });

  it("rejects Socratic prompts longer than 55 words", () => {
    const longPrompt = Array.from({ length: 58 }, (_, i) => `word${i}`).join(" ");
    const parsed = ConceptSceneIRSchema.safeParse({
      ...baseCommon,
      kind: "SCALAR_SURFACE",
      fxy: "x^2 - y^2",
      domain: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 },
      probe: { x: 0, y: 0 },
      socraticSnagStep: {
        oneNextActionPrompt: longPrompt,
        targetHint: "Keep it brief.",
      },
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects unsafe math expressions and invalid \\htmlClass injection in LaTeX", () => {
    const badExpr = ConceptSceneIRSchema.safeParse({
      ...baseCommon,
      kind: "SCALAR_SURFACE",
      fxy: "eval(x)",
      domain: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 },
      probe: { x: 0, y: 0 },
    });
    const badLatex = ConceptSceneIRSchema.safeParse({
      ...baseCommon,
      latexEquation: "\\htmlClass{bad class!}{x}",
      kind: "SCALAR_SURFACE",
      fxy: "x^2",
      domain: { xMin: -2, xMax: 2, yMin: -2, yMax: 2 },
      probe: { x: 0, y: 0 },
    });

    expect(badExpr.success).toBe(false);
    expect(badLatex.success).toBe(false);
  });
});
