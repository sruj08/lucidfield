import { describe, expect, it } from "vitest";
import { decodeScenePermalink, encodeScenePermalink } from "../src/permalink";
import { matchPromptToPreset } from "../src/presets";

describe("permalink — lossless #ir= URL state codec", () => {
  it("round-trips a custom compiled ConceptSceneIR and modified parameters losslessly", () => {
    const custom = matchPromptToPreset("z = sin(x) * cos(y)");
    const hash = encodeScenePermalink(custom, { a: 1.5 });

    expect(hash.startsWith("ir=")).toBe(true);
    const decoded = decodeScenePermalink(`#${hash}`);
    expect(decoded).not.toBeNull();
    expect(decoded!.report.tier).toBe("VERIFIED_EXACT");
    expect(decoded!.report.scene.title).toBe(custom.title);
    expect(decoded!.params.a).toBe(1.5);
  });

  it("clamps out-of-range parameters and returns null on malformed hashes", () => {
    const custom = matchPromptToPreset("z = x^2 - y^2");
    const hash = encodeScenePermalink(custom, { a: 999 });
    const decoded = decodeScenePermalink(hash);

    expect(decoded).not.toBeNull();
    expect(decoded!.params.a).toBe(2); // clamped to schema max
    expect(decodeScenePermalink("#ir=%%%not-valid%%%")).toBeNull();
  });
});
