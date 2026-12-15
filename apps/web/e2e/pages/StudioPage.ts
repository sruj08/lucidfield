import { type Locator, type Page, expect } from "@playwright/test";

export class StudioPage {
  readonly page: Page;
  readonly promptInput: Locator;
  readonly compileBtn: Locator;
  readonly verifierBadge: Locator;
  readonly katexEquation: Locator;
  readonly liveValues: Locator;
  readonly stageHost: Locator;
  readonly shareBtn: Locator;

  constructor(page: Page) {
    this.page = page;
    this.promptInput = page.getByTestId("prompt-input");
    this.compileBtn = page.getByTestId("prompt-submit-btn");
    this.verifierBadge = page.getByTestId("verifier-badge");
    this.katexEquation = page.getByTestId("living-katex-equation");
    this.liveValues = page.getByTestId("katex-live-values");
    this.stageHost = page.getByTestId("optical-stage-host");
    this.shareBtn = page.getByTestId("share-lab-btn");
  }

  async goto(): Promise<void> {
    await this.page.goto("/", { waitUntil: "networkidle" });
    await expect(this.verifierBadge).toBeVisible();
  }

  async selectRailPreset(presetId: string): Promise<void> {
    await this.page.getByTestId(`rail-preset-${presetId}`).click();
    await expect(this.verifierBadge).toContainText("VERIFIED EXACT");
  }

  async clickUniversityChip(chipId: string): Promise<void> {
    await this.page.getByTestId(`course-chip-${chipId}`).click();
    await expect(this.verifierBadge).toContainText("VERIFIED EXACT");
    await expect(this.liveValues).toBeVisible();
  }

  async compileEquation(expr: string): Promise<void> {
    await this.promptInput.fill(expr);
    await this.compileBtn.click();
    await expect(this.verifierBadge).toContainText("VERIFIED EXACT");
  }
}
