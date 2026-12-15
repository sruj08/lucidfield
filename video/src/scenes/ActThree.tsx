import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { CLAMP, rise, SPRING_CRISP, stageEntry, useSpringAt } from "../anim";
import { BrandMarkAnimated } from "../components/BrandMarkAnimated";
import { CanvasBg } from "../components/CanvasBg";
import { SponsorBadge, type SponsorId } from "../components/SponsorLogos";
import { WindowStage } from "../components/WindowStage";
import { C, SAFE, TYPE } from "../theme";
import { cue, type SceneProps } from "../timeline";

/**
 * Scene 8: Open-Web Mozilla Firefox Parity + Stereo Harmonic Sonification + ARIA Tree + Neuro-Typography
 */
export const SceneA11yFirefox: React.FC<SceneProps> = ({ lead }) => {
  const f = useCurrentFrame();
  const cFirefox = lead + cue("a11y_firefox", "Firefox");
  const cKey = lead + cue("a11y_firefox", "keyboard");
  const cSonify = lead + cue("a11y_firefox", "stereo");
  const cNeuro = lead + cue("a11y_firefox", "neuro");

  const pWin = useSpringAt(2, SPRING_CRISP);
  const pC1 = useSpringAt(cKey, SPRING_CRISP);
  const pC2 = useSpringAt(cSonify, SPRING_CRISP);
  const pC3 = useSpringAt(cNeuro, SPRING_CRISP);

  // Live animated Just-Intonation acoustic bars (1 : 5/4 : 3/2)
  const bars = Array.from({ length: 22 }, (_, i) => {
    const active = f >= cSonify - 6;
    const amp = active ? 0.32 + 0.68 * Math.abs(Math.sin(f * 0.22 + i * 0.45) * Math.cos(f * 0.09 - i * 0.25)) : 0.14;
    return Math.round(amp * 52);
  });

  return (
    <AbsoluteFill>
      <CanvasBg world="alabaster" />
      <AbsoluteFill
        style={{
          padding: `40px ${SAFE.x}px ${SAFE.bottom}px`,
          display: "grid",
          gridTemplateColumns: "1.65fr 1fr",
          gap: 36,
          alignItems: "center",
        }}
      >
        {/* Left: REAL Mozilla Firefox 2x Capture */}
        <div style={{ ...stageEntry(pWin, 7, -5, 22) }}>
          <WindowStage
            src="live/firefox-a11y.png"
            kind="image"
            browser="firefox"
            width={1024}
            url="lucidfield.vercel.app"
            badge="0 WCAG 2.1 AA Violations"
            badgeColor={C.teal}
            cam={[
              { f: 0, x: 0.5, y: 0.5, z: 1.0 },
              { f: cFirefox, x: 0.65, y: 0.48, z: 1.08 },
              { f: cNeuro, x: 0.68, y: 0.52, z: 1.1 },
            ]}
          />
        </div>

        {/* Right: Multi-Sensory Accessibility Stack */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <SponsorBadge id="firefox" dark={false} showRole />
          </div>

          <h2
            style={{
              fontFamily: TYPE.display,
              fontSize: 48,
              fontWeight: 600,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: C.graphite,
              margin: 0,
            }}
          >
            Accessibility built into the geometry.
          </h2>

          {/* Card 1: Keyboard 3D Probe + ARIA Live Tree */}
          <div
            style={{
              backgroundColor: C.white,
              borderRadius: 20,
              padding: "20px 24px",
              border: "1px solid rgba(15,23,42,0.08)",
              boxShadow: "0 12px 32px rgba(15,23,42,0.06)",
              ...rise(pC1, 16, 3),
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
              <span style={{ fontFamily: TYPE.sans, fontSize: 19, fontWeight: 600, color: C.graphite }}>
                Keyboard 3D Probe + ARIA Tree
              </span>
              <div style={{ display: "flex", gap: 6 }}>
                {["↑", "↓", "←", "→"].map((k) => (
                  <span
                    key={k}
                    style={{
                      width: 28,
                      height: 28,
                      borderRadius: 7,
                      backgroundColor: C.chip,
                      border: "1px solid rgba(15,23,42,0.12)",
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      fontFamily: TYPE.mono,
                      fontSize: 14,
                      fontWeight: 600,
                      color: C.graphite,
                    }}
                  >
                    {k}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ fontFamily: TYPE.sans, fontSize: 15, color: C.inkMuted }}>
              Synchronized NVDA & VoiceOver live geometric narration at every step
            </div>
          </div>

          {/* Card 2: Stereo Harmonic Sonification */}
          <div
            style={{
              backgroundColor: C.obsidian,
              borderRadius: 20,
              padding: "20px 24px",
              border: `1px solid ${C.obsidianLineStrong}`,
              ...rise(pC2, 16, 3),
            }}
          >
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <span style={{ fontFamily: TYPE.sans, fontSize: 19, fontWeight: 600, color: C.titanium }}>
                Stereo WebAudio Sonification
              </span>
              <span style={{ fontFamily: TYPE.mono, fontSize: 13, color: C.cobaltPill, fontWeight: 600 }}>
                1 : 5/4 : 3/2
              </span>
            </div>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 56 }}>
              {bars.map((h, i) => (
                <div
                  key={i}
                  style={{
                    flex: 1,
                    height: h,
                    borderRadius: 4,
                    backgroundColor: i % 3 === 0 ? C.cobaltPill : C.tealBright,
                    opacity: 0.9,
                  }}
                />
              ))}
            </div>
          </div>

          {/* Card 3: Atkinson Hyperlegible + 6 Languages */}
          <div
            style={{
              backgroundColor: C.white,
              borderRadius: 20,
              padding: "18px 24px",
              border: "1px solid rgba(15,23,42,0.08)",
              boxShadow: "0 12px 32px rgba(15,23,42,0.06)",
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              ...rise(pC3, 16, 3),
            }}
          >
            <div>
              <div style={{ fontFamily: TYPE.sans, fontSize: 18, fontWeight: 600, color: C.graphite }}>
                Atkinson Hyperlegible
              </div>
              <div style={{ fontFamily: TYPE.sans, fontSize: 14, color: C.inkMuted, marginTop: 2 }}>
                Dyslexia-friendly spacing · EN · HI · AR · ES · ZH · FR
              </div>
            </div>
            <span
              style={{
                padding: "7px 14px",
                borderRadius: 999,
                backgroundColor: "rgba(11,87,208,0.09)",
                color: C.cobalt,
                fontFamily: TYPE.mono,
                fontSize: 13,
                fontWeight: 600,
              }}
            >
              6 Locales
            </span>
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Scene 9: 90-Second Somatic Particle-Breathing Reset (Real live/breathing-live.mp4)
 */
export const SceneBreathing: React.FC<SceneProps> = ({ lead }) => {
  const f = useCurrentFrame();
  const cReset = lead + cue("breathing", "ninety");
  const cRet = lead + cue("breathing", "retention");

  const pStage = useSpringAt(2, SPRING_CRISP);
  const pPill = useSpringAt(cRet, SPRING_CRISP);
  const breathCycle = 0.5 + 0.5 * Math.sin(f * 0.045);

  return (
    <AbsoluteFill>
      <CanvasBg world="alabaster" />
      <AbsoluteFill
        style={{
          padding: `26px ${SAFE.x}px ${SAFE.bottom}px`,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 24,
        }}
      >
        <div style={{ width: 1184, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 16,
                height: 16,
                borderRadius: 99,
                backgroundColor: C.teal,
                transform: `scale(${(0.85 + breathCycle * 0.35).toFixed(3)})`,
                opacity: 0.65 + breathCycle * 0.35,
              }}
            />
            <span style={{ fontFamily: TYPE.display, fontSize: 28, fontWeight: 600, color: C.graphite }}>
              90-Second Somatic Particle-Breathing Reset
            </span>
          </div>
          <div
            style={{
              padding: "9px 18px",
              borderRadius: 999,
              backgroundColor: C.white,
              border: "1px solid rgba(15,118,110,0.22)",
              boxShadow: "0 8px 24px rgba(15,23,42,0.06)",
              fontFamily: TYPE.mono,
              fontSize: 15,
              fontWeight: 600,
              color: C.teal,
              ...rise(pPill, 10, 2),
            }}
          >
            56.4% → 65.1% retention · Frontiers in Psychology 2025
          </div>
        </div>

        <div style={{ ...stageEntry(pStage, 5, 2, 16) }}>
          <WindowStage
            src="live/breathing-live.mp4"
            kind="video"
            width={1184}
            url="lucidfield.vercel.app · Calm Wellbeing Mode"
            badge={f >= cReset ? "Zero Streaks · Non-Punitive" : "Somatic Reset"}
            badgeColor={C.teal}
            playbackRate={0.9}
            cam={[
              { f: 0, x: 0.5, y: 0.5, z: 1.0 },
              { f: 160, x: 0.5, y: 0.5, z: 1.04 },
            ]}
          />
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Scene 10: Momen One-Click Community Sharing + DevSecOps Verification Telemetry
 */
export const SceneProofShare: React.FC<SceneProps> = ({ lead }) => {
  const cMomen = lead + cue("proof_share", "Momen");
  const cTests = lead + cue("proof_share", "149");
  const cEval = lead + cue("proof_share", "zero");

  const pWin = useSpringAt(2, SPRING_CRISP);

  const metrics = [
    { num: "149 / 149", label: "Vitest unit & 1,000-expr XSS/NaN fuzz tests", accent: C.tealBright, at: cTests },
    { num: "30 / 30", label: "Playwright E2E across Chromium & Mozilla Firefox", accent: C.cobaltPill, at: cTests + 16 },
    { num: "< 35 ms", label: "Deterministic offline local compiler fallback", accent: C.titanium, at: cEval - 12 },
    { num: "0 eval()", label: "Strict CSP, 0 prod CVEs, lossless #ir= permalinks", accent: C.tealBright, at: cEval },
  ];

  return (
    <AbsoluteFill>
      <CanvasBg world="obsidian" rings />
      <AbsoluteFill
        style={{
          padding: `44px ${SAFE.x}px ${SAFE.bottom}px`,
          display: "grid",
          gridTemplateColumns: "1.28fr 1fr",
          gap: 40,
          alignItems: "center",
        }}
      >
        {/* Left: Real 2x Capture of Momen Community Labs Gallery */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16, ...stageEntry(pWin, 7, -5, 24) }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <SponsorBadge id="momen" dark showRole />
            <span
              style={{
                padding: "8px 16px",
                borderRadius: 999,
                backgroundColor: "rgba(157,210,255,0.14)",
                border: "1px solid rgba(157,210,255,0.35)",
                fontFamily: TYPE.mono,
                fontSize: 14,
                fontWeight: 600,
                color: C.cobaltPill,
                opacity: interpolate(useCurrentFrame(), [cMomen - 6, cMomen + 8], [0.4, 1], CLAMP),
              }}
            >
              #ir= Offline Permalink · Guest Role
            </span>
          </div>
          <WindowStage
            src="live/studio-community.png"
            kind="image"
            darkChrome
            width={896}
            url="lucidfield.vercel.app/#community"
            badge="Zero Login Wall"
          />
        </div>

        {/* Right: Reproducible DevSecOps Proof */}
        <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
          <div style={{ fontFamily: TYPE.mono, fontSize: 15, color: C.cobaltPill }}>
            1-Command Reproducible Engineering
          </div>
          <h2
            style={{
              fontFamily: TYPE.display,
              fontSize: 48,
              fontWeight: 600,
              lineHeight: 1.08,
              letterSpacing: "-0.03em",
              color: C.titanium,
              margin: 0,
            }}
          >
            Built to pass forensic review.
          </h2>

          <div style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 6 }}>
            {metrics.map((m) => {
              const pm = useSpringAt(m.at, SPRING_CRISP);
              return (
                <div
                  key={m.num}
                  style={{
                    backgroundColor: C.obsidianRaised,
                    border: `1px solid ${C.obsidianLineStrong}`,
                    borderRadius: 18,
                    padding: "20px 24px",
                    display: "flex",
                    alignItems: "center",
                    gap: 22,
                    ...rise(pm, 16, 3),
                  }}
                >
                  <div
                    style={{
                      minWidth: 162,
                      fontFamily: TYPE.mono,
                      fontSize: 28,
                      fontWeight: 600,
                      color: m.accent,
                      fontVariantNumeric: "tabular-nums",
                    }}
                  >
                    {m.num}
                  </div>
                  <div style={{ fontFamily: TYPE.sans, fontSize: 17, lineHeight: 1.35, color: C.titaniumMuted }}>
                    {m.label}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/**
 * Scene 11: Official Ryze Hacks 2026 Partner Ecosystem -> Sovereign LucidField Finale
 */
export const SceneOutro: React.FC<SceneProps> = ({ duration, lead }) => {
  const f = useCurrentFrame();
  const cStop = lead + cue("outro", "Stop");
  const cStep = lead + cue("outro", "Step");

  const showFinale = f >= cStop - 6;
  const fadeOut = interpolate(f, [duration - 10, duration - 1], [1, 0], CLAMP);

  const partners: SponsorId[] = [
    "ryze",
    "adaption",
    "anakin",
    "momen",
    "codecrafters",
    "mobbin",
    "rise",
    "firefox",
  ];

  const pHead = useSpringAt(0, SPRING_CRISP);
  const pWord = useSpringAt(cStop + 10, SPRING_CRISP);
  const pUrl = useSpringAt(cStep, SPRING_CRISP);
  // Hoist partner springs unconditionally before conditional branch (Rules of Hooks)
  const partnerSprings = partners.map((_, i) => useSpringAt(lead + i * 5, SPRING_CRISP));

  return (
    <AbsoluteFill style={{ opacity: fadeOut }}>
      <CanvasBg world="obsidian" rings />

      {!showFinale ? (
        /* Beat A: Official Ryze Hacks 2026 Partner & Sponsor Ecosystem */
        <AbsoluteFill
          style={{
            padding: `${SAFE.top + 18}px ${SAFE.x}px ${SAFE.bottom}px`,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 36,
          }}
        >
          <div style={{ textAlign: "center", ...rise(pHead, 18, 4) }}>
            <div style={{ fontFamily: TYPE.mono, fontSize: 16, color: C.cobaltPill, marginBottom: 12 }}>
              RYZE HACKS 2026 · UNDERGRADUATE DIVISION
            </div>
            <h2
              style={{
                fontFamily: TYPE.display,
                fontSize: 60,
                fontWeight: 600,
                letterSpacing: "-0.03em",
                color: C.titanium,
                margin: 0,
              }}
            >
              Powered by our hackathon ecosystem
            </h2>
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(4, minmax(340px, 1fr))",
              gap: 24,
              width: "100%",
              maxWidth: 1620,
            }}
          >
            {partners.map((id, i) => (
              <div key={id} style={rise(partnerSprings[i], 16, 3)}>
                <SponsorBadge id={id} dark showRole={false} large style={{ width: "100%", justifyContent: "flex-start" }} />
              </div>
            ))}
          </div>
        </AbsoluteFill>
      ) : (
        /* Beat B: Sovereign Apple-Keynote Finale Lockup */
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
          <BrandMarkAnimated size={196} startFrame={cStop - 4} dark showTile />

          <div
            style={{
              marginTop: 34,
              fontFamily: TYPE.display,
              fontSize: 82,
              fontWeight: 500,
              letterSpacing: "0.18em",
              color: C.titanium,
              ...rise(pWord, 20, 5),
            }}
          >
            LUCIDFIELD
          </div>

          <div
            style={{
              marginTop: 16,
              fontFamily: TYPE.sans,
              fontSize: 32,
              fontWeight: 400,
              color: C.titaniumMuted,
              ...rise(pWord, 16, 3),
            }}
          >
            Stop memorizing flat symbols.{" "}
            <span style={{ color: C.cobaltPill, fontWeight: 600 }}>Step inside them.</span>
          </div>

          <div
            style={{
              marginTop: 34,
              height: 58,
              padding: "0 36px",
              borderRadius: 999,
              backgroundColor: C.cobaltPill,
              color: C.inkBlack,
              fontFamily: TYPE.mono,
              fontSize: 22,
              fontWeight: 600,
              lineHeight: 1,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              boxShadow: "0 18px 48px rgba(37,112,240,0.32)",
              ...rise(pUrl, 16, 3),
            }}
          >
            lucidfield.vercel.app &nbsp;·&nbsp; lucidfield.duckdns.org
          </div>

          <div
            style={{
              marginTop: 26,
              fontFamily: TYPE.mono,
              fontSize: 16,
              fontWeight: 500,
              color: "#A8B8CC",
              ...rise(pUrl, 10, 0),
            }}
          >
            Ryze Hacks 2026 · 100% Real WebGL2 Captures (Chromium & Mozilla Firefox) · Narration via Gemini TTS
          </div>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
