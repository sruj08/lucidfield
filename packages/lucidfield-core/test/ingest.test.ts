import { describe, expect, it, vi } from "vitest";
import {
  UNIVERSITY_COURSE_CHIPS,
  ingestCourseUrlWithAnakin,
  validatePublicHttpsUrl,
} from "../src/ingest";

describe("ingest — Anakin /api/ingest & SSRF Protection", () => {
  describe("SSRF validator blocks all local, private, metadata, and non-HTTPS URLs", () => {
    it.each([
      "http://ocw.mit.edu/courses",
      "https://localhost/admin",
      "https://sub.localhost/test",
      "https://127.0.0.1/secret",
      "https://10.0.0.1/internal",
      "https://172.16.0.5/cluster",
      "https://192.168.1.1/router",
      "https://169.254.169.254/latest/meta-data/",
      "https://[::1]/loopback",
      "https://2130706433/",
      "https://0x7f000001/",
      "https://user:pass@ocw.mit.edu/",
      "https://internal.local/db",
      "file:///etc/passwd",
      "javascript:alert(1)",
    ])("blocks unsafe SSRF target: %s", (badUrl) => {
      const result = validatePublicHttpsUrl(badUrl);
      expect(result.valid).toBe(false);
    });

    it("permits valid public HTTPS university URLs", () => {
      const ok = validatePublicHttpsUrl("https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/");
      expect(ok.valid).toBe(true);
    });
  });

  describe("4 pre-cached university course chips & live Anakin scrape", () => {
    it.each(UNIVERSITY_COURSE_CHIPS.map((c) => [c.id, c] as const))(
      "compiles university chip %s into a VERIFIED_EXACT 3D scene with sourceUrl preserved",
      async (_id, chip) => {
        const res = await ingestCourseUrlWithAnakin(chip.url);
        expect(res.source).toBe("cached-course");
        expect(res.sourceUrl).toBe(chip.url);
        expect(res.report.tier).toBe("VERIFIED_EXACT");
        expect(res.report.scene.sourceUrl).toBe(chip.url);
      }
    );

    it("scrapes via Anakin API when key is present and compiles extracted syllabus Markdown", async () => {
      const mockFetch = vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({
            title: "MIT 18.02 Saddle Points",
            markdown: "Explore hyperbolic paraboloid saddle surfaces f(x,y) = x^2 - y^2.",
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        )
      );

      const res = await ingestCourseUrlWithAnakin(
        "https://ocw.mit.edu/courses/18-02sc-multivariable-calculus-fall-2010/",
        { anakinApiKey: "anakin-test-key", fetchImpl: mockFetch }
      );

      expect(mockFetch).toHaveBeenCalledTimes(1);
      expect(res.source).toBe("anakin-live");
      expect(res.report.tier).toBe("VERIFIED_EXACT");
      expect(res.report.scene.kind).toBe("SCALAR_SURFACE");
    });
  });
});
