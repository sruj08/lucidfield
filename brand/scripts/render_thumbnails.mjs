import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire("G:\\LucidField\\apps\\web\\package.json");
const { chromium } = require("@playwright/test");

const ROOT = "G:\\LucidField";
const OUT_DIR = path.join(ROOT, "docs", "thumbnails");
fs.mkdirSync(OUT_DIR, { recursive: true });

const MARK_LIGHT = fs.readFileSync(path.join(ROOT, "brand", "svg", "lucidfield-mark-transparent-light.svg"), "utf8");
const MARK_DARK = fs.readFileSync(path.join(ROOT, "brand", "svg", "lucidfield-mark-transparent-dark.svg"), "utf8");

function buildHtml(mode) {
  const isDark = mode === "dark";
  const bg = isDark
    ? "radial-gradient(ellipse 75% 75% at 50% 45%, #151D2E 0%, #0B0E14 68%, #06080C 100%)"
    : "radial-gradient(ellipse 75% 75% at 50% 45%, #FFFFFF 0%, #F4F6F9 68%, #E6EBF2 100%)";

  const ink = isDark ? "#FFFFFF" : "#111318";
  const accent = isDark ? "#60A5FA" : "#0B57D0";
  const headlineAccent = isDark ? "#4F94FF" : "#0B57D0";
  const muted = isDark ? "#CBD5E1" : "#5B6472";
  const markSvg = (isDark ? MARK_DARK : MARK_LIGHT)
    .replace(/width="[^"]*"/, 'width="82"')
    .replace(/height="[^"]*"/, 'height="82"');

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 1920px;
      height: 1080px;
      overflow: hidden;
      background: ${bg};
      display: flex;
      align-items: center;
      justify-content: center;
      -webkit-font-smoothing: antialiased;
    }
    /* Centered optical safe zone across 16:9 launch & OpenGraph thumbnails */
    .stack {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      transform: translateY(-16px);
      max-width: 1220px;
      padding: 0 48px;
    }
    .brand-row {
      display: inline-flex;
      align-items: center;
      gap: 20px;
    }
    .wordmark {
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      font-size: 62px;
      line-height: 1;
      letter-spacing: -0.025em;
      font-weight: 700;
      color: ${ink};
    }
    .wordmark span {
      color: ${headlineAccent};
      font-weight: 600;
    }
    .eyebrow {
      margin-top: 42px;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      font-size: 21px;
      font-weight: 700;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: ${accent};
    }
    .headline {
      margin-top: 28px;
      font-family: 'Instrument Serif', Georgia, serif;
      font-size: 106px;
      line-height: 1.04;
      font-weight: 400;
      letter-spacing: -0.015em;
      color: ${ink};
      white-space: nowrap;
    }
    .headline span {
      color: ${headlineAccent};
    }
    .subtitle {
      margin-top: 32px;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      font-size: 27px;
      line-height: 1.42;
      font-weight: 500;
      color: ${muted};
      max-width: 880px;
    }
  </style>
</head>
<body>
  <main class="stack">
    <div class="brand-row">
      ${markSvg}
      <div class="wordmark">Lucid<span>Field</span></div>
    </div>
    <div class="eyebrow">NEURO-SYMBOLIC 3D STUDIO</div>
    <h1 class="headline">Step inside. <span>Touch the math.</span></h1>
    <p class="subtitle">Turn any STEM equation, slide, or syllabus URL into a post-hoc verified 60 FPS 3D studio.</p>
  </main>
</body>
</html>`;
}

async function main() {
  const browser = await chromium.launch({ headless: true });

  const specs = [
    { prefix: "lucidfield-thumb", width: 1920, height: 1080 },
  ];

  for (const spec of specs) {
    const ctx = await browser.newContext({
      viewport: { width: spec.width, height: spec.height },
      deviceScaleFactor: 1,
    });
    for (const mode of ["light", "dark"]) {
      const page = await ctx.newPage();
      const html = buildHtml(mode);

      await page.setContent(html, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(300);

      const pngPath = path.join(OUT_DIR, `${spec.prefix}-${mode}.png`);
      await page.screenshot({ path: pngPath, type: "png" });
      console.log(`Generated ${path.basename(pngPath)}`);
      await page.close();
    }
    await ctx.close();
  }

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
