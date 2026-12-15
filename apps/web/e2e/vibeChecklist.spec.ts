import { expect, test } from "@playwright/test";

test.describe("Vibe Coding 4-Pillar Production Checklist Audit", () => {
  test("1. Responsive phone/tablet/desktop viewports (320..1440px) + mobile nav drawer have 0px overflow", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 680 });
    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByTestId("verifier-badge")).toBeVisible();

    for (const [w, h] of [
      [320, 680],
      [375, 812],
      [390, 844],
      [768, 1024],
      [1024, 768],
      [1440, 900],
    ] as const) {
      await page.setViewportSize({ width: w, height: h });
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth
      );
      expect(overflow, `Expected 0px overflow at ${w}x${h}`).toBeLessThanOrEqual(0);

      if (w === 375) {
        // Test mobile slide-over navigation drawer on phone viewport
        await page.getByTestId("mobile-menu-btn").click();
        await expect(page.getByTestId("mobile-nav-drawer")).toBeVisible();
        await page.getByTestId("mobile-preset-calc3-saddle").click();
        await expect(page.getByTestId("mobile-nav-drawer")).toHaveCount(0);
        await expect(page.getByRole("heading", { name: "Calc III Hyperbolic Saddle" })).toBeVisible();
      }
    }
  });

  test("2. Interactive edge cases, empty search states, Guest vs Local Sync, and 404 recovery", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // Empty prompt submit -> helpful guidance banner
    await page.getByTestId("prompt-submit-btn").click();
    await expect(page.getByTestId("prompt-feedback-banner")).toContainText("Enter an equation");

    // Malformed equation syntax -> inline diagnostic + 1-click "Try example" recovery
    await page.getByTestId("prompt-input").fill("z = 2 + * x");
    await page.getByTestId("prompt-submit-btn").click();
    const banner = page.getByTestId("prompt-feedback-banner");
    await expect(banner).toContainText("Equation syntax check");
    await banner.getByRole("button", { name: "Try example" }).click();
    await expect(page.getByTestId("verifier-badge")).toContainText("VERIFIED EXACT");

    // Non-HTTPS SSRF URL blocked gracefully in UI
    await page.getByTestId("prompt-input").fill("http://localhost:8080/admin");
    await page.getByTestId("prompt-submit-btn").click();
    await expect(page.getByTestId("prompt-feedback-banner")).toContainText("Only public HTTPS");

    // Guest vs Local Vault Sync toggle
    const syncBtn = page.getByTestId("sync-mode-btn");
    await expect(syncBtn).toHaveAttribute("aria-pressed", "false");
    await syncBtn.click();
    await expect(syncBtn).toHaveAttribute("aria-pressed", "true");
    const savedVault = await page.evaluate(() =>
      window.localStorage.getItem("lucidfield:workspace-sync:v1")
    );
    expect(savedVault?.startsWith("ir=")).toBe(true);

    // Community gallery empty search state & reset
    await page.getByTestId("open-community-btn").click();
    await page.getByTestId("community-search-input").fill("zzzz-nonexistent-topic");
    const emptyCommunity = page.getByTestId("empty-search-state");
    await expect(emptyCommunity).toBeVisible();
    await emptyCommunity.getByRole("button", { name: "Reset search filter" }).click();
    await expect(emptyCommunity).toHaveCount(0);
    await page.getByRole("button", { name: "Close community gallery" }).click();

    // 404 Not Found recovery route
    const res404 = await page.goto("/non-existent-coordinate");
    expect(res404?.status()).toBe(404);
    await expect(page.getByText("That coordinate lies outside our domain")).toBeVisible();
    await page.getByRole("link", { name: "Open LucidField Studio" }).click();
    await expect(page.getByTestId("verifier-badge")).toBeVisible();
  });

  test("3. Transport & security headers, server rate-limit headers, /api/health, and Web Vitals CLS", async ({
    page,
    request,
  }) => {
    const homeRes = await request.get("/");
    expect(homeRes.status()).toBe(200);
    const headers = homeRes.headers();
    expect(headers["content-security-policy"]).toContain("default-src 'self'");
    expect(headers["strict-transport-security"]).toContain("max-age=63072000");
    expect(headers["x-content-type-options"]).toBe("nosniff");
    expect(headers["x-frame-options"]).toBe("DENY");
    expect(headers["cross-origin-opener-policy"]).toBe("same-origin");

    // /api/health runtime monitoring & verifier self-check
    const healthRes = await request.get("/api/health");
    expect(healthRes.status()).toBe(200);
    const healthJson = (await healthRes.json()) as { status: string; verifierSelfCheck: string };
    expect(healthJson.status).toBe("ok");
    expect(healthJson.verifierSelfCheck).toBe("VERIFIED_EXACT");

    // /api/compile server-side validation & sanitized error + rate-limit headers
    const badCompile = await request.post("/api/compile", {
      data: { prompt: "x".repeat(2000) },
    });
    expect(badCompile.status()).toBe(400);
    expect(badCompile.headers()["x-ratelimit-limit"]).toBe("60");
    const badBody = await badCompile.text();
    expect(badBody).not.toContain("at POST");

    // Measure Cumulative Layout Shift (CLS) & capture upgraded 3D studio showcase screenshots
    await page.addInitScript(() => {
      (window as unknown as { __clsScore: number }).__clsScore = 0;
      const obs = new PerformanceObserver((list) => {
        for (const entry of list.getEntries() as Array<PerformanceEntry & { hadRecentInput?: boolean; value?: number }>) {
          if (!entry.hadRecentInput && typeof entry.value === "number") {
            (window as unknown as { __clsScore: number }).__clsScore += entry.value;
          }
        }
      });
      obs.observe({ type: "layout-shift", buffered: true });
    });

    await page.goto("/", { waitUntil: "networkidle" });
    await expect(page.getByTestId("katex-live-values")).toBeVisible();

    const cls = await page.evaluate(
      () => (window as unknown as { __clsScore?: number }).__clsScore ?? 0
    );
    expect(cls).toBeLessThan(0.03);

    // Verify kernel readout transitions across Scalar Surface, Vector Field, and Stereo Molecule
    await page.getByTestId("rail-preset-calc3-saddle").click();
    await expect(page.getByTestId("live-val-gradMag")).toBeVisible();

    await page.getByTestId("rail-preset-maxwell-curl").click();
    await expect(page.getByTestId("live-val-curl")).toBeVisible();

    await page.getByTestId("rail-preset-orgo-chiral-rs").click();
    await expect(page.getByTestId("live-val-rmsd")).toBeVisible();
  });
});
