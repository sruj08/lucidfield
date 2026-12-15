import React from "react";
import { interpolate } from "remotion";
import { CLAMP, SPRING_CRISP, useSpringAt } from "../anim";
import { C } from "../theme";

/**
 * Exact mathematical draw-on of LucidField's architectural monolith ("The Lucid Axis & Field")
 * strictly using BRAND_SYSTEM.md 512x512 coordinates:
 * - L-Axis Monolith: [112..400], 36u wall thickness
 * - Optical Ring: cx=296, cy=216, R_mid=86, strokeWidth=36 (R_out=104, R_in=68)
 * - Verified Invariant Core: cx=296, cy=216, r=24 (#0B57D0 / #2570F0)
 */
export const BrandMarkAnimated: React.FC<{
  size?: number;
  startFrame?: number;
  dark?: boolean;
  showTile?: boolean;
}> = ({ size = 180, startFrame = 0, dark = true, showTile = true }) => {
  const pTile = useSpringAt(startFrame, SPRING_CRISP);
  const pAxis = useSpringAt(startFrame + 4, SPRING_CRISP);
  const pRing = useSpringAt(startFrame + 10, SPRING_CRISP);
  const pCore = useSpringAt(startFrame + 17, SPRING_CRISP);

  const ringCirc = 2 * Math.PI * 86;
  const ringOffset = interpolate(pRing, [0, 1], [ringCirc, 0], CLAMP);

  const axisColor = dark ? "#EDF1F7" : "#0A0C10";
  const coreColor = dark ? C.cobaltBright : C.cobalt;
  const tileFill = dark ? "#121722" : "#FFFFFF";
  const tileBorder = dark ? "rgba(237,241,247,0.16)" : "rgba(15,23,42,0.09)";

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius: showTile ? Math.round(size * 0.24) : 0,
        backgroundColor: showTile ? tileFill : "transparent",
        border: showTile ? `1.5px solid ${tileBorder}` : "none",
        boxShadow: showTile
          ? dark
            ? "0 24px 64px rgba(0, 0, 0, 0.55), inset 0 1px 0 rgba(255,255,255,0.12)"
            : "0 20px 52px rgba(15, 23, 42, 0.09)"
          : "none",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        transform: `scale(${(0.9 + 0.1 * pTile).toFixed(4)})`,
        opacity: interpolate(pTile, [0, 0.5, 1], [0, 1, 1], CLAMP),
      }}
    >
      <svg width={size * 0.86} height={size * 0.86} viewBox="0 0 512 512" fill="none">
        {/* 1. Orthogonal Coordinate L-Axis Monolith */}
        <rect
          x="112"
          y={112 + (1 - pAxis) * 288}
          width="36"
          height={Math.max(0, pAxis * 288)}
          fill={axisColor}
        />
        <rect
          x="112"
          y="364"
          width={Math.max(0, pAxis * 288)}
          height="36"
          fill={axisColor}
        />
        {/* 2. Quadrant I Optical Ring (R_out=104, R_in=68 -> R_mid=86, sw=36) */}
        <circle
          cx="296"
          cy="216"
          r="86"
          stroke={axisColor}
          strokeWidth="36"
          strokeDasharray={ringCirc}
          strokeDashoffset={ringOffset}
          transform="rotate(-90 296 216)"
          opacity={interpolate(pRing, [0, 0.12, 1], [0, 1, 1], CLAMP)}
        />
        {/* 3. Verified Invariant Core (< 1e-6) */}
        <circle
          cx="296"
          cy="216"
          r={Math.max(0, pCore * 24)}
          fill={coreColor}
        />
      </svg>
    </div>
  );
};
