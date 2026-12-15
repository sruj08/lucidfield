import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, EASE_OUT, rise, SPRING_CRISP, stageEntry, useProgress, useSpringAt } from "../anim";
import { CanvasBg } from "../components/CanvasBg";
import { CursorOverlay } from "../components/CursorOverlay";
import { SponsorBadge } from "../components/SponsorLogos";
import { WindowStage } from "../components/WindowStage";
import { C, SAFE, TYPE } from "../theme";
import { cue, type SceneProps } from "../timeline";

/**
 * Scene 4: Calm Arrival + Live MIT OpenCourseWare URL Ingest (Anakin)
 * Real 2x captured studio-home.png -> morphs to studio-calm.png with bezier cursor choreography
 */
export const SceneCalmIngest: React.FC<SceneProps> = ({ lead }) => {
  const f = useCurrentFrame();
  const cCalm = lead + cue("calm_ingest", "calm");
  const cPaste = lead + cue("calm_ingest", "Paste");
  const cAnakin = lead + cue("calm_ingest", "Anakin");

  const pStage = useSpringAt(2, SPRING_CRISP);
  const pHeader = useSpringAt(6, SPRING_CRISP);
  const calmActive = f >= cCalm + 12;

  // Typed MIT OCW URL simulation overlay right over the floating prompt pill
  const urlStr = "https://ocw.mit.edu/courses/18-02sc-multivariable-calculus/";
  const typeP = useProgress(cPaste, 34, EASE_OUT);
  const typedLen = Math.round(typeP * urlStr.length);
  const showUrlBar = f >= cPaste - 6;

  return (
    <AbsoluteFill>
      <CanvasBg world="alabaster" />
      <AbsoluteFill
        style={{
          padding: `28px ${SAFE.x}px ${SAFE.bottom}px`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "flex-start",
          gap: 14,
        }}
      >
        {/* Top contextual strip */}
        <div
          style={{
            width: 1248,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            ...rise(pHeader, 14, 3),
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <SponsorBadge id="ryze" dark={false} compact />
            <span style={{ fontFamily: TYPE.sans, fontSize: 22, fontWeight: 600, color: C.graphite }}>
              Calm Arrival · Zero Streaks · Live Syllabus Ingest
            </span>
          </div>
          <SponsorBadge
            id="anakin"
            dark={false}
            compact
            showRole
            style={{
              opacity: interpolate(f, [cAnakin - 8, cAnakin + 6], [0.35, 1], CLAMP),
              transform: `scale(${interpolate(f, [cAnakin - 8, cAnakin + 8], [0.96, 1.03], CLAMP).toFixed(3)})`,
            }}
          />
        </div>

        {/* Real 2x captured LucidField Studio window with Zelios 3D tilt-in */}
        <div style={{ position: "relative", ...stageEntry(pStage, 9, -5, 30) }}>
          <WindowStage
            src={calmActive ? "live/studio-calm.png" : "live/studio-home.png"}
            kind="image"
            width={1248}
            url="lucidfield.vercel.app"
            badge={calmActive ? "Calm Mode Active" : "Studio Ready"}
            badgeColor={calmActive ? C.teal : C.cobalt}
            cam={[
              { f: 0, x: 0.5, y: 0.5, z: 1.0 },
              { f: cCalm, x: 0.28, y: 0.44, z: 1.07 },
              { f: cPaste, x: 0.54, y: 0.42, z: 1.07 },
              { f: cAnakin + 16, x: 0.5, y: 0.5, z: 1.02 },
            ]}
          />

          {/* Crisp floating MIT URL + Anakin extraction pill synced to Paste cue */}
          {showUrlBar && (
            <div
              style={{
                position: "absolute",
                left: "50%",
                bottom: 52,
                transform: "translateX(-50%)",
                width: 820,
                padding: "14px 22px",
                borderRadius: 999,
                backgroundColor: C.white,
                border: `2px solid ${C.cobaltPill}`,
                boxShadow: "0 20px 56px rgba(11, 87, 208, 0.18)",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                gap: 16,
                opacity: interpolate(f, [cPaste - 6, cPaste + 6], [0, 1], CLAMP),
              }}
            >
              <span style={{ fontFamily: TYPE.mono, fontSize: 18, color: C.graphite, whiteSpace: "nowrap", overflow: "hidden" }}>
                {urlStr.slice(0, typedLen)}
                <span style={{ color: C.cobalt, opacity: f % 16 < 8 ? 1 : 0 }}>|</span>
              </span>
              <span
                style={{
                  padding: "8px 18px",
                  borderRadius: 999,
                  backgroundColor: C.cobaltPill,
                  color: C.inkBlack,
                  fontFamily: TYPE.sans,
                  fontSize: 15,
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                {f >= cAnakin ? "Anakin Extracted" : "Compile 3D"}
              </span>
            </div>
          )}

          <CursorOverlay
            visibleFrom={12}
            visibleTo={cAnakin + 24}
            keys={[
              { f: 12, x: 760, y: 420 },
              { f: cCalm + 6, x: 145, y: 295, click: true },
              { f: cPaste, x: 780, y: 140, click: true },
              { f: cAnakin + 8, x: 1120, y: 718, click: true },
            ]}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Scene 5: Neuro-Symbolic Architecture & Post-Hoc Invariant Verifier (< 1e-6)
 * Inspired by Zelios Supahub node-and-path topology with animated signal packets
 */
export const SceneVerifier: React.FC<SceneProps> = ({ lead }) => {
  const f = useCurrentFrame();
  const cAdaption = lead + cue("verifier", "Adaption");
  const cVerifier = lead + cue("verifier", "verifier");
  const cMillion = lead + cue("verifier", "million");
  const cConf = lead + cue("verifier", "calibrated");

  const pHead = useSpringAt(0, SPRING_CRISP);
  const pN1 = useSpringAt(cAdaption - 8, SPRING_CRISP);
  const pN2 = useSpringAt(cAdaption + 6, SPRING_CRISP);
  const pN3 = useSpringAt(cVerifier, SPRING_CRISP);
  const pN4 = useSpringAt(cMillion, SPRING_CRISP);
  const pBadge = useSpringAt(cConf, SPRING_CRISP);

  const pulse1 = ((f - cAdaption) % 42) / 42;
  const pulse2 = ((f - cVerifier) % 42) / 42;
  const pulse3 = ((f - cMillion) % 42) / 42;

  const invariants = [
    { name: "Gradient Residual ∇f", val: "4.1 × 10⁻⁶", target: "< 1e-5", at: cVerifier + 6 },
    { name: "Eigenpair ||Av − λv||", val: "2.3 × 10⁻⁷", target: "< 1e-6", at: cVerifier + 18 },
    { name: "Parseval Wave Energy", val: "1.8 × 10⁻⁵", target: "< 1e-4", at: cMillion },
    { name: "Kabsch SO(3) Chirality", val: "0.000 Å RMSD", target: "Exact", at: cMillion + 12 },
  ];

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
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", ...rise(pHead, 18, 4) }}>
          <div>
            <div style={{ fontFamily: TYPE.mono, fontSize: 16, color: C.cobaltPill, marginBottom: 10 }}>
              Neuro-Symbolic Compilation Pipeline · Zero eval()
            </div>
            <h2
              style={{
                fontFamily: TYPE.display,
                fontSize: 64,
                fontWeight: 600,
                letterSpacing: "-0.03em",
                color: C.titanium,
                margin: 0,
              }}
            >
              Typed Mathematical IR. Post-Hoc Verified.
            </h2>
          </div>
          <SponsorBadge id="adaption" dark showRole />
        </div>

        {/* 4-Node Signal Flow Topology */}
        <div style={{ position: "relative", display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 28, alignItems: "stretch" }}>
          {/* Connecting SVG wires behind cards */}
          <svg
            width="1728"
            height="220"
            viewBox="0 0 1728 220"
            style={{ position: "absolute", inset: 0, pointerEvents: "none", zIndex: 0 }}
          >
            {[
              { x1: 410, x2: 452, p: pulse1, active: f >= cAdaption },
              { x1: 850, x2: 892, p: pulse2, active: f >= cVerifier },
              { x1: 1290, x2: 1332, p: pulse3, active: f >= cMillion },
            ].map((w, idx) => (
              <g key={idx}>
                <line x1={w.x1} y1="110" x2={w.x2} y2="110" stroke={w.active ? C.cobaltBright : C.obsidianLineStrong} strokeWidth="2.5" />
                {w.active && w.p >= 0 && (
                  <circle cx={w.x1 + (w.x2 - w.x1) * w.p} cy="110" r="5" fill={C.cobaltPill} />
                )}
              </g>
            ))}
          </svg>

          {[
            {
              step: "01 · INGEST",
              title: "Equation / MIT URL",
              desc: "Anakin extracts clean LaTeX & syllabus math",
              accent: C.cobaltPill,
              p: pN1,
            },
            {
              step: "02 · COMPILE",
              title: "ConceptSceneIR",
              desc: "Adaption Labs outputs strict Zod schema (0 eval)",
              accent: C.cobaltBright,
              p: pN2,
            },
            {
              step: "03 · AUDIT",
              title: "Pratt AST Verifier",
              desc: "Central-diff gradients, QR eigen & Kabsch RMSD",
              accent: C.tealBright,
              p: pN3,
            },
            {
              step: "04 · RENDER",
              title: "WebGL2 60 FPS",
              desc: "Deterministic buffers + calibrated epistemic badge",
              accent: C.tealBright,
              p: pN4,
            },
          ].map((node) => (
            <div
              key={node.step}
              style={{
                position: "relative",
                zIndex: 1,
                backgroundColor: C.obsidianRaised,
                border: `1px solid ${C.obsidianLineStrong}`,
                borderRadius: 20,
                padding: "28px 26px",
                display: "flex",
                flexDirection: "column",
                gap: 10,
                ...rise(node.p, 22, 4),
              }}
            >
              <span style={{ fontFamily: TYPE.mono, fontSize: 14, fontWeight: 600, color: node.accent }}>
                {node.step}
              </span>
              <div style={{ fontFamily: TYPE.display, fontSize: 26, fontWeight: 600, color: C.titanium }}>
                {node.title}
              </div>
              <div style={{ fontFamily: TYPE.sans, fontSize: 18, fontWeight: 500, lineHeight: 1.4, color: "#E2E8F0" }}>
                {node.desc}
              </div>
            </div>
          ))}
        </div>

        {/* Bottom row: 4 Live Invariant Residuals + Calibrated Confidence Pill */}
        <div style={{ display: "grid", gridTemplateColumns: "2.2fr 1fr", gap: 28, alignItems: "stretch" }}>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: 16,
            }}
          >
            {invariants.map((inv) => {
              const pi = useSpringAt(inv.at, SPRING_CRISP);
              return (
                <div
                  key={inv.name}
                  style={{
                    backgroundColor: "rgba(237,241,247,0.04)",
                    border: `1px solid ${C.obsidianLine}`,
                    borderRadius: 16,
                    padding: "18px 22px",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    ...rise(pi, 14, 2),
                  }}
                >
                  <div>
                    <div style={{ fontFamily: TYPE.sans, fontSize: 16, color: C.titaniumMuted }}>{inv.name}</div>
                    <div style={{ fontFamily: TYPE.mono, fontSize: 22, fontWeight: 600, color: C.titanium, marginTop: 4, fontVariantNumeric: "tabular-nums" }}>
                      {inv.val}
                    </div>
                  </div>
                  <span
                    style={{
                      padding: "6px 12px",
                      borderRadius: 999,
                      backgroundColor: "rgba(20, 184, 166, 0.14)",
                      color: C.tealBright,
                      fontFamily: TYPE.mono,
                      fontSize: 13,
                      fontWeight: 600,
                    }}
                  >
                    PASS {inv.target}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Decision-Calibrated Epistemic Confidence Card */}
          <div
            style={{
              backgroundColor: "rgba(15, 118, 110, 0.16)",
              border: `1.5px solid rgba(20, 184, 166, 0.45)`,
              borderRadius: 20,
              padding: "24px 28px",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              gap: 10,
              ...rise(pBadge, 18, 3),
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ width: 11, height: 11, borderRadius: 99, backgroundColor: C.tealBright }} />
              <span style={{ fontFamily: TYPE.mono, fontSize: 15, fontWeight: 600, color: C.tealBright }}>
                TIER 1 · VERIFIED EXACT
              </span>
            </div>
            <div style={{ fontFamily: TYPE.display, fontSize: 42, fontWeight: 600, color: C.titanium, fontVariantNumeric: "tabular-nums" }}>
              99.4% Calibrated
            </div>
            <div style={{ fontFamily: TYPE.sans, fontSize: 15, color: C.titaniumMuted }}>
              Decision-calibrated epistemic uncertainty · Auto-repair fallback on Tier 3
            </div>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Scene 6: Real Interactive 60 FPS WebGL2 Eigen-Morph + Bi-Directional KaTeX + 55-Word Socratic Step
 */
export const SceneLivingMath: React.FC<SceneProps> = ({ lead }) => {
  const cHover = lead + cue("living_math", "Hover");
  const cDrag = lead + cue("living_math", "drag");
  const cSocratic = lead + cue("living_math", "Socratic");

  const pStage = useSpringAt(2, SPRING_CRISP);
  const pC1 = useSpringAt(cHover, SPRING_CRISP);
  const pC2 = useSpringAt(cDrag, SPRING_CRISP);
  const pC3 = useSpringAt(cSocratic, SPRING_CRISP);

  return (
    <AbsoluteFill>
      <CanvasBg world="alabaster" />
      <AbsoluteFill
        style={{
          padding: `28px ${SAFE.x}px ${SAFE.bottom}px`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
        }}
      >
        {/* Compact top header strip with 3 word-synced callout pills */}
        <div style={{ width: 1248, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
          <div style={{ fontFamily: TYPE.display, fontSize: 30, fontWeight: 600, letterSpacing: "-0.02em", color: C.graphite }}>
            Bi-Directional Living Equations
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {[
              { text: "KaTeX ↔ 3D Mesh Binding", color: C.cobalt, p: pC1 },
              { text: "60 FPS 1:1 Pointer Drag", color: C.teal, p: pC2 },
              { text: "≤ 55-Word Socratic Step", color: C.amber, p: pC3 },
            ].map((item) => (
              <div
                key={item.text}
                style={{
                  padding: "9px 16px",
                  borderRadius: 999,
                  backgroundColor: C.white,
                  border: "1px solid rgba(15,23,42,0.09)",
                  boxShadow: "0 8px 24px rgba(15,23,42,0.06)",
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  ...rise(item.p, 12, 2),
                }}
              >
                <span style={{ width: 8, height: 8, borderRadius: 99, backgroundColor: item.color }} />
                <span style={{ fontFamily: TYPE.sans, fontSize: 15, fontWeight: 600, color: C.graphite }}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Real recorded interactive WebGL2 footage (live/eigen-live.mp4) */}
        <div style={{ ...stageEntry(pStage, 6, 4, 20) }}>
          <WindowStage
            src="live/eigen-live.mp4"
            kind="video"
            width={1248}
            url="lucidfield.vercel.app/#preset=eigen-morph"
            badge="LIVE WebGL2 · 60 FPS"
            badgeColor={C.teal}
            playbackRate={0.95}
            cam={[
              { f: 0, x: 0.5, y: 0.5, z: 1.0 },
              { f: cHover, x: 0.62, y: 0.46, z: 1.06 },
              { f: cDrag, x: 0.48, y: 0.5, z: 1.04 },
              { f: cSocratic, x: 0.6, y: 0.52, z: 1.05 },
            ]}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Scene 7: High-Velocity 5-Kernel Real WebGL2 Montage (timed to every spoken kernel name!)
 */
export const SceneFiveKernels: React.FC<SceneProps> = ({ lead }) => {
  const f = useCurrentFrame();
  const t1 = Math.max(0, lead + cue("five_kernels", "scalar") - 6);
  const t2 = lead + cue("five_kernels", "Maxwell") - 4;
  const t3 = lead + cue("five_kernels", "linear") - 4;
  const t4 = lead + cue("five_kernels", "Fourier") - 4;
  const t5 = lead + cue("five_kernels", "chiral") - 4;

  const kernels = [
    { id: "01", title: "Scalar Surface", course: "Calculus III", src: "live/surface-live.mp4", start: 0, end: t2, eq: "z = x² − y² · ∇f(x,y)" },
    { id: "02", title: "Maxwell Vector Curl", course: "Electromagnetism", src: "live/field-live.mp4", start: t2, end: t3, eq: "RK4 Streamlines · ∇ × F" },
    { id: "03", title: "Eigen-Morph 3D", course: "Linear Algebra", src: "live/eigen-live.mp4", start: t3, end: t4, eq: "Av = λv · det(A) = λ₁λ₂" },
    { id: "04", title: "Fourier Harmonics", course: "Signals & Waves", src: "live/wave-live.mp4", start: t4, end: t5, eq: "Σ aₙ sin(nωt) · Parseval" },
    { id: "05", title: "R/S Chirality", course: "Organic Chemistry", src: "live/stereo-live.mp4", start: t5, end: 9999, eq: "Kabsch SO(3) Mirror RMSD" },
  ];

  const activeIdx = Math.max(
    0,
    kernels.findIndex((k) => f >= k.start && f < k.end),
  );
  const active = kernels[activeIdx];
  const localT = f - active.start;
  const pop = interpolate(localT, [0, 10], [0.975, 1], { ...CLAMP, easing: EASE_OUT });

  return (
    <AbsoluteFill>
      <CanvasBg world="obsidian" rings={false} />
      <AbsoluteFill
        style={{
          padding: `26px ${SAFE.x}px ${SAFE.bottom}px`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 14,
        }}
      >
        {/* 5-Kernel Progress Ribbon */}
        <div style={{ width: 1248, display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 12 }}>
          {kernels.map((k, idx) => {
            const isOn = idx === activeIdx;
            const isPast = idx < activeIdx;
            return (
              <div
                key={k.id}
                style={{
                  padding: "11px 14px",
                  borderRadius: 14,
                  backgroundColor: isOn ? "rgba(37,112,240,0.18)" : "rgba(237,241,247,0.04)",
                  border: `1.5px solid ${isOn ? C.cobaltPill : isPast ? "rgba(20,184,166,0.35)" : C.obsidianLine}`,
                  display: "flex",
                  flexDirection: "column",
                  gap: 3,
                }}
              >
                <div style={{ display: "flex", justifyContent: "space-between", fontFamily: TYPE.mono, fontSize: 12 }}>
                  <span style={{ color: isOn ? C.cobaltPill : C.titaniumSubtle }}>{k.id}</span>
                  <span style={{ color: isOn ? C.tealBright : C.titaniumSubtle }}>{k.course}</span>
                </div>
                <div style={{ fontFamily: TYPE.sans, fontSize: 16, fontWeight: 600, color: isOn ? C.titanium : C.titaniumMuted }}>
                  {k.title}
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Real WebGL2 3D Video Showcase */}
        <div style={{ transform: `scale(${pop.toFixed(4)})` }}>
          <WindowStage
            key={active.id}
            src={active.src}
            kind="video"
            darkChrome
            width={1248}
            url={`lucidfield.vercel.app/#kernel=${active.id}`}
            badge={active.eq}
            playbackRate={1.15}
            cam={[
              { f: 0, x: 0.5, y: 0.5, z: 1.0 },
              { f: 180, x: 0.5, y: 0.5, z: 1.04 },
            ]}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
