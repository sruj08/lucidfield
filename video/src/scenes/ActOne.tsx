import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, EASE_OUT, rise, SPRING_CRISP, useProgress, useSpringAt } from "../anim";
import { BrandMarkAnimated } from "../components/BrandMarkAnimated";
import { CanvasBg } from "../components/CanvasBg";
import { C, SAFE, TYPE } from "../theme";
import { cue, type SceneProps } from "../timeline";

/**
 * Scene 1: 0s Hook — 11:47 PM Midterm & The 110,000-Student STEM Weed-Out Cliff
 */
export const SceneHook: React.FC<SceneProps> = ({ lead }) => {
  const f = useCurrentFrame();
  const cRecords = lead + cue("hook", "110");
  const cDrop = lead + cue("hook", "48");

  const pClock = useSpringAt(0, SPRING_CRISP);
  const pHeadline = useSpringAt(6, SPRING_CRISP);
  const pStat = useSpringAt(cRecords, SPRING_CRISP);
  const pBars = useProgress(cDrop - 4, 24, EASE_OUT);

  const countVal = Math.round(interpolate(pStat, [0, 1], [0, 110000], CLAMP));
  const bar48 = interpolate(pBars, [0, 1], [0, 1], CLAMP);
  const bar33 = interpolate(pBars, [0.22, 1], [0, 1], CLAMP);

  return (
    <AbsoluteFill>
      <CanvasBg world="obsidian" rings />
      <AbsoluteFill
        style={{
          padding: `${SAFE.top}px ${SAFE.x}px ${SAFE.bottom}px`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
        }}
      >
        {/* Top bar: subtle 11:47 PM stamp + Ryze Hacks tag */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", ...rise(pClock, 14, 3) }}>
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 12,
              padding: "10px 18px",
              borderRadius: 999,
              backgroundColor: "rgba(237,241,247,0.06)",
              border: `1px solid ${C.obsidianLineStrong}`,
            }}
          >
            <span style={{ width: 9, height: 9, borderRadius: 99, backgroundColor: C.amber }} />
            <span style={{ fontFamily: TYPE.mono, fontSize: 18, fontWeight: 600, color: C.titanium, fontVariantNumeric: "tabular-nums" }}>
              11:47 PM
            </span>
            <span style={{ fontFamily: TYPE.sans, fontSize: 16, color: C.titaniumMuted }}>
              Calculus III Midterm Tomorrow
            </span>
          </div>
          <span style={{ fontFamily: TYPE.mono, fontSize: 15, color: C.titaniumSubtle }}>
            Hatfield et al. · PNAS Nexus 2022
          </span>
        </div>

        {/* Center split: Kinetic headline left + Architectural Data Cliff right */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 72 }}>
          <div style={{ flex: "1 1 54%", ...rise(pHeadline, 28, 6) }}>
            <div
              style={{
                fontFamily: TYPE.mono,
                fontSize: 17,
                color: C.cobaltPill,
                marginBottom: 18,
                fontWeight: 500,
              }}
            >
              The Conceptual Snag Crisis
            </div>
            <h1
              style={{
                fontFamily: TYPE.display,
                fontSize: 82,
                fontWeight: 600,
                lineHeight: 1.04,
                letterSpacing: "-0.03em",
                color: C.titanium,
                margin: 0,
              }}
            >
              One grade below C
              <br />
              <span style={{ color: C.cobaltPill }}>breaks the STEM pipeline.</span>
            </h1>
            <div
              style={{
                marginTop: 28,
                display: "inline-flex",
                alignItems: "baseline",
                gap: 14,
                ...rise(pStat, 18, 4),
              }}
            >
              <span
                style={{
                  fontFamily: TYPE.mono,
                  fontSize: 44,
                  fontWeight: 600,
                  color: C.titanium,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                {countVal.toLocaleString("en-US")}
              </span>
              <span style={{ fontFamily: TYPE.sans, fontSize: 22, color: C.titaniumMuted }}>
                university student records audited
              </span>
            </div>
          </div>

          {/* Right: Clean Architectural Bar Comparison (48% -> 33%) */}
          <div
            style={{
              flex: "0 0 42%",
              backgroundColor: C.obsidianRaised,
              border: `1px solid ${C.obsidianLineStrong}`,
              borderRadius: 24,
              padding: "36px 38px",
              boxShadow: "0 28px 72px rgba(0,0,0,0.45)",
              ...rise(pStat, 24, 4),
            }}
          >
            <div style={{ fontFamily: TYPE.sans, fontSize: 19, fontWeight: 500, color: C.titaniumMuted, marginBottom: 28 }}>
              STEM Degree Graduation Odds
            </div>

            {/* Baseline 48% */}
            <div style={{ marginBottom: 26 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontFamily: TYPE.sans, fontSize: 18, color: C.titanium }}>Passing intro weed-out</span>
                <span style={{ fontFamily: TYPE.mono, fontSize: 22, fontWeight: 600, color: C.titanium, fontVariantNumeric: "tabular-nums" }}>
                  48%
                </span>
              </div>
              <div style={{ height: 18, borderRadius: 9, backgroundColor: "rgba(237,241,247,0.08)", overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${(bar48 * 76).toFixed(1)}%`,
                    borderRadius: 9,
                    backgroundColor: C.titanium,
                  }}
                />
              </div>
            </div>

            {/* Post-snag 33% */}
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 10 }}>
                <span style={{ fontFamily: TYPE.sans, fontSize: 18, color: C.titanium }}>One intro grade below C</span>
                <span style={{ fontFamily: TYPE.mono, fontSize: 22, fontWeight: 600, color: C.crimson, fontVariantNumeric: "tabular-nums" }}>
                  33%
                </span>
              </div>
              <div style={{ height: 18, borderRadius: 9, backgroundColor: "rgba(237,241,247,0.08)", overflow: "hidden" }}>
                <div
                  style={{
                    height: "100%",
                    width: `${(bar33 * 52).toFixed(1)}%`,
                    borderRadius: 9,
                    backgroundColor: C.crimson,
                  }}
                />
              </div>
            </div>

            <div
              style={{
                marginTop: 28,
                paddingTop: 20,
                borderTop: `1px solid ${C.obsidianLine}`,
                display: "flex",
                justifyContent: "space-between",
                fontFamily: TYPE.mono,
                fontSize: 15,
                color: C.titaniumMuted,
              }}
            >
              <span>URM women impact</span>
              <span style={{ color: C.amber, fontWeight: 600 }}>35% → 21%</span>
            </div>
          </div>
        </div>

        {/* Bottom quiet spacer to keep above caption safe area */}
        <div style={{ height: 8 }} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Scene 2: Flat Symbols & Raw AI 3D Codegen Failure (72.2%–80.1% WorldCoder-Bench)
 */
export const SceneFailLlm: React.FC<SceneProps> = ({ duration, lead }) => {
  const f = useCurrentFrame();
  const cAi = lead + cue("fail_llm", "72");
  const cCrash = lead + cue("fail_llm", "broken");

  const pLeft = useSpringAt(4, SPRING_CRISP);
  const pRight = useSpringAt(cAi - 4, SPRING_CRISP);
  const wipe = useProgress(duration - 16, 14, EASE_OUT);

  const errors = [
    { label: "NaN BufferGeometry", detail: "Singularity crash on 1 / (x² + y²)" },
    { label: "eval() Runtime Fault", detail: "Unsafe unverified JS code generation" },
    { label: "Hallucinated Physics", detail: "Fake curl arrows & mismatched eigenvectors" },
  ];

  return (
    <AbsoluteFill>
      <CanvasBg world="obsidian" rings={false} />
      <AbsoluteFill
        style={{
          padding: `${SAFE.top + 16}px ${SAFE.x}px ${SAFE.bottom}px`,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 44,
        }}
      >
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1.15fr", gap: 40, alignItems: "stretch" }}>
          {/* Left Card: 67% Flat Memorization */}
          <div
            style={{
              backgroundColor: C.obsidianRaised,
              border: `1px solid ${C.obsidianLineStrong}`,
              borderRadius: 24,
              padding: "42px 44px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              ...rise(pLeft, 24, 5),
            }}
          >
            <div>
              <span style={{ fontFamily: TYPE.mono, fontSize: 15, color: C.titaniumMuted }}>
                Seymour & Hunter · 2020
              </span>
              <div
                style={{
                  fontFamily: TYPE.display,
                  fontSize: 112,
                  fontWeight: 600,
                  letterSpacing: "-0.04em",
                  color: C.titanium,
                  lineHeight: 1.0,
                  marginTop: 18,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                67%
              </div>
              <p
                style={{
                  fontFamily: TYPE.sans,
                  fontSize: 28,
                  fontWeight: 500,
                  lineHeight: 1.32,
                  color: C.titaniumMuted,
                  marginTop: 18,
                  marginBottom: 0,
                }}
              >
                memorize flat equations without spatial intuition
              </p>
            </div>
            <div
              style={{
                marginTop: 32,
                padding: "16px 22px",
                borderRadius: 14,
                backgroundColor: "rgba(237,241,247,0.07)",
                border: `1px solid ${C.obsidianLineStrong}`,
                fontFamily: TYPE.mono,
                fontSize: 20,
                fontWeight: 500,
                color: "#CBD5E1",
              }}
            >
              ∇ × E = −∂B/∂t &nbsp;·&nbsp; det(A − λI) = 0
            </div>
          </div>

          {/* Right Card: 72.2%–80.1% Raw LLM Three.js Codegen Failure */}
          <div
            style={{
              backgroundColor: C.obsidianRaised,
              border: `1px solid rgba(225, 29, 72, 0.34)`,
              borderRadius: 24,
              padding: "42px 44px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
              ...rise(pRight, 24, 5),
            }}
          >
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <span style={{ fontFamily: TYPE.mono, fontSize: 16, color: "#FDA4AF", fontWeight: 600 }}>
                  WorldCoder-Bench · arXiv:2606.01869
                </span>
                <span
                  style={{
                    fontFamily: TYPE.mono,
                    fontSize: 14,
                    padding: "5px 14px",
                    borderRadius: 999,
                    backgroundColor: "rgba(225, 29, 72, 0.22)",
                    color: "#FFE4E6",
                    fontWeight: 600,
                  }}
                >
                  Raw LLM 3D Codegen
                </span>
              </div>
              <div
                style={{
                  fontFamily: TYPE.display,
                  fontSize: 96,
                  fontWeight: 600,
                  letterSpacing: "-0.04em",
                  color: "#FFE4E6",
                  lineHeight: 1.02,
                  marginTop: 18,
                  fontVariantNumeric: "tabular-nums",
                }}
              >
                72.2% fail
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: 12, marginTop: 24 }}>
              {errors.map((err, i) => {
                const pe = useSpringAt(cCrash + i * 7, SPRING_CRISP);
                return (
                  <div
                    key={err.label}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "16px 20px",
                      borderRadius: 12,
                      backgroundColor: "#1A2130",
                      border: "1px solid rgba(255, 255, 255, 0.14)",
                      borderLeft: "4px solid #FB7185",
                      ...rise(pe, 12, 2),
                    }}
                  >
                    <span style={{ fontFamily: TYPE.mono, fontSize: 17, fontWeight: 600, color: "#FFFFFF" }}>
                      {err.label}
                    </span>
                    <span style={{ fontFamily: TYPE.sans, fontSize: 17, fontWeight: 500, color: "#F1F5F9" }}>
                      {err.detail}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </AbsoluteFill>

      {/* Clean architectural alabaster wipe into Brand Reveal */}
      {wipe > 0 && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: C.alabaster,
            transform: `translate3d(${((1 - wipe) * 1920).toFixed(1)}px, 0, 0)`,
            zIndex: 40,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/**
 * Scene 3: Architectural Brand Reveal — "Meet LucidField"
 */
export const SceneBrandReveal: React.FC<SceneProps> = ({ lead }) => {
  const cNot = lead + cue("brand_reveal", "Not");
  const cCompiles = lead + cue("brand_reveal", "compiles");
  const cFast = lead + cue("brand_reveal", "1.2");

  const pWordmark = useSpringAt(lead + 6, SPRING_CRISP);
  const pSub = useSpringAt(cNot, SPRING_CRISP);
  const pPill1 = useSpringAt(cCompiles, SPRING_CRISP);
  const pPill2 = useSpringAt(cCompiles + 14, SPRING_CRISP);
  const pPill3 = useSpringAt(cFast, SPRING_CRISP);

  const pills = [
    { label: "< 1.2s Compile", accent: C.cobalt, p: pPill3 },
    { label: "Post-Hoc Math Verifier", accent: C.teal, p: pPill1 },
    { label: "Zero Login Wall", accent: C.graphite, p: pPill2 },
  ];

  return (
    <AbsoluteFill>
      <CanvasBg world="alabaster" />
      <AbsoluteFill
        style={{
          padding: `${SAFE.top}px ${SAFE.x}px ${SAFE.bottom}px`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          textAlign: "center",
        }}
      >
        <BrandMarkAnimated size={184} startFrame={4} dark={false} showTile />

        <div
          style={{
            marginTop: 34,
            fontFamily: TYPE.sans,
            fontSize: 96,
            lineHeight: 1.0,
            letterSpacing: "-0.03em",
            color: C.inkBlack,
            ...rise(pWordmark, 22, 5),
          }}
        >
          <span style={{ fontWeight: 700 }}>Lucid</span>
          <span style={{ fontWeight: 500, color: C.inkMuted }}>Field</span>
        </div>

        <div
          style={{
            marginTop: 18,
            maxWidth: 1080,
            fontFamily: TYPE.sans,
            fontSize: 32,
            fontWeight: 500,
            lineHeight: 1.35,
            color: C.graphite,
            ...rise(pSub, 18, 4),
          }}
        >
          Not another AI study chatbot — a{" "}
          <span style={{ color: C.cobalt, fontWeight: 600 }}>neuro-symbolic 3D studio</span> for verified STEM intuition
        </div>

        <div style={{ display: "flex", gap: 16, marginTop: 36 }}>
          {pills.map((pill) => (
            <div
              key={pill.label}
              style={{
                padding: "13px 26px",
                borderRadius: 999,
                backgroundColor: C.white,
                border: "1px solid rgba(15,23,42,0.09)",
                boxShadow: "0 10px 28px rgba(15,23,42,0.07)",
                display: "inline-flex",
                alignItems: "center",
                gap: 10,
                ...rise(pill.p, 16, 3),
              }}
            >
              <span style={{ width: 9, height: 9, borderRadius: 99, backgroundColor: pill.accent }} />
              <span style={{ fontFamily: TYPE.sans, fontSize: 19, fontWeight: 600, color: C.graphite }}>
                {pill.label}
              </span>
            </div>
          ))}
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
