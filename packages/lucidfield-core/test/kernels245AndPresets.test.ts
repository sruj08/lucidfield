import { describe, expect, it } from "vitest";
import { SUPPORTED_LOCALES, narrateSceneOverview } from "../src/ariaNarrator";
import { evaluateFieldProbe, integrateStreamlineRK4 } from "../src/kernels/fieldKernel";
import { computeMirroredAtomPosition, evaluateStereoReadout } from "../src/kernels/stereoKernel";
import { evaluateWaveReadout, fillCompositeWavePositions } from "../src/kernels/waveKernel";
import { CANONICAL_STEM_PRESETS, getPresetById, matchPromptToPreset } from "../src/presets";
import { ConceptSceneIRSchema } from "../src/schema";
import { verifySceneIR } from "../src/verifier";

describe("Kernels 2, 4 & 5 + 15 Canonical STEM Presets", () => {
  describe("15 canonical undergraduate STEM weed-out presets", () => {
    it("ships exactly 15 unique presets covering all 5 mathematical kernels", () => {
      expect(CANONICAL_STEM_PRESETS).toHaveLength(15);
      const ids = new Set(CANONICAL_STEM_PRESETS.map((p) => p.id));
      expect(ids.size).toBe(15);

      const kinds = new Set(CANONICAL_STEM_PRESETS.map((p) => p.kind));
      expect(kinds).toEqual(
        new Set([
          "SCALAR_SURFACE",
          "VECTOR_FIELD",
          "LINEAR_TRANSFORM",
          "WAVE_FOURIER",
          "STEREO_MOLECULE",
        ])
      );
    });

    it.each(CANONICAL_STEM_PRESETS.map((p) => [p.id, p] as const))(
      "preset %s passes strict Zod schema and post-hoc verifier with 0 errors and no repair",
      (_id, preset) => {
        // Arrange & Act
        const schemaResult = ConceptSceneIRSchema.safeParse(preset);
        const report = verifySceneIR(preset);

        // Assert
        expect(schemaResult.success).toBe(true);
        expect(report.repaired).toBe(false);
        expect(report.tier).toBe("VERIFIED_EXACT");
        expect(report.checks.every((c) => c.passed)).toBe(true);
      }
    );
  });

  describe("Kernel 2 — VECTOR_FIELD RK4 & Curl Probe", () => {
    it("achieves < 0.1% closed-loop radial drift on a full 2*pi circular vortex streamline", () => {
      // Arrange
      const vortex = getPresetById("maxwell-curl")!;
      if (vortex.kind !== "VECTOR_FIELD") throw new Error("Expected VECTOR_FIELD");

      // Act: omega = 1.0, period = 2*pi, dt = 0.05 => 126 steps covers ~6.30 rad (> 2*pi)
      const pts = integrateStreamlineRK4(vortex, [1, 0, 0], {
        dt: 0.05,
        steps: 126,
        paramOverrides: { omega: 1.0 },
      });

      // Assert
      const numPoints = pts.length / 3;
      expect(numPoints).toBe(127);

      let maxRadialDrift = 0;
      for (let i = 0; i < numPoints; i++) {
        const x = pts[i * 3]!;
        const y = pts[i * 3 + 1]!;
        const r = Math.hypot(x, y);
        maxRadialDrift = Math.max(maxRadialDrift, Math.abs(r - 1));
      }
      // 0.1% drift === 0.001
      expect(maxRadialDrift).toBeLessThan(0.001);
    });

    it("computes exact axial curl (0, 0, 2*omega) and zero divergence for rigid-body rotation", () => {
      const vortex = getPresetById("maxwell-curl")!;
      if (vortex.kind !== "VECTOR_FIELD") throw new Error("Expected VECTOR_FIELD");

      const probe = evaluateFieldProbe(vortex, 1.2, -0.7, 0.3, { omega: 1.5 });
      expect(probe.divergence).toBeCloseTo(0, 8);
      expect(probe.curl[0]).toBeCloseTo(0, 8);
      expect(probe.curl[1]).toBeCloseTo(0, 8);
      expect(probe.curl[2]).toBeCloseTo(3.0, 8);
      expect(probe.curlMagnitude).toBeCloseTo(3.0, 8);
    });
  });

  describe("Kernel 4 — WAVE_FOURIER", () => {
    it("fills pre-allocated Float32Array positions cleanly and reports accurate Parseval energy", () => {
      const wave = getPresetById("fourier-square")!;
      if (wave.kind !== "WAVE_FOURIER") throw new Error("Expected WAVE_FOURIER");

      const samples = 96;
      const out = new Float32Array(samples * 3);
      fillCompositeWavePositions(wave, 0.5, samples, out, { modes: 3, amp: 1 });
      const readout = evaluateWaveReadout(wave, 2.0, 0.5, { modes: 3, amp: 1 });

      for (let i = 0; i < out.length; i++) {
        expect(Number.isFinite(out[i])).toBe(true);
      }
      expect(readout.harmonicCount).toBe(3);
      const expectedEnergy = 0.5 * (1 + 0.3333 * 0.3333 + 0.2 * 0.2);
      expect(readout.parsevalEnergy).toBeCloseTo(expectedEnergy, 6);
    });
  });

  describe("Kernel 5 — STEREO_MOLECULE", () => {
    it("distinguishes chiral CHBrClF from achiral CH2Cl2 and reflects/rotates atoms accurately", () => {
      const chiral = getPresetById("orgo-chiral-rs")!;
      const achiral = getPresetById("orgo-achiral-dcm")!;
      if (chiral.kind !== "STEREO_MOLECULE" || achiral.kind !== "STEREO_MOLECULE") {
        throw new Error("Expected STEREO_MOLECULE");
      }

      const chiralReadout = evaluateStereoReadout(chiral);
      const achiralReadout = evaluateStereoReadout(achiral);

      expect(chiralReadout.isSuperimposable).toBe(false);
      expect(chiralReadout.kabschMirrorRmsd).toBeGreaterThan(0.2);
      expect(achiralReadout.isSuperimposable).toBe(true);
      expect(achiralReadout.kabschMirrorRmsd).toBeLessThan(1e-5);

      const mirrored = computeMirroredAtomPosition([1, 2, 0], 3, 0);
      expect(mirrored[0]).toBeCloseTo(2, 8);
      expect(mirrored[1]).toBeCloseTo(2, 8);
      expect(mirrored[2]).toBeCloseTo(0, 8);
    });
  });

  describe("Offline deterministic matcher & 6-language ARIA narrator", () => {
    it("compiles custom surface equation prompts directly into verified ConceptSceneIR", () => {
      const scene = matchPromptToPreset("z = sin(x) * cos(y)");
      expect(scene.kind).toBe("SCALAR_SURFACE");
      const report = verifySceneIR(scene);
      expect(report.tier).toBe("VERIFIED_EXACT");
    });

    it("generates ARIA scene overviews across all 6 supported locales", () => {
      const report = verifySceneIR(CANONICAL_STEM_PRESETS[0]!);
      for (const loc of SUPPORTED_LOCALES) {
        const text = narrateSceneOverview(report, loc.code);
        expect(text.length).toBeGreaterThan(20);
      }
    });
  });
});
