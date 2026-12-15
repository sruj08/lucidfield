"use client";

import { useEffect, useState } from "react";
import { Button } from "@heroui/react";

interface BreathingResetOverlayProps {
  active: boolean;
  onClose: () => void;
}

const TOTAL_SECONDS = 90;
// 14s somatic cycle: 4s inhale -> 4s hold -> 6s exhale
function getBreathPhase(elapsedSec: number): {
  label: "Inhale slowly" | "Hold gently" | "Exhale softly";
  scale: number;
  opacity: number;
} {
  const t = elapsedSec % 14;
  if (t < 4) {
    const p = t / 4;
    return { label: "Inhale slowly", scale: 0.72 + 0.36 * p, opacity: 0.45 + 0.45 * p };
  }
  if (t < 8) {
    return { label: "Hold gently", scale: 1.08, opacity: 0.9 };
  }
  const p = (t - 8) / 6;
  return { label: "Exhale softly", scale: 1.08 - 0.36 * p, opacity: 0.9 - 0.45 * p };
}

export function BreathingResetOverlay({ active, onClose }: BreathingResetOverlayProps) {
  const [elapsed, setElapsed] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!active) {
      setElapsed(0);
      return;
    }
    const start = performance.now();
    const id = window.setInterval(() => {
      const next = (performance.now() - start) / 1000;
      if (next >= TOTAL_SECONDS) {
        onClose();
      } else {
        setElapsed(next);
      }
    }, 120);
    return () => window.clearInterval(id);
  }, [active, onClose]);

  if (!active) return null;

  const remaining = Math.max(0, Math.ceil(TOTAL_SECONDS - elapsed));
  const phase = getBreathPhase(elapsed);

  return (
    <div
      role="region"
      aria-label="90-second somatic breathing reset"
      data-testid="breathing-reset-overlay"
      data-reduced-motion={reducedMotion ? "true" : "false"}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 rounded-[40px] bg-[#faf9f9]/95 backdrop-blur-md p-6 text-center"
    >
      <div className="relative flex items-center justify-center w-44 h-44">
        <div
          aria-hidden="true"
          className="absolute inset-0 rounded-full bg-[#c2e2fd] transition-[transform,opacity] duration-300 ease-out"
          style={{
            transform: reducedMotion ? "none" : `scale(${phase.scale.toFixed(3)})`,
            opacity: phase.opacity,
          }}
        />
        <div
          aria-hidden="true"
          className="relative w-24 h-24 rounded-full bg-[#9dd2ff] flex items-center justify-center text-[#000000] text-[15px] font-[540] tabular-nums"
        >
          {remaining}s
        </div>
      </div>

      <div className="space-y-1 max-w-xs">
        <p
          data-testid="breathing-phase-label"
          className="text-[22px] leading-[28px] font-[350] text-[#1f1f1f]"
        >
          {phase.label}
        </p>
        <p className="text-[13px] leading-[18px] text-[#444746]">
          A 90-second pause restores working memory. No streaks, leave anytime.
        </p>
      </div>

      <Button
        size="sm"
        onPress={onClose}
        data-testid="close-breathing-btn"
        className="h-9 rounded-full bg-[#9dd2ff] text-[#000000] px-5 text-[14px] font-[500]"
      >
        Return to 3D lab
      </Button>
    </div>
  );
}
