import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.describe("Multi-Sensory Accessibility & WCAG AA Audit", () => {
  test("passes @axe-core/playwright with 0 WCAG 2.1 AA violations on studio and accessibility drawer", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    const studioScan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(studioScan.violations).toEqual([]);

    // Open multi-sensory accessibility drawer & verify ARIA scene tree + 6 locales
    await page.getByTestId("open-a11y-btn").click();
    await expect(page.getByTestId("accessibility-drawer")).toBeVisible();
    await expect(page.getByTestId("aria-scene-tree")).toBeVisible();

    await page.getByTestId("locale-btn-hi").click();
    await expect(page.getByTestId("localized-narration-text")).toContainText("3D");
    await page.getByTestId("locale-btn-ar").click();
    await expect(page.getByTestId("localized-narration-text")).toHaveAttribute("dir", "rtl");

    const drawerScan = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"])
      .analyze();
    expect(drawerScan.violations).toEqual([]);
  });

  test("keyboard-only user can navigate stage, toggle sonification, and explore 3D probe", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // Toggle stereo sonification button via keyboard Enter
    const sonifyBtn = page.getByTestId("stage-sonify-btn");
    await sonifyBtn.focus();
    await page.keyboard.press("Enter");
    await expect(sonifyBtn).toHaveAttribute("aria-pressed", "true");

    // Focus 3D stage and explore via Arrow keys
    await page.getByTestId("rail-preset-calc3-saddle").focus();
    await page.keyboard.press("Enter");
    const before = await page.getByTestId("live-val-x").textContent();

    await page.getByTestId("optical-stage-host").focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowUp");

    const after = await page.getByTestId("live-val-x").textContent();
    expect(after).not.toBe(before);
    await expect(page.getByTestId("aria-live-narrator")).toContainText("Probe at");
  });
});
