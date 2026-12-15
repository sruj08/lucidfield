/**
 * Export frame-accurate, clause-complete SRT and WebVTT sidecar subtitle files
 * matching our exact Remotion TIMELINE + CAPTION_GROUPS.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = "G:\\LucidField\\video";
const FPS = 30;
const TRANSITION = 10;

const SCENES = [
  { id: "hook", vo: "hook", lead: 0.45, tail: 0.8 },
  { id: "fail_llm", vo: "fail_llm", lead: 0.35, tail: 0.75 },
  { id: "brand_reveal", vo: "brand_reveal", lead: 0.55, tail: 1.1 },
  { id: "calm_ingest", vo: "calm_ingest", lead: 0.4, tail: 0.9 },
  { id: "verifier", vo: "verifier", lead: 0.4, tail: 0.9 },
  { id: "living_math", vo: "living_math", lead: 0.35, tail: 0.9 },
  { id: "five_kernels", vo: "five_kernels", lead: 0.35, tail: 0.95 },
  { id: "a11y_firefox", vo: "a11y_firefox", lead: 0.4, tail: 0.95 },
  { id: "breathing", vo: "breathing", lead: 0.45, tail: 1.1 },
  { id: "proof_share", vo: "proof_share", lead: 0.4, tail: 0.95 },
  { id: "outro", vo: "outro", lead: 0.5, tail: 2.8 },
];

const GROUPS = {
  hook: [
    "It's 11:47 PM before a calculus midterm.",
    "Across 110,000 university records, one grade below C",
    "cuts STEM graduation odds from 48% down to 33%.",
  ],
  fail_llm: [
    "67% of students memorize flat symbols without intuition.",
    "Raw AI 3D codegen fails over 72% of the time.",
    "Broken geometry, runtime crashes, and hallucinated physics.",
  ],
  brand_reveal: [
    "Meet LucidField. Not another AI study chatbot.",
    "A neuro-symbolic studio that compiles any STEM concept",
    "into verified, touchable 3D in under 1.2 seconds.",
  ],
  calm_ingest: [
    "Built for Ryze Hacks 2026, LucidField starts calm: zero streaks, zero guilt.",
    "Paste any equation, slide, or live MIT OpenCourseWare link,",
    "and Anakin extracts the lecture math instantly.",
  ],
  verifier: [
    "Adaption Labs compiles a typed mathematical scene, never raw eval JavaScript.",
    "Our post-hoc verifier checks gradients, eigenvalues, and chirality",
    "to under one part in a million, with calibrated confidence.",
  ],
  living_math: [
    "Every symbol in the equation is bound live to 3D space.",
    "Hover a term to isolate it, or drag a vector directly at 60 FPS.",
    "Guided by a 55-word Socratic next step.",
  ],
  five_kernels: [
    "Five composable WebGL2 kernels cover the undergraduate STEM core.",
    "Scalar surfaces, Maxwell vector curl, linear eigen-morphs,",
    "Fourier wave harmonics, and chiral molecules.",
  ],
  a11y_firefox: [
    "Accessibility is native to the math, verified at 60 FPS on Firefox and Chrome.",
    "Navigate 3D by keyboard with synchronized ARIA narration,",
    "stereo harmonic sonification, and neuro-typography.",
  ],
  breathing: [
    "When late-night exam frustration spikes, a 90-second somatic breathing reset",
    "lowers cognitive load so working memory recovers.",
    "Backed by peer-reviewed retention gains.",
  ],
  proof_share: [
    "Share any lab in one click via Momen GraphQL or offline URL permalinks.",
    "Proven by 149 math and fuzz tests,",
    "30 cross-browser E2E checks, and zero eval.",
  ],
  outro: [
    "Built with Adaption Labs, Anakin, Momen, CodeCrafters, Mobbin, and Rise Research.",
    "Stop memorizing flat symbols in the dark.",
    "Step inside them, with LucidField.",
  ],
};

const vo = JSON.parse(fs.readFileSync(path.join(ROOT, "src", "voiceover.json"), "utf8"));
const fmtSrt = (sec) => {
  const ms = Math.round(sec * 1000);
  const h = Math.floor(ms / 3600000);
  const m = Math.floor((ms % 3600000) / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const r = ms % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(r).padStart(3, "0")}`;
};

let cursor = 0;
const cues = [];
for (const sc of SCENES) {
  const leadF = Math.round(sc.lead * FPS);
  const len = Math.ceil((vo[sc.vo] ?? 8) * FPS);
  const dur = leadF + len + Math.ceil(sc.tail * FPS) + TRANSITION;
  const clipStart = cursor + leadF;
  cursor += dur - TRANSITION;

  const groups = GROUPS[sc.vo];
  const totalChars = groups.reduce((a, b) => a + b.length, 0) || 1;
  let acc = 0;
  for (const g of groups) {
    const t0 = (clipStart + (acc / totalChars) * len) / FPS;
    acc += g.length;
    const t1 = (clipStart + (acc / totalChars) * len + 4) / FPS;
    cues.push({ t0, t1, text: g });
  }
}

fs.mkdirSync(path.join(ROOT, "out"), { recursive: true });
const srt = cues.map((c, i) => `${i + 1}\n${fmtSrt(c.t0)} --> ${fmtSrt(c.t1)}\n${c.text}\n`).join("\n");
const vtt = "WEBVTT\n\n" + cues.map((c) => `${fmtSrt(c.t0).replace(",", ".")} --> ${fmtSrt(c.t1).replace(",", ".")}\n${c.text}\n`).join("\n");

fs.writeFileSync(path.join(ROOT, "out", "lucidfield-launch.srt"), srt, "utf8");
fs.writeFileSync(path.join(ROOT, "out", "lucidfield-launch.vtt"), vtt, "utf8");
console.log(`Wrote ${cues.length} clause-complete caption cues -> out/lucidfield-launch.{srt,vtt} (total film ${(cursor / FPS).toFixed(1)}s)`);
