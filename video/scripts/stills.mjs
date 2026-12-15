// Render QA stills from one bundle + stitch a contact sheet with ffmpeg:
// node scripts/stills.mjs <Composition> <outDir> name:frame ...
import { bundle } from "@remotion/bundler";
import { renderStill, selectComposition } from "@remotion/renderer";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const [comp, outDir, ...shots] = process.argv.slice(2);
fs.mkdirSync(outDir, { recursive: true });
const serveUrl = await bundle({ entryPoint: path.resolve("src/index.ts") });
const composition = await selectComposition({ serveUrl, id: comp, inputProps: { bgm: true, cc: true } });

const rendered = [];
for (let i = 0; i < shots.length; i++) {
  const [name, frame] = shots[i].split(":");
  const outPath = path.join(outDir, `${String(i + 1).padStart(2, "0")}-${name}-${frame}.jpg`);
  await renderStill({
    serveUrl,
    composition,
    frame: +frame,
    output: outPath,
    imageFormat: "jpeg",
    jpegQuality: 88,
    scale: 0.5,
    inputProps: { bgm: true, cc: true },
  });
  rendered.push(outPath);
  console.log("still", name, frame);
}

// Stitch 4-column contact sheets (max 12 tiles per sheet so Gemini Vision sees fine text sharply)
for (let s = 0; s < rendered.length; s += 12) {
  const batch = rendered.slice(s, s + 12);
  const sheetPath = path.join(outDir, `sheet-${Math.floor(s / 12) + 1}.jpg`);
  const cols = 4;
  const rows = Math.ceil(batch.length / cols);
  const inputs = batch.flatMap((p) => ["-i", p]);
  const filter = `${batch.map((_, i) => `[${i}:v]scale=480:-2[v${i}]`).join(";")};${batch.map((_, i) => `[v${i}]`).join("")}xstack=inputs=${batch.length}:fill=#0A0D13:layout=${batch.map((_, i) => `${(i % cols) * 480}_${Math.floor(i / cols) * 270}`).join("|")}`;
  execFileSync("ffmpeg", ["-y", "-v", "error", ...inputs, "-filter_complex", filter, "-frames:v", "1", "-q:v", "3", sheetPath], {
    stdio: "inherit",
  });
  console.log("sheet", sheetPath);
}
