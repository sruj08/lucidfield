import { expect, test } from "@playwright/test";

test.describe("Lossless #ir= Permalink & Community Gallery", () => {
  test("shared #ir= permalink reproduces identical custom 3D scene and parameter state offline", async ({
    browser,
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // Compile custom surface and adjust parameter a -> 1.5
    await page.getByTestId("prompt-input").fill("z = sin(x) * cos(y)");
    await page.getByTestId("prompt-submit-btn").click();
    await expect(page.getByText("Custom Surface: z = sin(x) * cos(y)")).toBeVisible();

    const slider = page.locator("#param-a");
    await slider.fill("1.5");
    await expect(page.getByTestId("param-value-a")).toContainText("1.50");

    // Click Share lab -> encodes lossless #ir=... into URL hash & saves to Community gallery
    await page.getByTestId("share-lab-btn").click();
    await expect(page.getByTestId("share-lab-btn")).toContainText("Shared & copied");
    const sharedHash = await page.evaluate(() => window.location.hash);
    expect(sharedHash.startsWith("#ir=")).toBe(true);

    // Open a clean incognito context, load app, go OFFLINE, and apply #ir= hash
    const incognito = await browser.newContext();
    const guestPage = await incognito.newPage();
    await guestPage.goto("/", { waitUntil: "networkidle" });
    await incognito.setOffline(true);

    await guestPage.evaluate((h) => {
      window.location.hash = h;
    }, sharedHash);

    await expect(guestPage.getByText("Custom Surface: z = sin(x) * cos(y)")).toBeVisible();
    await expect(guestPage.getByTestId("param-value-a")).toContainText("1.50");
    await expect(guestPage.getByTestId("verifier-badge")).toContainText("VERIFIED EXACT");
    await incognito.close();
  });

  test("Community gallery opens with zero login wall and loads shared labs", async ({ page }) => {
    await page.goto("/", { waitUntil: "networkidle" });
    await page.getByTestId("open-community-btn").click();
    const modal = page.getByTestId("community-gallery-modal");
    await expect(modal).toBeVisible();
    await expect(modal.getByText("Calc III Hyperbolic Saddle")).toBeVisible();
  });
});
