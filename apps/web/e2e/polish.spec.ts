import { expect, test } from "@playwright/test";

test.describe("Web Assets, Embodied Hand Hints & Mobile/Scroll Overflow Audit", () => {
  test("serves all favicon, manifest, OG, Twitter, robots.txt, sitemap.xml, and llms.txt assets with HTTP 200", async ({
    request,
    page,
  }) => {
    for (const asset of [
      "/icon.svg",
      "/favicon-16x16.png",
      "/favicon-32x32.png",
      "/favicon-96x96.png",
      "/apple-touch-icon.png",
      "/android-chrome-192x192.png",
      "/android-chrome-512x512.png",
      "/og-image.png",
      "/twitter-image.png",
      "/site.webmanifest",
      "/robots.txt",
      "/sitemap.xml",
      "/llms.txt",
      "/llms-full.txt",
    ]) {
      const res = await request.get(asset);
      expect(res.status(), `Expected 200 for ${asset}`).toBe(200);
    }

    await page.goto("/", { waitUntil: "domcontentloaded" });
    const ldJson = await page
      .locator('script[type="application/ld+json"]')
      .textContent();
    expect(ldJson).toContain("EducationalApplication");
    expect(ldJson).toContain("LucidField");
    expect(ldJson).toContain("https://youtu.be/cTTFIbyWdzk");
    await expect(page.getByTestId("footer-demo-link")).toHaveAttribute(
      "href",
      "https://youtu.be/cTTFIbyWdzk"
    );
  });

  test("has 0px horizontal overflow across 320px, 375px, and 390px mobile viewports", async ({
    page,
  }) => {
    for (const width of [320, 375, 390]) {
      await page.setViewportSize({ width, height: 800 });
      await page.goto("/", { waitUntil: "networkidle" });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow, `Overflow at ${width}px viewport`).toBeLessThanOrEqual(0);
    }
  });

  test("opens offline embodied hand hints for Right-Hand Rule and Chiral Mirror-Hand Test", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // Maxwell curl -> Right-Hand Rule cue
    await page.getByTestId("rail-preset-maxwell-curl").click();
    await page.getByTestId("stage-hand-hint-btn").click();
    await expect(page.getByTestId("hand-hint-modal")).toContainText("Right-Hand Rule");
    await page.getByRole("button", { name: "Close hand hint" }).click();

    // Orgo chirality -> Chiral Mirror-Hand Test
    await page.getByTestId("rail-preset-orgo-chiral-rs").click();
    await page.getByTestId("stage-hand-hint-btn").click();
    await expect(page.getByTestId("hand-hint-modal")).toContainText("Chiral Mirror-Hand Test");
  });
});
