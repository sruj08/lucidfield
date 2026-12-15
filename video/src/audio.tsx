import React from "react";
import { Audio } from "@remotion/media";
import { interpolate, Sequence, staticFile } from "remotion";
import { cue, scene, TIMELINE, TOTAL_FRAMES, type SceneId } from "./timeline";

// Bed level between lines, ducked level under narration, smooth 10-frame ramp.
// Keeps voice ~11 dB above music bed for broadcast / laptop-speaker clarity.
const BED = 0.32;
const DUCK = 0.085;
const RAMP = 10;
const OUTPUT_AUDIO_OFFSET_F = 2;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

type SfxItem = {
  scene: SceneId;
  f: number | [string, number?];
  src: string;
  volume: number;
  len?: number;
  note: string;
};

// Declarative SFX hook table — every hit lands on the exact spoken beat or UI interaction
const SFX: SfxItem[] = [
  // Act 1: Problem Hook & LLM Codegen Failure
  { scene: "hook", f: 2, src: "impact/sub-drop", volume: 0.34, len: 45, note: "0s hook sub-bass impact" },
  { scene: "hook", f: ["48"], src: "impact/bass-hit-short", volume: 0.24, len: 36, note: "48% -> 33% cliff lands" },
  { scene: "fail_llm", f: ["72"], src: "impact/bass-hit-short", volume: 0.26, len: 36, note: "72.2% LLM failure hit" },

  // Act 1 -> 2: LucidField Architectural Reveal
  { scene: "brand_reveal", f: 4, src: "transition/air-woosh-deep", volume: 0.26, len: 30, note: "brand monolith reveal sweep" },
  { scene: "brand_reveal", f: ["LucidField"], src: "light/verify-chime", volume: 0.22, len: 60, note: "cobalt core lock resonance" },

  // Act 2: Calm Mode, Anakin URL Paste & Post-Hoc Verifier
  { scene: "calm_ingest", f: ["calm"], src: "ui/click-crisp", volume: 0.28, len: 18, note: "click Rough calm mode" },
  { scene: "calm_ingest", f: ["Paste"], src: "ui/switch-light", volume: 0.22, len: 36, note: "focus MIT OCW prompt pill" },
  { scene: "calm_ingest", f: ["Anakin"], src: "ui/click-crisp", volume: 0.26, len: 18, note: "Anakin extract trigger" },
  { scene: "verifier", f: ["verifier"], src: "ui/switch-light", volume: 0.2, len: 36, note: "AST invariant verifier starts" },
  { scene: "verifier", f: ["calibrated"], src: "light/verify-chime", volume: 0.26, len: 60, note: "Tier 1 VERIFIED EXACT chime" },

  // Act 3: Living Equations & 5-Kernel Montage
  { scene: "living_math", f: ["Hover"], src: "ui/click-crisp", volume: 0.24, len: 18, note: "KaTeX symbol hover" },
  { scene: "living_math", f: ["drag"], src: "transition/swoosh-slow", volume: 0.16, len: 40, note: "1:1 3D vector drag" },
  { scene: "five_kernels", f: ["Maxwell"], src: "ui/click-crisp", volume: 0.22, len: 16, note: "kernel 02 cut" },
  { scene: "five_kernels", f: ["linear"], src: "ui/click-crisp", volume: 0.22, len: 16, note: "kernel 03 cut" },
  { scene: "five_kernels", f: ["Fourier"], src: "ui/click-crisp", volume: 0.22, len: 16, note: "kernel 04 cut" },
  { scene: "five_kernels", f: ["chiral"], src: "ui/click-crisp", volume: 0.22, len: 16, note: "kernel 05 cut" },

  // Act 4: Firefox Accessibility + Stereo Harmonic Sonification + 90s Breathing
  { scene: "a11y_firefox", f: ["keyboard"], src: "ui/click-crisp", volume: 0.22, len: 16, note: "keyboard 3D probe tap" },
  { scene: "a11y_firefox", f: ["stereo"], src: "light/sonify-chord", volume: 0.22, len: 84, note: "Just-intonation 1:5/4:3/2 sonification chord" },
  { scene: "breathing", f: 6, src: "transition/air-woosh-deep", volume: 0.18, len: 36, note: "calm breath inhale transition" },

  // Act 5: Momen Share, Proof & Sovereign Finale
  { scene: "proof_share", f: ["149"], src: "ui/switch-light", volume: 0.22, len: 32, note: "149/149 test pass tick" },
  { scene: "outro", f: ["Stop"], src: "impact/sub-drop", volume: 0.30, len: 48, note: "sovereign finale drop" },
  { scene: "outro", f: ["Step"], src: "light/verify-chime", volume: 0.24, len: 64, note: "final LucidField lock" },
];

const TRANSITION_SWOOSH = ["transition/swoosh-slow", "transition/transition-soft"];

const duck = (f: number) => {
  let open = 1;
  for (const s of TIMELINE) {
    if (s.turns.length) {
      open = Math.min(
        open,
        interpolate(f, [s.voStart - RAMP, s.voStart, s.voEnd, s.voEnd + RAMP], [1, 0, 0, 1], clamp),
      );
    }
  }
  return DUCK + (BED - DUCK) * open;
};

const at = (frame: number) => Math.max(0, Math.round(frame - OUTPUT_AUDIO_OFFSET_F));
const sfxFrame = (s: SfxItem) => {
  const sc = scene(s.scene);
  return typeof s.f === "number"
    ? sc.start + s.f
    : sc.voStart + cue(sc.vo, s.f[0], s.f[1] ?? 0);
};

export const Soundtrack: React.FC<{ bgm: boolean }> = ({ bgm }) => {
  const brandStart = scene("brand_reveal").start;
  const breathStart = scene("breathing").start;

  // Three-movement cinematic launch score with smooth crossfades
  const beds = [
    { src: "music/bed-tension.mp3", from: 0, to: brandStart + 28, gain: 0.92, fadeIn: 18, fadeOut: 34 },
    { src: "music/bed-drive.mp3", from: Math.max(0, brandStart - 16), to: breathStart + 36, gain: 0.82, fadeIn: 28, fadeOut: 42 },
    { src: "music/bed-resolve.mp3", from: Math.max(0, breathStart - 14), to: TOTAL_FRAMES, gain: 0.96, fadeIn: 34, fadeOut: 52 },
  ];

  return (
    <>
      {/* Whisper-verified Gemini TTS narration */}
      {TIMELINE.flatMap((s) =>
        s.turns.map((t) => (
          <Sequence
            key={`vo-${t.vo}`}
            from={s.start + t.from}
            durationInFrames={t.to - t.from + 15}
            layout="none"
            name={`VO ${t.vo}`}
          >
            <Audio src={staticFile(`vo/${t.vo}.wav`)} volume={1.0} />
          </Sequence>
        )),
      )}

      {/* Word-synced tactile SFX hooks */}
      {SFX.map((s, i) => (
        <Sequence
          key={`sfx-${i}`}
          from={at(sfxFrame(s))}
          durationInFrames={s.len ?? 45}
          layout="none"
          name={s.note}
        >
          <Audio src={staticFile(`sfx/${s.src}.mp3`)} volume={s.volume} />
        </Sequence>
      ))}

      {/* Subtle alternating cut swooshes between scenes */}
      {TIMELINE.slice(1).map((s, i) => (
        <Sequence
          key={`cut-${s.id}`}
          from={at(s.start - 7)}
          durationInFrames={32}
          layout="none"
          name={`cut into ${s.id}`}
        >
          <Audio src={staticFile(`sfx/${TRANSITION_SWOOSH[i % 2]}.mp3`)} volume={0.095} />
        </Sequence>
      ))}

      {/* Three-movement ducked music score */}
      {bgm &&
        beds.map((b) => {
          const dur = Math.max(30, b.to - b.from);
          return (
            <Sequence key={b.src} from={b.from} durationInFrames={dur} layout="none" name={b.src}>
              <Audio
                src={staticFile(b.src)}
                loop
                volume={(f) =>
                  b.gain *
                  duck(b.from + f) *
                  interpolate(f, [0, b.fadeIn, Math.max(b.fadeIn + 1, dur - b.fadeOut), dur], [0, 1, 1, 0], clamp)
                }
              />
            </Sequence>
          );
        })}
    </>
  );
};
