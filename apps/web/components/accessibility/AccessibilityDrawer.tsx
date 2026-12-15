"use client";

import { Button } from "@heroui/react";
import {
  ArrowDownIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  ArrowUpIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import {
  type ConceptSceneIR,
  SUPPORTED_LOCALES,
  type SupportedLocale,
  type VerificationReport,
  narrateSceneOverview,
} from "@lucidfield/core";
import type { LiveReadout } from "../viewport/engineTypes";

interface AccessibilityDrawerProps {
  open: boolean;
  scene: ConceptSceneIR;
  report: VerificationReport;
  liveReadout: LiveReadout | null;
  sonifyEnabled: boolean;
  neuroTypography: boolean;
  highContrastStage: boolean;
  locale: SupportedLocale;
  onClose: () => void;
  onToggleSonify: () => void;
  onToggleNeuroTypography: () => void;
  onToggleHighContrast: () => void;
  onSelectLocale: (loc: SupportedLocale) => void;
  onNudgeProbe: (dx: number, dy: number) => void;
}

export function AccessibilityDrawer({
  open,
  scene,
  report,
  liveReadout,
  sonifyEnabled,
  neuroTypography,
  highContrastStage,
  locale,
  onClose,
  onToggleSonify,
  onToggleNeuroTypography,
  onToggleHighContrast,
  onSelectLocale,
  onNudgeProbe,
}: AccessibilityDrawerProps) {
  if (!open) return null;

  const localeMeta = SUPPORTED_LOCALES.find((l) => l.code === locale) ?? SUPPORTED_LOCALES[0]!;
  const narration = narrateSceneOverview(report, locale);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Multi-sensory accessibility and language controls"
      data-testid="accessibility-drawer"
      className="fixed inset-0 z-50 flex items-center justify-end bg-black/20 backdrop-blur-xs p-3 sm:p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-[400px] max-h-[90dvh] overflow-y-auto overscroll-contain rounded-[28px] bg-[#ffffff] shadow-gemini-l2 p-5 space-y-5 text-[#1f1f1f]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between">
          <h2 className="text-[20px] leading-[28px] font-[400] text-[#1f1f1f]">
            Multisensory & Accessibility
          </h2>
          <button
            type="button"
            aria-label="Close accessibility panel"
            onClick={onClose}
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#595959] hover:bg-[#f2f0f0]"
          >
            <XMarkIcon className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Stereo Harmonic Sonification + Neuro-Typography + High Contrast */}
        <div className="space-y-2">
          <Button
            fullWidth
            onPress={onToggleSonify}
            data-testid="drawer-sonify-toggle"
            className={`h-10 rounded-full text-[14px] font-[500] justify-between px-4 ${
              sonifyEnabled
                ? "bg-[#9dd2ff] text-[#000000]"
                : "bg-[#f2f0f0] text-[#000000]"
            }`}
          >
            <span className="inline-flex items-center gap-2">
              {sonifyEnabled ? (
                <SpeakerWaveIcon className="w-4 h-4" aria-hidden="true" />
              ) : (
                <SpeakerXMarkIcon className="w-4 h-4" aria-hidden="true" />
              )}
              Stereo harmonic sonification
            </span>
            <span>{sonifyEnabled ? "On" : "Off"}</span>
          </Button>

          <Button
            fullWidth
            onPress={onToggleNeuroTypography}
            className={`h-10 rounded-full text-[14px] font-[500] justify-between px-4 ${
              neuroTypography
                ? "bg-[#9dd2ff] text-[#000000]"
                : "bg-[#f2f0f0] text-[#000000]"
            }`}
          >
            <span>Atkinson Hyperlegible spacing</span>
            <span>{neuroTypography ? "On" : "Off"}</span>
          </Button>

          <Button
            fullWidth
            onPress={onToggleHighContrast}
            className={`h-10 rounded-full text-[14px] font-[500] justify-between px-4 ${
              highContrastStage
                ? "bg-[#9dd2ff] text-[#000000]"
                : "bg-[#f2f0f0] text-[#000000]"
            }`}
          >
            <span>High-contrast dark 3D stage</span>
            <span>{highContrastStage ? "On" : "Off"}</span>
          </Button>
        </div>

        {/* 6-Language Intuition Narration Selector */}
        <div className="space-y-2">
          <h3 className="text-[13px] leading-[17px] font-[540] text-[#444746]">
            Narration language (6 locales)
          </h3>
          <div className="grid grid-cols-3 gap-1.5" role="radiogroup" aria-label="Narration language">
            {SUPPORTED_LOCALES.map((loc) => {
              const active = loc.code === locale;
              return (
                <button
                  key={loc.code}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  data-testid={`locale-btn-${loc.code}`}
                  onClick={() => onSelectLocale(loc.code)}
                  className={`h-8 rounded-full text-[13px] transition-colors ${
                    active
                      ? "bg-[#9dd2ff] text-[#000000] font-[540]"
                      : "bg-[#f2f0f0] text-[#000000] hover:bg-[#e7e5e5]"
                  }`}
                >
                  {loc.label}
                </button>
              );
            })}
          </div>
          <p
            dir={localeMeta.dir}
            data-testid="localized-narration-text"
            className="rounded-[20px] bg-[#faf9f9] p-3 text-[13px] leading-[19px] text-[#1f1f1f]"
          >
            {narration}
          </p>
        </div>

        {/* Keyboard & Switch 3D Probe Pad */}
        <div className="space-y-2">
          <h3 className="text-[13px] leading-[17px] font-[540] text-[#444746]">
            Keyboard / switch 3D probe controls
          </h3>
          <div className="flex items-center justify-center gap-2">
            <button
              type="button"
              aria-label="Nudge 3D probe left"
              onClick={() => onNudgeProbe(-0.2, 0)}
              className="w-10 h-10 rounded-full bg-[#f2f0f0] text-[#000000] flex items-center justify-center hover:bg-[#e7e5e5]"
            >
              <ArrowLeftIcon className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Nudge 3D probe up"
              onClick={() => onNudgeProbe(0, 0.2)}
              className="w-10 h-10 rounded-full bg-[#f2f0f0] text-[#000000] flex items-center justify-center hover:bg-[#e7e5e5]"
            >
              <ArrowUpIcon className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Nudge 3D probe down"
              onClick={() => onNudgeProbe(0, -0.2)}
              className="w-10 h-10 rounded-full bg-[#f2f0f0] text-[#000000] flex items-center justify-center hover:bg-[#e7e5e5]"
            >
              <ArrowDownIcon className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              aria-label="Nudge 3D probe right"
              onClick={() => onNudgeProbe(0.2, 0)}
              className="w-10 h-10 rounded-full bg-[#f2f0f0] text-[#000000] flex items-center justify-center hover:bg-[#e7e5e5]"
            >
              <ArrowRightIcon className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Synchronized Semantic ARIA Scene Tree */}
        <div className="space-y-2">
          <h3 className="text-[13px] leading-[17px] font-[540] text-[#444746]">
            Synchronized ARIA 3D scene tree
          </h3>
          <ul
            role="tree"
            aria-label="3D geometric scene objects"
            data-testid="aria-scene-tree"
            className="rounded-[20px] bg-[#faf9f9] p-3 space-y-1.5 text-[13px] leading-[18px] text-[#1f1f1f]"
          >
            <li role="treeitem" aria-selected="true">
              Scene: {scene.title} ({report.badgeLabel})
            </li>
            {scene.symbolBindings.map((b) => (
              <li key={b.id} role="treeitem" aria-selected="false" className="pl-3 text-[#444746]">
                • {b.label} → 3D target `{b.meshTargetId}`
              </li>
            ))}
            {liveReadout ? (
              <li role="treeitem" aria-selected="false" className="pl-3 font-[500] text-[#0f766e]">
                • Live Probe: {liveReadout.headline}
              </li>
            ) : null}
          </ul>
        </div>
      </div>
    </div>
  );
}
