import React from "react";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { AbsoluteFill } from "remotion";
import { Soundtrack } from "./audio";
import { Captions } from "./components/Captions";
import "./fonts";
import { SceneBrandReveal, SceneFailLlm, SceneHook } from "./scenes/ActOne";
import { SceneCalmIngest, SceneFiveKernels, SceneLivingMath, SceneVerifier } from "./scenes/ActTwo";
import { SceneA11yFirefox, SceneBreathing, SceneOutro, SceneProofShare } from "./scenes/ActThree";
import { C } from "./theme";
import { TIMELINE, TRANSITION, type SceneId, type SceneProps } from "./timeline";

const SCENES: Record<SceneId, React.FC<SceneProps>> = {
  hook: SceneHook,
  fail_llm: SceneFailLlm,
  brand_reveal: SceneBrandReveal,
  calm_ingest: SceneCalmIngest,
  verifier: SceneVerifier,
  living_math: SceneLivingMath,
  five_kernels: SceneFiveKernels,
  a11y_firefox: SceneA11yFirefox,
  breathing: SceneBreathing,
  proof_share: SceneProofShare,
  outro: SceneOutro,
};

export const Film: React.FC<{ bgm?: boolean; cc?: boolean }> = ({ bgm = true, cc = true }) => (
  <AbsoluteFill style={{ backgroundColor: C.obsidian }}>
    <TransitionSeries>
      {TIMELINE.flatMap((s, i) => {
        const Comp = SCENES[s.id];
        const seq = (
          <TransitionSeries.Sequence key={s.id} durationInFrames={s.duration} premountFor={24} name={s.id}>
            <Comp duration={s.duration} lead={s.lead} />
          </TransitionSeries.Sequence>
        );
        if (i === 0) return [seq];
        return [
          <TransitionSeries.Transition
            key={`tr-${s.id}`}
            presentation={fade()}
            timing={linearTiming({ durationInFrames: TRANSITION })}
          />,
          seq,
        ];
      })}
    </TransitionSeries>

    {/* Broadcast-grade frame-fitted Closed Captions (CC) */}
    <Captions enabled={cc} />

    {/* Word-synced Narration + SFX Hooks + 3-Movement Ducked Soundtrack */}
    <Soundtrack bgm={bgm} />
  </AbsoluteFill>
);
