import { expect, test } from "@playwright/test";

test.describe("Calm Pacing & 90s Somatic Breathing Reset", () => {
  test("Calm mode hides secondary controls and 90s breathing reset honors prefers-reduced-motion", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/", { waitUntil: "networkidle" });

    // Default 'okay' mood on Eigen-Morph shows both lambda1 and secondary morphT slider
    await expect(page.getByTestId("param-value-lambda1")).toBeVisible();
    await expect(page.getByTestId("param-value-morphT")).toBeVisible();

    // Selecting 'Rough' activates Calm mode -> hides secondary slider & shows gentle non-punitive nudge
    await page.getByRole("button", { name: "Rough" }).click();
    await expect(page.getByTestId("param-value-lambda1")).toBeVisible();
    await expect(page.getByTestId("param-value-morphT")).toHaveCount(0);
    await expect(page.getByTestId("calm-nudge-banner")).toBeVisible();

    // Launch 90s Somatic Breathing Reset and verify reduced-motion cross-fade flag
    await page.getByTestId("start-breathing-btn").click();
    const overlay = page.getByTestId("breathing-reset-overlay");
    await expect(overlay).toBeVisible();
    await expect(overlay).toHaveAttribute("data-reduced-motion", "true");
    await expect(page.getByTestId("breathing-phase-label")).toContainText(/Inhale|Hold|Exhale/);

    // Return to 3D lab cleanly
    await page.getByTestId("close-breathing-btn").click();
    await expect(overlay).toHaveCount(0);
  });
});
