import fs from "node:fs";
import path from "node:path";
import { chromium } from "@playwright/test";

const PUBLIC_DIR = path.resolve(process.cwd(), "public");
const BRAND_SVG_DIR = path.resolve(process.cwd(), "../../brand/svg");
const ICON_SVG = fs.readFileSync(path.join(PUBLIC_DIR, "icon.svg"), "utf8");
const ICON_FLAGSHIP_SVG = fs.existsSync(path.join(BRAND_SVG_DIR, "lucidfield-mark-obsidian.svg"))
  ? fs.readFileSync(path.join(BRAND_SVG_DIR, "lucidfield-mark-obsidian.svg"), "utf8")
  : ICON_SVG;

/**
 * Packs 16x16 and 32x32 PNG buffers into a standards-compliant multi-resolution ICO file.
 */
function buildMultiSizeIco(entries) {
  const count = entries.length;
  const headerSize = 6 + count * 16;
  const header = Buffer.alloc(headerSize);
  header.writeUInt16LE(0, 0); // Reserved
  header.writeUInt16LE(1, 2); // Type 1 = ICO
  header.writeUInt16LE(count, 4);

  let dataOffset = headerSize;
  entries.forEach((entry, idx) => {
    const pos = 6 + idx * 16;
    header.writeUInt8(entry.size >= 256 ? 0 : entry.size, pos);
    header.writeUInt8(entry.size >= 256 ? 0 : entry.size, pos + 1);
    header.writeUInt8(0, pos + 2); // Palette
    header.writeUInt8(0, pos + 3); // Reserved
    header.writeUInt16LE(1, pos + 4); // Color planes
    header.writeUInt16LE(32, pos + 6); // 32 bpp
    header.writeUInt32LE(entry.png.length, pos + 8);
    header.writeUInt32LE(dataOffset, pos + 12);
    dataOffset += entry.png.length;
  });

  return Buffer.concat([header, ...entries.map((e) => e.png)]);
}

function buildSocialCardHtml(w, h) {
  return `<!doctype html>
  <html lang="en">
    <body style="margin:0;width:${w}px;height:${h}px;background:#faf9f9;font-family:'Segoe UI',system-ui,-apple-system,sans-serif;color:#1f1f1f;position:relative;overflow:hidden;display:flex;align-items:center;justify-content:center;">
      <!-- Soft radial sky-blue glow backdrop strictly matching DESIGN-gemini.md -->
      <div style="position:absolute;width:820px;height:460px;border-radius:9999px;background:radial-gradient(ellipse at center, #c2e2fd 0%, #eef5fc 55%, rgba(250,249,249,0) 100%);filter:blur(46px);left:180px;top:90px;"></div>

      <!-- Main Editorial Architectural Frame -->
      <div style="position:relative;z-index:2;width:1088px;height:${h - 88}px;background:#ffffff;border-radius:40px;padding:48px 54px;box-sizing:border-box;box-shadow:0 12px 36px -8px rgba(15,23,42,0.08),0 2px 6px rgba(15,23,42,0.04);display:grid;grid-template-columns:1.12fr 0.88fr;gap:42px;align-items:center;">
        <!-- Left Column: Brand + Value Proposition -->
        <div style="display:flex;flex-direction:column;justify-content:space-between;height:100%;">
          <div style="display:flex;align-items:center;gap:14px;">
            ${ICON_FLAGSHIP_SVG.replace(/width="\d+"/, 'width="48"').replace(/height="\d+"/, 'height="48"')}
            <span style="font-size:25px;letter-spacing:-0.02em;color:#0a0c10;"><strong style="font-weight:700;">Lucid</strong><span style="font-weight:500;color:#2a2f38;">Field</span></span>
            <span style="margin-left:8px;background:#e8f5ee;color:#0f766e;font-size:13.5px;font-weight:600;letter-spacing:0.02em;padding:6px 14px;border-radius:9999px;">VERIFIED EXACT · &lt; 1e-6</span>
          </div>

          <div style="display:flex;flex-direction:column;gap:16px;">
            <div style="font-size:48px;line-height:56px;font-weight:300;letter-spacing:-0.024em;color:#1f1f1f;">
              Step inside any<br/>STEM equation.<br/><span style="font-weight:500;color:#0b57d0;">Touch the 3D math.</span>
            </div>
            <div style="font-size:18.5px;line-height:28px;color:#444746;max-width:520px;">
              Neuro-symbolic 3D concept compiler, post-hoc invariant verifier, stereo sonification, and calm 60 FPS studio.
            </div>
          </div>

          <div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;">
            <span style="background:#9dd2ff;color:#000000;font-size:15.5px;font-weight:600;padding:10px 22px;border-radius:9999px;">lucidfield.duckdns.org</span>
            <span style="background:#f2f0f0;color:#1f1f1f;font-size:14.5px;font-weight:500;padding:10px 18px;border-radius:9999px;">5 STEM Kernels · Zero Login</span>
            <span style="background:#f2f0f0;color:#1f1f1f;font-size:14.5px;font-weight:500;padding:10px 18px;border-radius:9999px;">Firefox &amp; Chrome WebGL2</span>
          </div>
        </div>

        <!-- Right Column: Precision Isometric 3D Scientific Optical Instrument Render -->
        <div style="height:100%;background:linear-gradient(180deg,#f8fafc 0%,#f1f5f9 100%);border-radius:32px;position:relative;overflow:hidden;display:flex;flex-direction:column;justify-content:space-between;padding:24px;box-sizing:border-box;border:1px solid #e2e8f0;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="background:#ffffff;color:#1f1f1f;font-size:12.5px;font-weight:600;padding:6px 12px;border-radius:9999px;box-shadow:0 1px 3px rgba(0,0,0,0.06);">Eigen-Morph &amp; Saddle Optical Stage</span>
            <span style="color:#0f766e;font-size:12.5px;font-weight:600;">60 FPS WebGL2</span>
          </div>

          <svg viewBox="0 0 380 280" width="100%" height="260" fill="none">
            <defs>
              <radialGradient id="plinth" cx="50%" cy="62%" r="48%">
                <stop offset="0%" stop-color="#cbd5e1" stop-opacity="0.55"/>
                <stop offset="100%" stop-color="#f1f5f9" stop-opacity="0"/>
              </radialGradient>
              <linearGradient id="surf" x1="60" y1="50" x2="320" y2="210" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stop-color="#0b57d0" stop-opacity="0.88"/>
                <stop offset="52%" stop-color="#0f766e" stop-opacity="0.86"/>
                <stop offset="100%" stop-color="#d97706" stop-opacity="0.88"/>
              </linearGradient>
            </defs>

            <!-- Drafted Vernier Plinth & Shadow -->
            <ellipse cx="190" cy="214" rx="152" ry="44" fill="url(#plinth)"/>
            <ellipse cx="190" cy="214" rx="138" ry="38" stroke="#94a3b8" stroke-width="1.2" stroke-dasharray="4 4"/>
            <ellipse cx="190" cy="214" rx="92" ry="25" stroke="#cbd5e1" stroke-width="1"/>

            <!-- Calibrated Coordinate Axes -->
            <line x1="42" y1="214" x2="338" y2="214" stroke="#64748b" stroke-width="1.4"/>
            <line x1="190" y1="252" x2="190" y2="28" stroke="#64748b" stroke-width="1.4"/>

            <!-- Topographic Hyperbolic Saddle Surface Shell -->
            <path d="M58 176 C 108 82, 152 132, 190 132 C 228 132, 272 78, 322 168 C 276 202, 232 162, 190 162 C 148 162, 104 206, 58 176 Z" fill="url(#surf)" stroke="#ffffff" stroke-width="1.6"/>
            <!-- Topographic Isolines -->
            <path d="M84 166 C 128 106, 160 140, 190 140 C 220 140, 254 104, 298 160" stroke="#ffffff" stroke-opacity="0.55" stroke-width="1.3"/>
            <path d="M108 158 C 144 120, 168 148, 190 148 C 212 148, 238 118, 274 154" stroke="#0f172a" stroke-opacity="0.24" stroke-width="1.2"/>

            <!-- Laser Tangent Reticle Disc -->
            <ellipse cx="222" cy="126" rx="46" ry="18" fill="#ffffff" fill-opacity="0.38" stroke="#0b57d0" stroke-width="1.8"/>
            <ellipse cx="222" cy="126" rx="24" ry="9.5" stroke="#0b57d0" stroke-opacity="0.5" stroke-width="1"/>

            <!-- Vertical Plumb Drop Line to Plinth -->
            <line x1="222" y1="126" x2="222" y2="214" stroke="#0f766e" stroke-width="1.5" stroke-dasharray="4 3"/>
            <ellipse cx="222" cy="214" rx="10" ry="3.5" stroke="#0f766e" stroke-width="1.5"/>

            <!-- Machined Crimson Steepest-Ascent Vector -->
            <line x1="222" y1="126" x2="294" y2="82" stroke="#e11d48" stroke-width="4" stroke-linecap="round"/>
            <polygon points="305,75 287,78 295,91" fill="#e11d48"/>

            <!-- Machined Gimbal Probe Jewel -->
            <ellipse cx="222" cy="126" rx="15" ry="7" stroke="#334155" stroke-width="2.2"/>
            <circle cx="222" cy="126" r="8.5" fill="#0f766e" stroke="#ffffff" stroke-width="2"/>
          </svg>

          <div style="background:#ffffff;border-radius:18px;padding:12px 16px;display:flex;justify-content:space-between;align-items:center;box-shadow:0 2px 8px rgba(15,23,42,0.05);">
            <span style="font-family:Georgia,serif;font-size:15px;color:#1f1f1f;">A<b style="color:#0f766e;">v</b> = <b style="color:#0b57d0;">λ₁</b><b style="color:#0f766e;">v</b> &nbsp;·&nbsp; <b style="color:#e11d48;">∇f</b> = (2ax, −2y)</span>
            <span style="font-size:12px;font-weight:600;color:#0f766e;">Locked 99.9%</span>
          </div>
        </div>
      </div>
    </body>
  </html>`;
}

async function main() {
  const browser = await chromium.launch();
  const page = await browser.newPage({ deviceScaleFactor: 1 });

  const iconSizes = [
    ["favicon-16x16.png", 16],
    ["favicon-32x32.png", 32],
    ["favicon-96x96.png", 96],
    ["apple-touch-icon.png", 180],
    ["android-chrome-192x192.png", 192],
    ["android-chrome-512x512.png", 512],
  ];

  const pngBuffers = new Map();

  for (const [filename, size] of iconSizes) {
    const svgSrc = size <= 32 ? ICON_SVG : ICON_FLAGSHIP_SVG;
    const sized = svgSrc.includes("width=")
      ? svgSrc.replace(/width="\d+"/, `width="${size}"`).replace(/height="\d+"/, `height="${size}"`)
      : svgSrc.replace("<svg ", `<svg width="${size}" height="${size}" `);
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(
      `<!doctype html><html><body style="margin:0;width:${size}px;height:${size}px;display:flex;align-items:center;justify-content:center;background:transparent;">${sized}</body></html>`
    );
    const outPath = path.join(PUBLIC_DIR, filename);
    const buf = await page.screenshot({ path: outPath, omitBackground: true });
    pngBuffers.set(size, buf);
  }

  // Write multi-resolution favicon.ico (16x16 + 32x32)
  const icoBuf = buildMultiSizeIco([
    { size: 16, png: pngBuffers.get(16) },
    { size: 32, png: pngBuffers.get(32) },
  ]);
  fs.writeFileSync(path.join(PUBLIC_DIR, "favicon.ico"), icoBuf);

  // Export compressed CNC alabaster monolith plate to public/brand/ for Lab Explorer header
  const alabasterSrc = path.resolve(process.cwd(), "../../brand/assets/monolith-alabaster-sculpture.jpg");
  if (fs.existsSync(alabasterSrc)) {
    const publicBrandDir = path.join(PUBLIC_DIR, "brand");
    fs.mkdirSync(publicBrandDir, { recursive: true });
    const uri = `data:image/jpeg;base64,${fs.readFileSync(alabasterSrc).toString("base64")}`;
    await page.setViewportSize({ width: 720, height: 405 });
    await page.setContent(
      `<!doctype html><html><body style="margin:0;width:720px;height:405px;overflow:hidden;"><img src="${uri}" style="width:100%;height:100%;object-fit:cover;display:block;"/></body></html>`
    );
    await page.screenshot({
      path: path.join(publicBrandDir, "monolith-alabaster.jpg"),
      type: "jpeg",
      quality: 82,
    });
  }

  // Render OG (1200x630) & Twitter (1200x675) editorial cards
  for (const [filename, w, h] of [
    ["og-image.png", 1200, 630],
    ["twitter-image.png", 1200, 675],
  ]) {
    await page.setViewportSize({ width: w, height: h });
    await page.setContent(buildSocialCardHtml(w, h));
    await page.screenshot({ path: path.join(PUBLIC_DIR, filename) });
  }

  await browser.close();
  console.log("Generated icon.svg, multi-size favicon.ico, 6 PNG icons, og-image.png, and twitter-image.png.");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
