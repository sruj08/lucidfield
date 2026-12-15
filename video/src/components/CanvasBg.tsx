import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { C } from "../theme";

/**
 * Dual-world precision architectural canvas:
 * - "obsidian": Anodized Obsidian (#0A0D13) + delicate 1px concentric coordinate rings (zelios-neuraflow precision)
 * - "alabaster": Studio Alabaster (#FAF9F9) + subtle DESIGN-gemini.md #C2E2FD radial wash + masked dot grid
 * Zero purple/pink AI slop, zero neon blobs.
 */
export const CanvasBg: React.FC<{ world: "obsidian" | "alabaster"; rings?: boolean }> = ({
  world,
  rings = true,
}) => {
  const f = useCurrentFrame();
  const rot = f * 0.08;
  const driftX = Math.sin(f * 0.012) * 28;
  const driftY = Math.cos(f * 0.01) * 18;

  if (world === "alabaster") {
    return (
      <AbsoluteFill style={{ backgroundColor: C.alabaster, overflow: "hidden" }}>
        {/* DESIGN-gemini.md #C2E2FD soft optical halo */}
        <div
          style={{
            position: "absolute",
            inset: -120,
            background: `radial-gradient(920px 560px at ${52 + driftX * 0.08}% ${44 + driftY * 0.08}%, rgba(194,226,253,0.42) 0%, rgba(194,226,253,0.12) 45%, rgba(250,249,249,0) 75%)`,
          }}
        />
        {/* Masked precision coordinate dot grid */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundImage: "radial-gradient(rgba(15, 23, 42, 0.08) 1.25px, transparent 1.25px)",
            backgroundSize: "36px 36px",
            maskImage: "radial-gradient(ellipse 78% 72% at 50% 48%, black 15%, transparent 90%)",
            WebkitMaskImage: "radial-gradient(ellipse 78% 72% at 50% 48%, black 15%, transparent 90%)",
          }}
        />
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ backgroundColor: C.obsidian, overflow: "hidden" }}>
      {/* Subtle optical cobalt architectural top-key wash */}
      <div
        style={{
          position: "absolute",
          inset: -100,
          background: `radial-gradient(1080px 640px at ${50 + driftX * 0.06}% ${28 + driftY * 0.06}%, rgba(37, 112, 240, 0.14) 0%, rgba(11, 87, 208, 0.05) 42%, rgba(10, 13, 19, 0) 76%)`,
        }}
      />
      {/* Precision 1px concentric coordinate rings */}
      {rings && (
        <svg
          width="1920"
          height="1080"
          viewBox="0 0 1920 1080"
          style={{ position: "absolute", inset: 0, opacity: 0.48 }}
        >
          <g transform={`translate(960 540) rotate(${rot.toFixed(2)})`}>
            <circle r="290" fill="none" stroke="rgba(237,241,247,0.065)" strokeWidth="1" />
            <circle r="440" fill="none" stroke="rgba(237,241,247,0.05)" strokeWidth="1" strokeDasharray="4 10" />
            <circle r="610" fill="none" stroke="rgba(157,210,255,0.06)" strokeWidth="1" />
            <circle r="790" fill="none" stroke="rgba(237,241,247,0.035)" strokeWidth="1" strokeDasharray="2 14" />
            {/* Orthogonal axis hairlines */}
            <line x1="-840" y1="0" x2="840" y2="0" stroke="rgba(237,241,247,0.035)" strokeWidth="1" />
            <line x1="0" y1="-520" x2="0" y2="520" stroke="rgba(237,241,247,0.035)" strokeWidth="1" />
            {/* Orbital tick marks */}
            <circle cx="440" cy="0" r="3.5" fill={C.cobaltPill} opacity="0.55" />
            <circle cx="-610" cy="0" r="3" fill={C.titanium} opacity="0.35" />
          </g>
        </svg>
      )}
    </AbsoluteFill>
  );
};
