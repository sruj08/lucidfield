import fs from "node:fs";
import path from "node:path";

/**
 * Vibe Coding Production Hygiene & Client Bundle Secret Scanner.
 * Scans all compiled client-facing assets in `.next/static` for leaked API keys,
 * private env vars, or unsafe patterns, and validates public web assets.
 */

const WEB_ROOT = process.cwd();
const STATIC_DIR = path.join(WEB_ROOT, ".next", "static");
const PUBLIC_DIR = path.join(WEB_ROOT, "public");

const FORBIDDEN_BUNDLE_PATTERNS = [
  { name: "Server env ADAPTION_API_KEY", re: /ADAPTION_API_KEY/ },
  { name: "Server env ANAKIN_API_KEY", re: /ANAKIN_API_KEY/ },
  { name: "Server env GEMINI_API_KEY", re: /GEMINI_API_KEY/ },
  { name: "OpenAI/Secret sk- token", re: /\bsk-[A-Za-z0-9]{20,}\b/ },
  { name: "Google AIza API key", re: /\bAIza[0-9A-Za-z_-]{35}\b/ },
  { name: "PEM private key block", re: /-----BEGIN (?:RSA |EC )?PRIVATE KEY-----/ },
  { name: "Supabase/Service role JWT", re: /service_role/ },
];

const REQUIRED_PUBLIC_ASSETS = [
  "icon.svg",
  "favicon.ico",
  "favicon-16x16.png",
  "favicon-32x32.png",
  "favicon-96x96.png",
  "apple-touch-icon.png",
  "android-chrome-192x192.png",
  "android-chrome-512x512.png",
  "og-image.png",
  "twitter-image.png",
  "site.webmanifest",
  "llms.txt",
  "llms-full.txt",
];

function walkFiles(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else if (/\.(js|css|json|html)$/i.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

let failures = 0;

if (!fs.existsSync(STATIC_DIR)) {
  console.error("ERROR: .next/static not found. Run `pnpm build` first.");
  process.exit(1);
}

const clientFiles = walkFiles(STATIC_DIR);
for (const file of clientFiles) {
  const content = fs.readFileSync(file, "utf8");
  for (const rule of FORBIDDEN_BUNDLE_PATTERNS) {
    if (rule.re.test(content)) {
      console.error(`FAIL [Secret Leak]: ${rule.name} matched in ${path.relative(WEB_ROOT, file)}`);
      failures++;
    }
  }
}

for (const asset of REQUIRED_PUBLIC_ASSETS) {
  const p = path.join(PUBLIC_DIR, asset);
  if (!fs.existsSync(p)) {
    console.error(`FAIL [Missing Asset]: public/${asset}`);
    failures++;
    continue;
  }
  const sizeKb = fs.statSync(p).size / 1024;
  if (sizeKb === 0 || sizeKb > 1500) {
    console.error(`FAIL [Asset Budget]: public/${asset} size ${sizeKb.toFixed(1)} KB out of bounds`);
    failures++;
  }
}

if (failures > 0) {
  console.error(`Production hygiene scan FAILED with ${failures} issue(s).`);
  process.exit(1);
}

console.log(
  `PASS: Scanned ${clientFiles.length} built client bundle files (0 leaked secrets) and verified ${REQUIRED_PUBLIC_ASSETS.length} public web assets.`
);
