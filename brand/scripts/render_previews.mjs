import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(
  path.resolve(process.cwd(), "apps/web/package.json")
);
const { chromium } = require("@playwright/test");

const ROOT = process.cwd();
const SVG_DIR = path.join(ROOT, "brand", "svg");
const OUT_DIR = path.join(ROOT, "brand", "previews");

fs.mkdirSync(OUT_DIR, { recursive: true });

const FONTS_HEAD = `
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&family=Plus+Jakarta+Sans:wght@400;500;600&family=Space+Grotesk:wght@400;500;600&display=swap"
    rel="stylesheet"
  />
`;

async function renderSvg(page, filename) {
  const full = path.join(SVG_DIR, filename);
  const svg = fs.readFileSync(full, "utf8");
  const wMatch = svg.match(/width="(\d+)"/);
  const hMatch = svg.match(/height="(\d+)"/);
  const width = wMatch ? Number(wMatch[1]) : 512;
  const height = hMatch ? Number(hMatch[1]) : 512;
  const isTransparent = filename.includes("transparent") || filename.includes("mono");

  await page.setViewportSize({ width, height });
  await page.setContent(
    `<!doctype html><html><head>${FONTS_HEAD}<style>html,body{margin:0;padding:0;background:transparent;overflow:hidden;}</style></head><body>${svg}</body></html>`,
    { waitUntil: "networkidle" }
  );
  await page.evaluate(() => document.fonts.ready);

  // Measure lockup bounding boxes for mathematical alignment verification
  const metrics = await page.evaluate(() => {
    const svgEl = document.querySelector("svg");
    const texts = Array.from(document.querySelectorAll("svg text")).map((t) => {
      const b = t.getBBox();
      return {
        text: t.textContent?.trim(),
        x: Math.round(b.x * 10) / 10,
        y: Math.round(b.y * 10) / 10,
        width: Math.round(b.width * 10) / 10,
        height: Math.round(b.height * 10) / 10,
        right: Math.round((b.x + b.width) * 10) / 10,
        midY: Math.round((b.y + b.height / 2) * 10) / 10,
      };
    });
    const vb = svgEl?.getAttribute("viewBox") || "";
    return { vb, texts };
  });

  const outPath = path.join(OUT_DIR, filename.replace(/\.svg$/i, ".png"));
  await page.screenshot({
    path: outPath,
    omitBackground: isTransparent,
  });

  return { filename, width, height, outPath, metrics };
}

async function renderScaleSheet(page) {
  const obsidian = fs.readFileSync(path.join(SVG_DIR, "lucidfield-mark-obsidian.svg"), "utf8");
  const favicon = fs.readFileSync(path.join(SVG_DIR, "lucidfield-favicon-optical.svg"), "utf8");
  const alabaster = fs.readFileSync(path.join(SVG_DIR, "lucidfield-mark-alabaster.svg"), "utf8");
  const monoDark = fs.readFileSync(path.join(SVG_DIR, "lucidfield-mark-mono-dark.svg"), "utf8");
  const monoLight = fs.readFileSync(path.join(SVG_DIR, "lucidfield-mark-mono-light.svg"), "utf8");
  const sizes = [16, 24, 32, 48, 64, 128, 220];

  const row = (svg, bg, label, textCol, smallOverride = null) => {
    const items = sizes
      .map(
        (s) => {
          const src = smallOverride && s <= 32 ? smallOverride : svg;
          const sized = src.replace(/width="\d+" height="\d+"/, `width="${s}" height="${s}"`);
          return `
      <div style="display:flex;flex-direction:column;align-items:center;gap:10px;">
        <div style="width:${s}px;height:${s}px;display:flex;align-items:center;justify-content:center;">
          ${sized}
        </div>
        <span style="font-family:'JetBrains Mono',monospace;font-size:11px;color:${textCol};opacity:0.7;">${s}px${smallOverride && s <= 32 ? " (opt)" : ""}</span>
      </div>`;
        }
      )
      .join("");
    return `
      <div style="background:${bg};padding:32px 40px;border-radius:18px;display:flex;flex-direction:column;gap:20px;border:1px solid rgba(128,128,128,0.16);">
        <div style="font-family:'JetBrains Mono',monospace;font-size:12px;letter-spacing:0.14em;color:${textCol};opacity:0.75;text-transform:uppercase;">${label}</div>
        <div style="display:flex;align-items:flex-end;justify-content:space-between;gap:24px;">${items}</div>
      </div>`;
  };

  await page.setViewportSize({ width: 1280, height: 1120 });
  await page.setContent(
    `<!doctype html><html><head>${FONTS_HEAD}</head><body style="margin:0;padding:36px;background:#12151C;display:flex;flex-direction:column;gap:24px;box-sizing:border-box;">
      ${row(obsidian, "#07090E", "01 · Obsidian Monolith Tile (with Optical Ink-Trap 16-32px Master)", "#E6EBF2", favicon)}
      ${row(alabaster, "#FAF9F9", "02 · Alabaster Studio Tile — 16px to 220px Scale Proof", "#1F1F1F")}
      ${row(monoLight, "#090C11", "03 · 1-Bit Monochrome Stamp (Light on Dark)", "#E6EBF2")}
      ${row(monoDark, "#FFFFFF", "04 · 1-Bit Monochrome Stamp (Dark on Paper)", "#1F1F1F")}
    </body></html>`,
    { waitUntil: "networkidle" }
  );
  await page.evaluate(() => document.fonts.ready);
  const out = path.join(OUT_DIR, "scale-stress-sheet.png");
  await page.screenshot({ path: out, fullPage: true });
  return out;
}

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 2 });

  const svgs = fs
    .readdirSync(SVG_DIR)
    .filter((f) => f.endsWith(".svg"))
    .sort();

  for (const file of svgs) {
    const res = await renderSvg(page, file);
    console.log(
      `RENDERED ${res.filename} (${res.width}x${res.height}) -> ${path.relative(ROOT, res.outPath)}`
    );
    if (res.metrics.texts.length > 0 && file.includes("lockup") || file.includes("sovereign")) {
      console.log("  BBOX:", JSON.stringify(res.metrics.texts));
    }
  }

  const sheet = await renderScaleSheet(page);
  console.log("RENDERED scale-stress-sheet ->", path.relative(ROOT, sheet));

  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
