import { expect, test } from "@playwright/test";

test.describe("Studio Shell, Living KaTeX & 1:1 3D Manipulation", () => {
  test("enforces DESIGN-gemini.md tokens and renders zero console/page errors", async ({ page }) => {
    const consoleErrors: string[] = [];
    const pageErrors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });
    page.on("pageerror", (err) => pageErrors.push(err.message));

    await page.goto("/", { waitUntil: "networkidle" });

    // Check DESIGN-gemini.md palette & geometry tokens + wait for dynamic WebGL chunk mount
    await expect(page.getByTestId("lucidfield-webgl-canvas")).toBeVisible();
    const styles = await page.evaluate(() => {
      const bodyBg = getComputedStyle(document.body).backgroundColor;
      const rail = document.querySelector('[data-testid="nav-rail"]');
      const railRect = rail?.getBoundingClientRect();
      const railBg = rail ? getComputedStyle(rail).backgroundColor : "";
      const shareBtn = document.querySelector('[data-testid="share-lab-btn"]');
      const shareStyle = shareBtn ? getComputedStyle(shareBtn) : null;
      const stage = document.querySelector('[data-testid="optical-stage-host"]');
      const stageRadius = stage ? getComputedStyle(stage).borderRadius : "";
      const form = document.querySelector('form[role="search"]');
      const formRect = form?.getBoundingClientRect();
      const formRadius = form ? getComputedStyle(form).borderRadius : "";

      return {
        bodyBg,
        railWidth: railRect?.width ?? 0,
        railBg,
        shareBg: shareStyle?.backgroundColor ?? "",
        shareColor: shareStyle?.color ?? "",
        stageRadius,
        formHeight: formRect?.height ?? 0,
        formRadius,
      };
    });

    // #faf9f9 => rgb(250, 249, 249), #ffffff => rgb(255, 255, 255)
    expect(styles.bodyBg).toBe("rgb(250, 249, 249)");
    expect(styles.railWidth).toBe(288);
    expect(styles.railBg).toBe("rgb(255, 255, 255)");
    // #9dd2ff => rgb(157, 210, 255), #000000 => rgb(0, 0, 0)
    expect(styles.shareBg).toBe("rgb(157, 210, 255)");
    expect(styles.shareColor).toBe("rgb(0, 0, 0)");
    expect(styles.stageRadius).toBe("40px");
    expect(styles.formHeight).toBe(64);
    expect(styles.formRadius).toBe("32px");

    await expect(page.getByTestId("verifier-badge")).toContainText("VERIFIED EXACT");
    await expect(page.getByTestId("living-katex-equation")).toBeVisible();
    await expect(page.getByTestId("katex-live-values")).toBeVisible();

    // Verify WebGL canvas has crisp non-zero dimensions and zero horizontal overflow
    const layoutAudit = await page.evaluate(() => {
      const canvas = document.querySelector('[data-testid="lucidfield-webgl-canvas"]');
      const rect = canvas?.getBoundingClientRect();
      return {
        hasCanvas: Boolean(canvas),
        canvasWidth: rect?.width ?? 0,
        canvasHeight: rect?.height ?? 0,
        horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth,
      };
    });
    expect(layoutAudit.hasCanvas).toBe(true);
    expect(layoutAudit.canvasWidth).toBeGreaterThan(360);
    expect(layoutAudit.canvasHeight).toBeGreaterThan(360);
    expect(layoutAudit.horizontalOverflow).toBe(false);

    // Verify collapsible nav-rail roundtrip
    await page.getByTestId("rail-toggle-btn").click();
    await expect(page.getByTestId("nav-rail")).toHaveCount(0);
    await page.getByTestId("rail-open-btn").click();
    await expect(page.getByTestId("nav-rail")).toBeVisible();

    expect(pageErrors).toEqual([]);
    expect(consoleErrors).toEqual([]);
  });

  test("1:1 3D probe pointer drag & keyboard nudge update Living KaTeX DOM values immediately", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    // Switch to Calc III Hyperbolic Saddle for unambiguous (x, y) probe readout
    await page.getByTestId("rail-preset-calc3-saddle").click();
    await expect(page.getByTestId("live-val-x")).toBeVisible();

    const beforeX = await page.getByTestId("live-val-x").textContent();

    // Perform real pointer drag directly on the 3D handle when WebGL2 renderer is active
    const renderInfo = await page.evaluate(() => {
      const canvas = document.querySelector('[data-testid="lucidfield-webgl-canvas"]');
      return {
        mode: canvas?.getAttribute("data-render-mode") ?? "webgl2",
        pos: window.__lucidEngine?.getHandleScreenPosition() ?? null,
      };
    });
    if (renderInfo.mode !== "canvas2d" && renderInfo.pos) {
      await page.mouse.move(renderInfo.pos.x, renderInfo.pos.y);
      await page.mouse.down();
      await page.mouse.move(renderInfo.pos.x + 70, renderInfo.pos.y - 30, { steps: 8 });
      await page.mouse.up();
    }

    const afterDragX = await page.getByTestId("live-val-x").textContent();

    // Also test keyboard 3D probe nudge
    const stageHost = page.getByTestId("optical-stage-host");
    await stageHost.focus();
    await page.keyboard.press("ArrowRight");
    await page.keyboard.press("ArrowRight");

    const afterKeyX = await page.getByTestId("live-val-x").textContent();
    expect(afterKeyX).not.toBe(beforeX);
    if (renderInfo.mode !== "canvas2d" && renderInfo.pos) {
      expect(afterDragX).not.toBe(beforeX);
    }
  });

  test("switches across all 5 STEM kernels and compiles custom equation via floating prompt pill", async ({
    page,
  }) => {
    await page.goto("/", { waitUntil: "networkidle" });

    for (const presetId of [
      "calc3-saddle",
      "maxwell-curl",
      "fourier-square",
      "orgo-chiral-rs",
      "eigen-morph-3d",
    ]) {
      await page.getByTestId(`rail-preset-${presetId}`).click();
      await expect(page.getByTestId("verifier-badge")).toContainText("VERIFIED EXACT");
      await expect(page.getByTestId("katex-live-values")).toBeVisible();
    }

    // Compile custom equation directly in the 660x64px prompt pill
    await page.getByTestId("prompt-input").fill("z = sin(x) * cos(y)");
    await page.getByTestId("prompt-submit-btn").click();
    await expect(page.getByTestId("verifier-badge")).toContainText("VERIFIED EXACT");
    await expect(page.getByText("Custom Surface: z = sin(x) * cos(y)")).toBeVisible();
  });
});
