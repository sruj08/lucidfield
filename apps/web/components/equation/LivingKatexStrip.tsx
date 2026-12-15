"use client";

import { useMemo } from "react";
import katex from "katex";
import type { ConceptSceneIR } from "@lucidfield/core";
import type { LiveReadout } from "../viewport/engineTypes";

interface LivingKatexStripProps {
  scene: ConceptSceneIR;
  liveReadout: LiveReadout | null;
  activeHighlight: string | null;
  isCompiling?: boolean;
  onHighlight: (meshTargetId: string | null) => void;
}

const SAFE_SYM_RE = /^sym-[a-z0-9-]+$/;

export function LivingKatexStrip({
  scene,
  liveReadout,
  activeHighlight,
  isCompiling = false,
  onHighlight,
}: LivingKatexStripProps) {
  const renderedHtml = useMemo(() => {
    try {
      return katex.renderToString(scene.latexEquation, {
        displayMode: false,
        throwOnError: false,
        strict: "ignore",
        trust: (ctx) =>
          ctx.command === "\\htmlClass" &&
          typeof ctx.class === "string" &&
          SAFE_SYM_RE.test(ctx.class),
      });
    } catch {
      return "";
    }
  }, [scene.latexEquation]);

  // Dynamic CSS scoping exact Okabe-Ito colors onto each whitelisted .sym-* span inside KaTeX
  const bindingStyles = useMemo(() => {
    return scene.symbolBindings
      .map(
        (b) =>
          `.lucid-katex .${b.id} { color: ${b.colorHex}; font-weight: 500; padding: 2px 5px; border-radius: 6px; transition: background-color 120ms ease; }
           .lucid-katex .${b.id}:hover { background-color: ${b.colorHex}16; cursor: pointer; }`
      )
      .join("\n");
  }, [scene.symbolBindings]);

  const handleKatexPointerOver = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;
    for (const b of scene.symbolBindings) {
      if (target.closest(`.${b.id}`)) {
        onHighlight(b.meshTargetId);
        return;
      }
    }
  };

  return (
    <div className="space-y-3">
      <style>{bindingStyles}</style>

      {/* Rendered Living KaTeX Expression */}
      <div
        className={`lucid-katex rounded-[20px] bg-[#faf9f9] px-4 py-3.5 overflow-x-auto text-[16px] leading-[26px] text-[#1f1f1f] transition-opacity duration-150 ${
          isCompiling ? "opacity-60" : "opacity-100"
        }`}
        onMouseMove={handleKatexPointerOver}
        onMouseLeave={() => onHighlight(null)}
        data-testid="living-katex-equation"
        dangerouslySetInnerHTML={{ __html: renderedHtml }}
      />

      {/* Bi-Directional Symbol Binding Pills (hover/focus isolates 3D mesh) */}
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Equation symbol bindings"
      >
        {scene.symbolBindings.map((binding) => {
          const isActive = activeHighlight === binding.meshTargetId;
          return (
            <button
              key={binding.id}
              type="button"
              onMouseEnter={() => onHighlight(binding.meshTargetId)}
              onMouseLeave={() => onHighlight(null)}
              onFocus={() => onHighlight(binding.meshTargetId)}
              onBlur={() => onHighlight(null)}
              className={`apple-pill inline-flex items-center gap-2 rounded-full px-3 h-7.5 text-[12.5px] leading-[18px] ${
                isActive
                  ? "bg-[#e5e2e2] font-[540]"
                  : "bg-[#f2f0f0] hover:bg-[#eae7e7] font-[430]"
              } text-[#000000]`}
            >
              <span
                className="w-2.5 h-2.5 rounded-full shrink-0"
                style={{ backgroundColor: binding.colorHex }}
                aria-hidden="true"
              />
              <span>{binding.label}</span>
            </button>
          );
        })}
      </div>

      {/* Live 1:1 Synchronized Readout Values from 3D Manipulation (or Loading Skeleton) */}
      {liveReadout ? (
        <div
          data-testid="katex-live-values"
          className="rounded-[20px] bg-[#faf9f9] px-4 py-3 space-y-2"
        >
          <div className="flex items-center justify-between gap-2">
            <span
              data-testid="katex-live-headline"
              className={`text-[13px] leading-[19px] font-[540] ${
                liveReadout.isLocked ? "text-[#0f766e]" : "text-[#1f1f1f]"
              }`}
            >
              {liveReadout.headline}
            </span>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-1.5">
            {Object.entries(liveReadout.values).map(([k, v]) => (
              <span
                key={k}
                data-testid={`live-val-${k}`}
                className="text-[12.5px] leading-[18px] text-[#1f1f1f] tabular-nums"
              >
                <span className="text-[#595959] mr-1">{k}:</span>
                <span className="font-[480]">{v}</span>
              </span>
            ))}
          </div>
        </div>
      ) : (
        <div
          aria-hidden="true"
          className="rounded-[20px] bg-[#faf9f9] px-4 py-3 space-y-2 animate-pulse"
        >
          <div className="h-4 w-44 rounded-full bg-[#eae7e7]" />
          <div className="h-3.5 w-60 rounded-full bg-[#eae7e7]" />
        </div>
      )}
    </div>
  );
}
