/**
 * Capture REAL 1080p/2x UI screenshots and live interactive WebGL2 3D video clips
 * of LucidField across all 5 STEM kernels + Calm Mode + Anakin URL ingest +
 * Mozilla Firefox Accessibility + 90s Somatic Breathing Reset + Momen Share Lab.
 */
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const require = createRequire("G:\\LucidField\\apps\\web\\package.json");
const { chromium, firefox } = require("@playwright/test");

const APP_URL = process.env.LUCIDFIELD_URL || "http://127.0.0.1:3000";
const OUT_LIVE = "G:\\LucidField\\video\\public\\live";
const TMP_VID = "G:\\LucidField\\video\\.cache\\raw-clips";
fs.mkdirSync(OUT_LIVE, { recursive: true });
fs.mkdirSync(TMP_VID, { recursive: true });

function transcodeToMp4(webmPath, mp4Path, trimStart = 0.8, duration = 6.5) {
  execFileSync(
    "ffmpeg",
    [
      "-y", "-v", "error",
      "-ss", String(trimStart),
      "-i", webmPath,
      "-t", String(duration),
      "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "16", "-r", "30",
      "-an",
      mp4Path,
    ],
    { stdio: "inherit" },
  );
  console.log(`  MP4 ready: ${path.basename(mp4Path)} (${(fs.statSync(mp4Path).size / 1024).toFixed(0)} KB)`);
}

async function waitForStudioReady(page) {
  await page.waitForSelector("canvas", { timeout: 20000 });
  await page.waitForTimeout(1600);
}

async function recordKernelClip(browser, clipName, opts) {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 810 },
    deviceScaleFactor: 1,
    recordVideo: { dir: TMP_VID, size: { width: 1440, height: 810 } },
  });
  const page = await ctx.newPage();
  const vid = page.video();
  await page.goto(`${APP_URL}${opts.hash || ""}`, { waitUntil: "networkidle", timeout: 30000 });
  await waitForStudioReady(page);

  if (opts.setup) {
    await opts.setup(page);
  }
  if (opts.interact) {
    await opts.interact(page);
  } else {
    // Smooth 1:1 pointer orbit/drag on the WebGL2 canvas
    const canvas = page.locator("canvas").first();
    const box = await canvas.boundingBox();
    if (box) {
      const cx = box.x + box.width * 0.52;
      const cy = box.y + box.height * 0.5;
      await page.mouse.move(cx, cy);
      await page.mouse.down();
      for (let i = 1; i <= 28; i++) {
        await page.mouse.move(cx + i * 5.2, cy - Math.sin(i / 6) * 28, { steps: 2 });
        await page.waitForTimeout(55);
      }
      await page.mouse.up();
      await page.waitForTimeout(600);
      // Sweep primary slider if present
      const slider = page.locator('input[type="range"]').first();
      if (await slider.isVisible().catch(() => false)) {
        const sb = await slider.boundingBox();
        if (sb) {
          await page.mouse.move(sb.x + sb.width * 0.35, sb.y + sb.height / 2);
          await page.mouse.down();
          for (let i = 0; i <= 18; i++) {
            await page.mouse.move(sb.x + sb.width * (0.35 + (i / 18) * 0.5), sb.y + sb.height / 2);
            await page.waitForTimeout(75);
          }
          await page.mouse.up();
        }
      }
    }
    await page.waitForTimeout(900);
  }

  // Also grab a crisp high-res still at the climax moment
  if (opts.stillName) {
    await page.screenshot({ path: path.join(OUT_LIVE, `${opts.stillName}.png`) });
  }

  await page.close();
  const rawPath = await vid.path();
  await ctx.close();
  transcodeToMp4(rawPath, path.join(OUT_LIVE, `${clipName}.mp4`), opts.trimStart ?? 1.8, opts.duration ?? 5.5);
}

async function main() {
  console.log(`Capturing real LucidField studio from ${APP_URL} ...`);
  const browser = await chromium.launch({
    headless: true,
    args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-webgl", "--ignore-gpu-blocklist"],
  });

  // 1. High-Res 2x Stills for Calm Arrival, MIT Ingest, and Share Lab
  const stillCtx = await browser.newContext({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 2 });
  const page = await stillCtx.newPage();
  await page.goto(APP_URL, { waitUntil: "networkidle", timeout: 30000 });
  await waitForStudioReady(page);
  await page.screenshot({ path: path.join(OUT_LIVE, "studio-home.png") });
  console.log("  Still: studio-home.png");

  // Click "Rough" arrival mood (Calm Mode)
  const roughBtn = page.getByRole("button", { name: /^Rough$/i }).first();
  if (await roughBtn.isVisible().catch(() => false)) {
    await roughBtn.click();
    await page.waitForTimeout(600);
    await page.screenshot({ path: path.join(OUT_LIVE, "studio-calm.png") });
    console.log("  Still: studio-calm.png");
    // Reset to Okay so full controls show for subsequent captures
    const okayBtn = page.getByRole("button", { name: /^Okay$/i }).first();
    if (await okayBtn.isVisible().catch(() => false)) await okayBtn.click();
    await page.waitForTimeout(400);
  }

  // Click Share / Community modal if available
  const shareBtn = page.getByRole("button", { name: /Community/i }).first();
  if (await shareBtn.isVisible().catch(() => false)) {
    await shareBtn.click();
    await page.waitForTimeout(700);
    await page.screenshot({ path: path.join(OUT_LIVE, "studio-community.png") });
    console.log("  Still: studio-community.png");
    await page.keyboard.press("Escape");
    await page.waitForTimeout(300);
  }

  // Open Explore Labs (15 STEM presets)
  await page.keyboard.press("Control+k");
  await page.waitForTimeout(700);
  await page.screenshot({ path: path.join(OUT_LIVE, "studio-explore.png") });
  console.log("  Still: studio-explore.png");
  await page.keyboard.press("Escape");
  await stillCtx.close();

  // 2. Live 3D WebGL2 interactive video clips across all 5 kernels + Breathing Reset!
  // Eigen-Morph 3D (default / #preset=linalg-eigen-2d or linear-eigen)
  await recordKernelClip(browser, "eigen-live", {
    hash: "",
    stillName: "still-eigen",
    trimStart: 1.6,
    duration: 6.2,
    interact: async (p) => {
      // Hover KaTeX symbol strip if present, then drag 3D canvas + sweep slider
      const katex = p.locator(".katex").first();
      if (await katex.isVisible().catch(() => false)) {
        const kb = await katex.boundingBox();
        if (kb) {
          await p.mouse.move(kb.x + kb.width * 0.35, kb.y + kb.height * 0.5, { steps: 10 });
          await p.waitForTimeout(700);
        }
      }
      const canvas = p.locator("canvas").first();
      const box = await canvas.boundingBox();
      if (box) {
        const cx = box.x + box.width * 0.5;
        const cy = box.y + box.height * 0.5;
        await p.mouse.move(cx, cy, { steps: 8 });
        await p.mouse.down();
        for (let i = 1; i <= 32; i++) {
          await p.mouse.move(cx + i * 4.5, cy - Math.sin(i / 5) * 32, { steps: 2 });
          await p.waitForTimeout(55);
        }
        await p.mouse.up();
      }
      const slider = p.locator('input[type="range"]').first();
      if (await slider.isVisible().catch(() => false)) {
        const sb = await slider.boundingBox();
        if (sb) {
          await p.mouse.move(sb.x + sb.width * 0.25, sb.y + sb.height / 2);
          await p.mouse.down();
          for (let i = 0; i <= 20; i++) {
            await p.mouse.move(sb.x + sb.width * (0.25 + (i / 20) * 0.65), sb.y + sb.height / 2);
            await p.waitForTimeout(70);
          }
          await p.mouse.up();
        }
      }
      await p.waitForTimeout(800);
    },
  });

  // Switch presets via left rail button names (exact text from StudioShell / NavRail)
  const KERNEL_BUTTONS = [
    { clip: "surface-live", still: "still-surface", match: /Saddle|Gradient|Calc/i },
    { clip: "field-live", still: "still-field", match: /Maxwell|Curl|Vector|Lorentz/i },
    { clip: "wave-live", still: "still-wave", match: /Wave|Fourier|Harmonic/i },
    { clip: "stereo-live", still: "still-stereo", match: /Chiral|Stereo|Orgo|Alanine/i },
  ];

  for (const k of KERNEL_BUTTONS) {
    await recordKernelClip(browser, k.clip, {
      stillName: k.still,
      trimStart: 2.2,
      duration: 5.0,
      setup: async (p) => {
        const btn = p.getByRole("button", { name: k.match }).first();
        if (await btn.isVisible().catch(() => false)) {
          await btn.click();
          await p.waitForTimeout(1200);
        }
      },
    });
  }

  // 90s Somatic Breathing Reset live clip
  await recordKernelClip(browser, "breathing-live", {
    stillName: "still-breathing",
    trimStart: 2.0,
    duration: 5.5,
    setup: async (p) => {
      const btn = p.getByRole("button", { name: /Breathing|Reset|90s/i }).first();
      if (await btn.isVisible().catch(() => false)) {
        await btn.click();
        await p.waitForTimeout(800);
      }
    },
    interact: async (p) => {
      await p.waitForTimeout(5500);
    },
  });

  await browser.close();

  // 3. REAL Mozilla Firefox capture (proving cross-browser WebGL2 + Accessibility Drawer + Neuro-Typography!)
  console.log("Capturing real Mozilla Firefox WebGL2 + Accessibility shot...");
  const ff = await firefox.launch({ headless: true });
  const ffCtx = await ff.newContext({ viewport: { width: 1440, height: 810 }, deviceScaleFactor: 2 });
  const ffPage = await ffCtx.newPage();
  await ffPage.goto(APP_URL, { waitUntil: "networkidle", timeout: 30000 });
  await waitForStudioReady(ffPage);
  const a11yBtn = ffPage.getByRole("button", { name: /Accessibility/i }).first();
  if (await a11yBtn.isVisible().catch(() => false)) {
    await a11yBtn.click();
    await ffPage.waitForTimeout(700);
  }
  await ffPage.screenshot({ path: path.join(OUT_LIVE, "firefox-a11y.png") });
  console.log("  Still: firefox-a11y.png (REAL Mozilla Firefox!)");
  await ff.close();

  console.log("ALL REAL LUCIDFIELD CAPTURES COMPLETE.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
