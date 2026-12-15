import { describe, expect, it, vi } from "vitest";
import {
  clampToWordLimit,
  compileConceptWithAdaption,
  generateSocraticCoachStep,
} from "../src/compiler";
import { CANONICAL_STEM_PRESETS } from "../src/presets";

describe("compiler — Adaption Labs /api/compile & /api/coach with <35ms fallback", () => {
  it("falls back deterministically in <35ms when API key is missing", async () => {
    const res = await compileConceptWithAdaption({ prompt: "z = sin(x) * cos(y)" });
    expect(res.source).toBe("deterministic-fallback");
    expect(res.latencyMs).toBeLessThan(35);
    expect(res.report.tier).toBe("VERIFIED_EXACT");
    expect(res.report.scene.kind).toBe("SCALAR_SURFACE");
  });

  it("compiles live Adaption Labs JSON and verifies invariants post-hoc", async () => {
    const validScene = CANONICAL_STEM_PRESETS[0]!;
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify(validScene) } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const res = await compileConceptWithAdaption(
      { prompt: "3x3 symmetric eigenvalues" },
      { apiKey: "test-server-key", fetchImpl: mockFetch }
    );

    expect(mockFetch).toHaveBeenCalledTimes(1);
    expect(res.source).toBe("adaption-live");
    expect(res.report.tier).toBe("VERIFIED_EXACT");
    expect(res.report.scene.id).toBe(validScene.id);
  });

  it("auto-repairs hallucinated/unsafe LLM JSON into a verified scene", async () => {
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({
          choices: [{ message: { content: JSON.stringify({ kind: "SCALAR_SURFACE", fxy: "eval(1)" }) } }],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const res = await compileConceptWithAdaption(
      { prompt: "saddle surface" },
      { apiKey: "test-server-key", fetchImpl: mockFetch }
    );

    expect(res.source).toBe("adaption-live");
    expect(res.report.tier).toBe("SAFE_PRESET_REPAIR");
    expect(res.report.repaired).toBe(true);
  });

  it("handles HTTP 429 rate limiting and network errors seamlessly via deterministic fallback", async () => {
    const rateLimited = vi.fn().mockResolvedValue(new Response("Too Many Requests", { status: 429 }));
    const r429 = await compileConceptWithAdaption(
      { prompt: "maxwell curl vortex" },
      { apiKey: "test-key", fetchImpl: rateLimited }
    );
    expect(r429.source).toBe("deterministic-fallback");
    expect(r429.report.scene.id).toBe("maxwell-curl");

    const networkFail = vi.fn().mockRejectedValue(new TypeError("Failed to fetch"));
    const rNet = await compileConceptWithAdaption(
      { prompt: "chiral molecule", imageName: "orgo-chiral-homework.png" },
      { apiKey: "test-key", fetchImpl: networkFail }
    );
    expect(rNet.source).toBe("deterministic-fallback");
    expect(rNet.report.scene.kind).toBe("STEREO_MOLECULE");
  });

  it("strictly enforces <= 55 words on /api/coach Socratic output", async () => {
    const verbose = Array.from({ length: 80 }, (_, i) => `word${i}`).join(" ");
    const mockFetch = vi.fn().mockResolvedValue(
      new Response(
        JSON.stringify({ choices: [{ message: { content: verbose } }] }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )
    );

    const coach = await generateSocraticCoachStep(
      {
        sceneTitle: "Eigen-Morph 3D",
        courseTag: "Linear Algebra",
        arrivalMood: "rough",
        basePrompt: "Drag the teal vector until it aligns with its image.",
      },
      { apiKey: "test-key", fetchImpl: mockFetch }
    );

    expect(coach.source).toBe("adaption-live");
    expect(coach.wordCount).toBeLessThanOrEqual(55);
    expect(clampToWordLimit(verbose, 55).split(/\s+/).length).toBeLessThanOrEqual(55);
  });
});
