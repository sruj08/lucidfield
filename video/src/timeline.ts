import { FPS } from "./theme";
import lines from "./vo-lines.json";
import voiceover from "./voiceover.json";
import words from "./words.json";

export type VoId = keyof typeof voiceover;

/**
 * The single source of truth driving picture, VO, music ducking, SFX, captions, and QA stills.
 * Change a script line -> re-run voice.py -> every scene duration re-times automatically.
 */
const SCENES: { id: string; vo: VoId; lead?: number; tail: number }[] = [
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

export type SceneId = (typeof SCENES)[number]["id"];

export const VO_LEAD = 12;
export const TRANSITION = 10;

export const TIMELINE = (() => {
  let cursor = 0;
  return SCENES.map(({ id, vo, lead, tail }) => {
    const leadF = lead ? Math.round(lead * FPS) : VO_LEAD;
    const start = cursor;
    const voSec = (voiceover as Record<string, number>)[vo] ?? 8.0;
    const len = Math.ceil(voSec * FPS);
    const turns = [{ vo, from: leadF, to: leadF + len }];
    const duration = leadF + len + Math.ceil(tail * FPS) + TRANSITION;
    cursor += duration - TRANSITION;
    return {
      id,
      vo,
      turns,
      duration,
      start,
      lead: leadF,
      voStart: start + leadF,
      voEnd: start + leadF + len,
    };
  });
})();

export const TOTAL_FRAMES =
  TIMELINE.reduce((s, x) => s + x.duration, 0) - TRANSITION * (TIMELINE.length - 1);

export const scene = (id: SceneId) => TIMELINE.find((s) => s.id === id)!;

const SPOKEN = Object.fromEntries(lines.map((l) => [l.id, l.spoken])) as Record<string, string>;
const EXPECT = Object.fromEntries(lines.map((l) => [l.id, (l as { expect?: string }).expect ?? l.spoken])) as Record<string, string>;
const WORDS = words as unknown as Record<string, [string, number][]>;

// Number word aliases so cue("hook", "110") matches Whisper whether transcribed as "110" or "hundred"
const ALIASES: Record<string, string[]> = {
  "110": ["110", "hundred"],
  "48": ["48", "forty"],
  "72": ["72", "seventy"],
  "1.2": ["1.2", "one"],
  "149": ["149", "hundred"],
  "ninety": ["90", "ninety"],
};

/**
 * Frames from the start of a VO clip to where `fragment` is spoken (n-th occurrence).
 * Uses Whisper word timestamps (src/words.json) first, falling back smoothly to character position.
 */
export const cue = (vo: VoId, fragment: string, n = 0): number => {
  const candidates = ALIASES[fragment.toLowerCase()] ?? [fragment];
  const list = WORDS[vo];
  if (list?.length) {
    for (const cand of candidates) {
      const target = cand.toLowerCase();
      const hits = list.filter(([w]) =>
        w.toLowerCase().replace(/^[-–"'.,]+/, "").startsWith(target),
      );
      if (hits[n]) return Math.round(hits[n][1] * FPS);
    }
  }
  const text = EXPECT[vo] ?? SPOKEN[vo] ?? "";
  for (const cand of candidates) {
    let i = -1;
    for (let k = 0; k <= n; k++) i = text.toLowerCase().indexOf(cand.toLowerCase(), i + 1);
    if (i >= 0) {
      const voSec = (voiceover as Record<string, number>)[vo] ?? 8.0;
      return Math.round((i / Math.max(1, text.length)) * voSec * FPS);
    }
  }
  const voSec = (voiceover as Record<string, number>)[vo] ?? 8.0;
  return Math.round(voSec * 0.45 * FPS);
};

export type SceneProps = { duration: number; lead: number };
