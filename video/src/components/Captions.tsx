import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CLAMP } from "../anim";
import { C, FPS, TYPE } from "../theme";
import { TIMELINE } from "../timeline";
import wordsJson from "../words.json";

type WordStamp = [string, number];
const WORDS = wordsJson as unknown as Record<string, WordStamp[]>;

/**
 * Hand-balanced, clause-complete Closed Captions (CC).
 * Never breaks mid-phrase or leaves dangling conjunctions/numbers.
 */
export const CAPTION_GROUPS: Record<string, string[]> = {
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

type Chunk = { text: string; startF: number; endF: number };

function buildChunks(): Chunk[] {
  const chunks: Chunk[] = [];
  for (const sc of TIMELINE) {
    for (const turn of sc.turns) {
      const groups = CAPTION_GROUPS[turn.vo] ?? [];
      if (!groups.length) continue;
      const wList = WORDS[turn.vo];
      const clipStartF = sc.start + turn.from;
      const clipDurF = turn.to - turn.from;
      const totalChars = groups.reduce((s, g) => s + g.length, 0) || 1;

      let acc = 0;
      for (let i = 0; i < groups.length; i++) {
        const text = groups[i];
        const f0 =
          i === 0 && wList?.length
            ? clipStartF + Math.round(wList[0][1] * FPS)
            : clipStartF + Math.round((acc / totalChars) * clipDurF);
        acc += text.length;
        const f1 =
          i === groups.length - 1
            ? clipStartF + clipDurF + 6
            : clipStartF + Math.round((acc / totalChars) * clipDurF);
        chunks.push({ text, startF: f0, endF: Math.max(f0 + 15, f1) });
      }
    }
  }
  return chunks;
}

const CHUNKS = buildChunks();

/**
 * Broadcast-grade, frame-fitted Closed Captions (CC) positioned cleanly in the lower safe band.
 */
export const Captions: React.FC<{ enabled?: boolean }> = ({ enabled = true }) => {
  const f = useCurrentFrame();
  if (!enabled) return null;

  const active = CHUNKS.find((c) => f >= c.startF && f < c.endF);
  if (!active) return null;

  const opIn = interpolate(f, [active.startF, active.startF + 5], [0, 1], CLAMP);
  const opOut = interpolate(f, [active.endF - 5, active.endF], [1, 0], CLAMP);
  const opacity = Math.min(opIn, opOut);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 36,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
        zIndex: 100,
        opacity,
      }}
    >
      <div
        style={{
          maxWidth: 1260,
          padding: "11px 26px",
          borderRadius: 14,
          backgroundColor: "rgba(10, 13, 19, 0.88)",
          border: "1px solid rgba(237, 241, 247, 0.16)",
          boxShadow: "0 10px 28px rgba(0, 0, 0, 0.36)",
          textAlign: "center",
        }}
      >
        <span
          style={{
            fontFamily: TYPE.sans,
            fontSize: 24,
            fontWeight: 500,
            lineHeight: 1.32,
            color: C.titanium,
            letterSpacing: "0em",
          }}
        >
          {active.text}
        </span>
      </div>
    </div>
  );
};
