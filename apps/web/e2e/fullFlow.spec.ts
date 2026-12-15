import { expect, test } from "@playwright/test";
import { StudioPage } from "./pages/StudioPage";

test.describe("Cross-Browser Course Ingestion & Socratic Coach Flow", () => {
  test("ingests all 4 MIT/OpenStax/LibreTexts university chips and runs Socratic Coach with 0 errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });

    const studio = new StudioPage(page);
    await studio.goto();

    for (const chipId of ["mit-1806", "mit-1802", "openstax-em", "libretexts-orgo"]) {
      await studio.clickUniversityChip(chipId);
    }

    // Trigger /api/coach Socratic step
    await page.getByRole("button", { name: "Coach" }).click();
    await expect(studio.katexEquation).toBeVisible();

    expect(errors).toEqual([]);
  });
});
