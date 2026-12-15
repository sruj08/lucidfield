import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { CLAMP, EASE_OUT } from "../anim";
import { C } from "../theme";

export type CursorKey = { f: number; x: number; y: number; click?: boolean };

/**
 * Smooth Apple cubic-bezier animated pointer cursor with subtle cobalt click ripple.
 */
export const CursorOverlay: React.FC<{ keys: CursorKey[]; visibleFrom?: number; visibleTo?: number }> = ({
  keys,
  visibleFrom = 0,
  visibleTo = 9999,
}) => {
  const f = useCurrentFrame();
  if (!keys.length || f < visibleFrom || f > visibleTo) return null;

  let x = keys[0].x;
  let y = keys[0].y;
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f >= a.f && f <= b.f) {
      const t = interpolate(f, [a.f, b.f], [0, 1], { ...CLAMP, easing: EASE_OUT });
      // Subtle natural arc offset perpendicular to motion
      const arc = Math.sin(t * Math.PI) * 14;
      x = a.x + (b.x - a.x) * t;
      y = a.y + (b.y - a.y) * t - arc;
      break;
    }
    if (f > b.f) {
      x = b.x;
      y = b.y;
    }
  }

  // Click ripple on any key marked click: true
  const activeClick = keys.find((k) => k.click && f >= k.f && f <= k.f + 16);
  const clickT = activeClick ? (f - activeClick.f) / 16 : -1;
  const scale = activeClick && f <= activeClick.f + 5 ? 0.88 : 1;

  const fadeIn = interpolate(f, [visibleFrom, visibleFrom + 8], [0, 1], CLAMP);
  const fadeOut = interpolate(f, [visibleTo - 8, visibleTo], [1, 0], CLAMP);

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`,
        opacity: Math.min(fadeIn, fadeOut),
        pointerEvents: "none",
        zIndex: 50,
      }}
    >
      {clickT >= 0 && (
        <div
          style={{
            position: "absolute",
            left: -24,
            top: -24,
            width: 48,
            height: 48,
            borderRadius: 999,
            border: `2.5px solid ${C.cobaltBright}`,
            transform: `scale(${(0.35 + clickT * 1.1).toFixed(3)})`,
            opacity: 1 - clickT,
          }}
        />
      )}
      <svg
        width="34"
        height="34"
        viewBox="0 0 28 28"
        style={{
          transform: `scale(${scale})`,
          filter: "drop-shadow(0 6px 12px rgba(0,0,0,0.32))",
        }}
      >
        <path
          d="M5 3.5L22.5 13.8L14.4 15.8L11.2 23.8L5 3.5Z"
          fill="#0A0D13"
          stroke="#FFFFFF"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
};
