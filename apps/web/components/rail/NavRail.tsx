"use client";

import { Button } from "@heroui/react";
import {
  AcademicCapIcon,
  AdjustmentsHorizontalIcon,
  Bars3BottomLeftIcon,
  BeakerIcon,
  CheckCircleIcon,
  CloudArrowUpIcon,
  CubeIcon,
  PlusCircleIcon,
  SparklesIcon,
  Squares2X2Icon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { CANONICAL_STEM_PRESETS, type ConceptSceneIR } from "@lucidfield/core";
import type { ArrivalMood, SyncMode } from "../../lib/studioStore";

interface NavRailProps {
  isOpen: boolean;
  activeSceneId: string;
  arrivalMood: ArrivalMood;
  syncMode: SyncMode;
  neuroTypography: boolean;
  onToggleRail: () => void;
  onSelectPreset: (id: string) => void;
  onNewConcept: () => void;
  onOpenExplore: () => void;
  onSetArrivalMood: (mood: ArrivalMood) => void;
  onToggleSyncMode: () => void;
  onToggleNeuroTypography: () => void;
}

const HERO_SNAGS = CANONICAL_STEM_PRESETS.slice(0, 5);

const ARRIVAL_OPTIONS: readonly { id: ArrivalMood; label: string }[] = [
  { id: "rough", label: "Rough" },
  { id: "low", label: "Low" },
  { id: "okay", label: "Okay" },
  { id: "good", label: "Good" },
];

function KernelIcon({ kind, active }: { kind: ConceptSceneIR["kind"]; active: boolean }) {
  const cls = `w-[18px] h-[18px] shrink-0 ${active ? "text-[#0b57d0]" : "text-[#444746]"}`;
  switch (kind) {
    case "LINEAR_TRANSFORM":
      return <CubeIcon className={cls} aria-hidden="true" />;
    case "SCALAR_SURFACE":
      return <Squares2X2Icon className={cls} aria-hidden="true" />;
    case "VECTOR_FIELD":
      return <SparklesIcon className={cls} aria-hidden="true" />;
    case "WAVE_FOURIER":
      return <AdjustmentsHorizontalIcon className={cls} aria-hidden="true" />;
    case "STEREO_MOLECULE":
      return <BeakerIcon className={cls} aria-hidden="true" />;
  }
}

function BrandMark() {
  return (
    <div className="flex items-center gap-2.5">
      {/* LucidField Palantir-minimalist architectural monolith mark */}
      <svg
        width="22"
        height="22"
        viewBox="0 0 512 512"
        fill="none"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M 112 112 H 148 V 364 H 400 V 400 H 112 Z" fill="#0A0C10" />
        <path
          fillRule="evenodd"
          d="M 296 112 A 104 104 0 1 0 296 320 A 104 104 0 1 0 296 112 Z M 296 148 A 68 68 0 1 1 296 284 A 68 68 0 1 1 296 148 Z"
          fill="#0A0C10"
        />
        <circle cx="296" cy="216" r="24" fill="#0B57D0" />
      </svg>
      <span className="text-[17px] leading-[24px] tracking-[-0.02em] text-[#0A0C10]">
        <strong className="font-[600]">Lucid</strong>
        <span className="font-[400] text-[#2A2F38]">Field</span>
      </span>
    </div>
  );
}

interface RailBodyProps extends Omit<NavRailProps, "isOpen" | "onToggleRail"> {
  headerAction: React.ReactNode;
  idPrefix?: string;
}

function RailBody({
  activeSceneId,
  arrivalMood,
  syncMode,
  neuroTypography,
  onSelectPreset,
  onNewConcept,
  onOpenExplore,
  onSetArrivalMood,
  onToggleSyncMode,
  onToggleNeuroTypography,
  headerAction,
  idPrefix = "",
}: RailBodyProps) {
  return (
    <>
      <div className="space-y-6">
        <div className="flex items-center justify-between px-2.5 h-10">
          <BrandMark />
          {headerAction}
        </div>

        {/* Core Studio Actions */}
        <nav aria-label={`${idPrefix ? "Mobile " : ""}Studio actions`} className="space-y-1">
          <button
            type="button"
            onClick={onNewConcept}
            className="apple-rail-row w-full h-9 rounded-full px-3 flex items-center gap-3 text-[13.5px] leading-[20px] font-[420] text-[#1f1f1f] hover:bg-[#f2f0f0] active:bg-[#e8e5e5]"
          >
            <PlusCircleIcon className="w-[19px] h-[19px] text-[#444746] shrink-0" aria-hidden="true" />
            <span>New concept</span>
          </button>

          <button
            type="button"
            onClick={onOpenExplore}
            data-testid={idPrefix ? undefined : "open-explore-btn"}
            className="apple-rail-row w-full h-9 rounded-full px-3 flex items-center gap-3 text-[13.5px] leading-[20px] font-[420] text-[#1f1f1f] hover:bg-[#f2f0f0] active:bg-[#e8e5e5]"
          >
            <AcademicCapIcon className="w-[19px] h-[19px] text-[#444746] shrink-0" aria-hidden="true" />
            <span>Explore all 15 labs</span>
          </button>
        </nav>

        {/* Ryze-Aligned Calm Arrival Pacing */}
        <div className="px-2.5 space-y-2.5">
          <div className="text-[12.5px] leading-[18px] font-[540] type-micro-label text-[#444746]">
            How are you arriving?
          </div>
          <div className="grid grid-cols-4 gap-1.5" role="group" aria-label="Arrival pacing mood">
            {ARRIVAL_OPTIONS.map((opt) => {
              const selected = arrivalMood === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => onSetArrivalMood(opt.id)}
                  className={`apple-pill h-8 rounded-full text-[12.5px] leading-[18px] ${
                    selected
                      ? "bg-[#9dd2ff] text-[#000000] font-[540]"
                      : "bg-[#f2f0f0] text-[#1f1f1f] font-[420] hover:bg-[#eae7e7]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
          <p className="text-[12px] leading-[18px] text-[#595959]">
            {arrivalMood === "rough" || arrivalMood === "low"
              ? "Calm mode active: one primary control at a time. Zero streaks."
              : "Full studio pacing active. No streaks or obligations."}
          </p>
        </div>

        {/* Curated Undergrad Concept Snags */}
        <div className="space-y-1">
          <div className="px-2.5 pb-1 text-[12.5px] leading-[18px] font-[540] type-micro-label text-[#444746]">
            Curated concept snags
          </div>
          {HERO_SNAGS.map((preset) => {
            const active = preset.id === activeSceneId;
            return (
              <button
                key={preset.id}
                type="button"
                data-testid={idPrefix ? `mobile-preset-${preset.id}` : `rail-preset-${preset.id}`}
                onClick={() => onSelectPreset(preset.id)}
                className={`apple-rail-row w-full h-9 rounded-full px-3 flex items-center gap-3 text-[13.5px] leading-[20px] text-left ${
                  active
                    ? "bg-[#f2f0f0] font-[540] text-[#000000]"
                    : "bg-transparent font-[420] text-[#1f1f1f] hover:bg-[#faf9f9]"
                }`}
              >
                <KernelIcon kind={preset.kind} active={active} />
                <span className="truncate">{preset.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Bottom Workspace Sync Status + DESIGN-gemini.md Full-Width Pills */}
      <div className="space-y-2.5 pt-5 px-1.5">
        <button
          type="button"
          onClick={onToggleSyncMode}
          data-testid={idPrefix ? undefined : "sync-mode-btn"}
          aria-pressed={syncMode === "local-vault"}
          className="apple-rail-row w-full rounded-2xl px-2.5 py-2 flex items-center justify-between gap-2 text-left hover:bg-[#faf9f9]"
        >
          <span className="inline-flex items-center gap-2 text-[12.5px] leading-[18px] text-[#1f1f1f]">
            {syncMode === "local-vault" ? (
              <CheckCircleIcon className="w-4 h-4 text-[#0f766e] shrink-0" aria-hidden="true" />
            ) : (
              <CloudArrowUpIcon className="w-4 h-4 text-[#595959] shrink-0" aria-hidden="true" />
            )}
            <span>
              {syncMode === "local-vault"
                ? "Local vault synced · auto-saved"
                : "Guest studio · zero login wall"}
            </span>
          </span>
          <span className="text-[11.5px] font-[540] text-[#0b57d0] shrink-0">
            {syncMode === "local-vault" ? "Synced" : "Sync"}
          </span>
        </button>

        <Button
          size="sm"
          onPress={onToggleNeuroTypography}
          className="apple-pill w-[258px] max-w-full mx-auto h-9 rounded-full bg-[#f2f0f0] hover:bg-[#eae7e7] text-[#000000] text-[13.5px] leading-[20px] font-[500]"
        >
          {neuroTypography ? "Standard typography" : "Atkinson neuro-type"}
        </Button>

        <Button
          size="sm"
          onPress={onOpenExplore}
          className="apple-pill w-[258px] max-w-full mx-auto h-9 rounded-full bg-[#9dd2ff] hover:bg-[#8ec9fc] text-[#000000] text-[13.5px] leading-[20px] font-[500]"
        >
          Browse 15 STEM labs
        </Button>
      </div>
    </>
  );
}

export function NavRail(props: NavRailProps) {
  if (!props.isOpen) return null;

  return (
    <aside
      aria-label="LucidField Studio Navigation"
      data-testid="nav-rail"
      className="hidden lg:flex w-[288px] shrink-0 min-h-dvh bg-[#ffffff] text-[#1f1f1f] flex-col justify-between px-2.5 pt-3.5 pb-3 select-none"
    >
      <RailBody
        {...props}
        headerAction={
          <button
            type="button"
            onClick={props.onToggleRail}
            aria-label="Collapse navigation rail"
            data-testid="rail-toggle-btn"
            className="apple-pill flex items-center justify-center w-9 h-9 rounded-full text-[#595959] hover:bg-[#f2f0f0]"
          >
            <Bars3BottomLeftIcon className="w-5 h-5" aria-hidden="true" />
          </button>
        }
      />
    </aside>
  );
}

interface MobileNavDrawerProps extends Omit<NavRailProps, "isOpen" | "onToggleRail"> {
  open: boolean;
  onClose: () => void;
}

export function MobileNavDrawer({ open, onClose, ...rest }: MobileNavDrawerProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Studio navigation menu"
      data-testid="mobile-nav-drawer"
      className="fixed inset-0 z-50 flex lg:hidden bg-black/28 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="apple-sheet-panel w-[288px] max-w-[86vw] h-full overflow-y-auto overscroll-contain bg-[#ffffff] text-[#1f1f1f] flex flex-col justify-between px-2.5 pt-3.5 pb-4 shadow-gemini-l2"
        onClick={(e) => e.stopPropagation()}
      >
        <RailBody
          {...rest}
          idPrefix="mobile-"
          headerAction={
            <button
              type="button"
              onClick={onClose}
              aria-label="Close navigation menu"
              className="apple-pill flex items-center justify-center w-9 h-9 rounded-full text-[#595959] hover:bg-[#f2f0f0]"
            >
              <XMarkIcon className="w-5 h-5" aria-hidden="true" />
            </button>
          }
        />
      </div>
    </div>
  );
}
