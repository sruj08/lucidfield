import type { CSSProperties } from "react";
import { Easing, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

export const CLAMP = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

// Apple-grade curves: critically damped, zero cheap bounce
export const EASE_OUT = Easing.bezier(0.16, 1, 0.3, 1);
export const EASE_IO = Easing.bezier(0.65, 0, 0.35, 1);

export const SPRING_CRISP = { damping: 200, stiffness: 220, mass: 1 };
export const SPRING_TACTILE = { damping: 28, stiffness: 260, mass: 0.9 };
export const SPRING_GENTLE = { damping: 200, stiffness: 140, mass: 1.1 };

export const useSpringAt = (delay = 0, config = SPRING_CRISP): number => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: Math.max(0, frame - delay), fps, config });
};

export const useProgress = (from: number, dur: number, easing = EASE_OUT): number => {
  const frame = useCurrentFrame();
  if (dur <= 0) return frame >= from ? 1 : 0;
  return interpolate(frame, [from, from + dur], [0, 1], { ...CLAMP, easing });
};

/** Calm Apple/Linear rise: opacity + crisp translateY + subtle rack-focus blur clear */
export const rise = (p: number, dy = 22, blur = 5): CSSProperties => ({
  opacity: interpolate(p, [0, 0.65, 1], [0, 1, 1], CLAMP),
  transform: `translate3d(0, ${(1 - p) * dy}px, 0)`,
  filter: blur > 0 && p < 0.99 ? `blur(${((1 - p) * blur).toFixed(2)}px)` : undefined,
});

/** 3D hardware-staged perspective entry inspired by Zelios LangEase & Tome */
export const stageEntry = (p: number, pitchDeg = 10, yawDeg = -6, dy = 42): CSSProperties => ({
  opacity: interpolate(p, [0, 0.45, 1], [0, 1, 1], CLAMP),
  transform: `perspective(1800px) translate3d(0, ${((1 - p) * dy).toFixed(1)}px, 0) rotateX(${((1 - p) * pitchDeg).toFixed(2)}deg) rotateY(${((1 - p) * yawDeg).toFixed(2)}deg) scale(${(0.94 + 0.06 * p).toFixed(4)})`,
});
