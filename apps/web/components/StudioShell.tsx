"use client";

import { useEffect, useRef } from "react";
import { Button } from "@heroui/react";
import {
  Bars3Icon,
  EyeIcon,
  ShareIcon,
} from "@heroicons/react/24/outline";
import { narrateSceneOverview } from "@lucidfield/core";
import { useStudioStore } from "../lib/studioStore";
import { AccessibilityDrawer } from "./accessibility/AccessibilityDrawer";
import { InspectorPanel } from "./equation/InspectorPanel";
import { PromptPill } from "./prompt/PromptPill";
import { CommunityGalleryModal } from "./rail/CommunityGalleryModal";
import { ExploreLabsModal } from "./rail/ExploreLabsModal";
import { MobileNavDrawer, NavRail } from "./rail/NavRail";
import { OpticalStage } from "./viewport/OpticalStage";

export function StudioShell() {
  const activeScene = useStudioStore((s) => s.activeScene);
  const report = useStudioStore((s) => s.report);
  const paramValues = useStudioStore((s) => s.paramValues);
  const promptText = useStudioStore((s) => s.promptText);
  const promptFeedback = useStudioStore((s) => s.promptFeedback);
  const isCompiling = useStudioStore((s) => s.isCompiling);
  const arrivalMood = useStudioStore((s) => s.arrivalMood);
  const syncMode = useStudioStore((s) => s.syncMode);
  const railOpen = useStudioStore((s) => s.railOpen);
  const mobileNavOpen = useStudioStore((s) => s.mobileNavOpen);
  const exploreOpen = useStudioStore((s) => s.exploreOpen);
  const communityOpen = useStudioStore((s) => s.communityOpen);
  const deepInspectorOpen = useStudioStore((s) => s.deepInspectorOpen);
  const highContrastStage = useStudioStore((s) => s.highContrastStage);
  const neuroTypography = useStudioStore((s) => s.neuroTypography);
  const sonifyEnabled = useStudioStore((s) => s.sonifyEnabled);
  const a11yDrawerOpen = useStudioStore((s) => s.a11yDrawerOpen);
  const breathingActive = useStudioStore((s) => s.breathingActive);
  const calmNudgeVisible = useStudioStore((s) => s.calmNudgeVisible);
  const locale = useStudioStore((s) => s.locale);
  const activeHighlight = useStudioStore((s) => s.activeHighlight);
  const liveReadout = useStudioStore((s) => s.liveReadout);
  const shareNotice = useStudioStore((s) => s.shareNotice);
  const customCoachPrompt = useStudioStore((s) => s.customCoachPrompt);
  const isCoaching = useStudioStore((s) => s.isCoaching);

  const selectPreset = useStudioStore((s) => s.selectPreset);
  const compileLocalPrompt = useStudioStore((s) => s.compileLocalPrompt);
  const refreshCoachStep = useStudioStore((s) => s.refreshCoachStep);
  const setPromptText = useStudioStore((s) => s.setPromptText);
  const clearPromptFeedback = useStudioStore((s) => s.clearPromptFeedback);
  const setParamValue = useStudioStore((s) => s.setParamValue);
  const setArrivalMood = useStudioStore((s) => s.setArrivalMood);
  const toggleSyncMode = useStudioStore((s) => s.toggleSyncMode);
  const toggleRail = useStudioStore((s) => s.toggleRail);
  const setMobileNavOpen = useStudioStore((s) => s.setMobileNavOpen);
  const setExploreOpen = useStudioStore((s) => s.setExploreOpen);
  const setCommunityOpen = useStudioStore((s) => s.setCommunityOpen);
  const restoreFromHash = useStudioStore((s) => s.restoreFromHash);
  const setDeepInspectorOpen = useStudioStore((s) => s.setDeepInspectorOpen);
  const toggleHighContrastStage = useStudioStore((s) => s.toggleHighContrastStage);
  const toggleNeuroTypography = useStudioStore((s) => s.toggleNeuroTypography);
  const toggleSonify = useStudioStore((s) => s.toggleSonify);
  const setA11yDrawerOpen = useStudioStore((s) => s.setA11yDrawerOpen);
  const setBreathingActive = useStudioStore((s) => s.setBreathingActive);
  const dismissCalmNudge = useStudioStore((s) => s.dismissCalmNudge);
  const setLocale = useStudioStore((s) => s.setLocale);
  const setActiveHighlight = useStudioStore((s) => s.setActiveHighlight);
  const setLiveReadout = useStudioStore((s) => s.setLiveReadout);
  const setFps = useStudioStore((s) => s.setFps);
  const triggerShareFeedback = useStudioStore((s) => s.triggerShareFeedback);

  const promptFocusRef = useRef<HTMLDivElement | null>(null);

  // Restore custom scene & parameters losslessly from #ir=... or #preset=... (works 100% offline)
  useEffect(() => {
    const syncHash = () => {
      if (window.location.hash) {
        restoreFromHash(window.location.hash);
      }
    };
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, [restoreFromHash]);

  // Global Cmd/Ctrl+K shortcut to open the 15-lab explorer
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setExploreOpen(!exploreOpen);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [exploreOpen, setExploreOpen]);

  const ariaOverview = narrateSceneOverview(report, locale);

  return (
    <div
      className={`min-h-dvh flex bg-[#faf9f9] text-[#1f1f1f] ${
        neuroTypography ? "neuro-typography" : ""
      }`}
    >
      {/* Left 288px Collapsible White Navigation Rail (Desktop >= 1024px) */}
      <NavRail
        isOpen={railOpen}
        activeSceneId={activeScene.id}
        arrivalMood={arrivalMood}
        syncMode={syncMode}
        neuroTypography={neuroTypography}
        onToggleRail={toggleRail}
        onSelectPreset={selectPreset}
        onNewConcept={() => {
          setPromptText("");
          promptFocusRef.current?.querySelector<HTMLInputElement>('input[type="text"]')?.focus();
        }}
        onOpenExplore={() => setExploreOpen(true)}
        onSetArrivalMood={setArrivalMood}
        onToggleSyncMode={toggleSyncMode}
        onToggleNeuroTypography={toggleNeuroTypography}
      />

      {/* Responsive Mobile & Tablet Slide-Over Navigation Drawer (< 1024px) */}
      <MobileNavDrawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        activeSceneId={activeScene.id}
        arrivalMood={arrivalMood}
        syncMode={syncMode}
        neuroTypography={neuroTypography}
        onSelectPreset={selectPreset}
        onNewConcept={() => {
          setMobileNavOpen(false);
          setPromptText("");
          promptFocusRef.current?.querySelector<HTMLInputElement>('input[type="text"]')?.focus();
        }}
        onOpenExplore={() => setExploreOpen(true)}
        onSetArrivalMood={setArrivalMood}
        onToggleSyncMode={toggleSyncMode}
        onToggleNeuroTypography={toggleNeuroTypography}
      />

      {/* Fluid Main Studio Workspace (#faf9f9) */}
      <div className="flex-1 min-w-0 flex flex-col justify-between px-3.5 sm:px-7 pb-5 overflow-x-clip">
        {/* DESIGN-gemini.md nav-top-bar: 48px tall, 8px from top, #0b57d0 text links + #f2f0f0 & #9dd2ff pills */}
        <header className="h-[48px] mt-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            {/* Mobile/Tablet Menu Trigger (<1024px) */}
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open studio menu"
              data-testid="mobile-menu-btn"
              className="apple-pill flex lg:hidden items-center justify-center w-9 h-9 rounded-full text-[#595959] hover:bg-[#f2f0f0]"
            >
              <Bars3Icon className="w-5 h-5" aria-hidden="true" />
            </button>

            {/* Desktop Rail Re-open Trigger (>=1024px when collapsed) */}
            {!railOpen ? (
              <button
                type="button"
                onClick={toggleRail}
                aria-label="Open navigation rail"
                data-testid="rail-open-btn"
                className="apple-pill hidden lg:flex items-center justify-center w-9 h-9 rounded-full text-[#595959] hover:bg-[#f2f0f0]"
              >
                <Bars3Icon className="w-5 h-5" aria-hidden="true" />
              </button>
            ) : null}
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2">
            <a
              href="https://youtu.be/cTTFIbyWdzk"
              target="_blank"
              rel="noopener noreferrer"
              data-testid="watch-demo-link"
              className="apple-pill hidden md:inline-flex items-center h-9 px-3 rounded-full text-[13.5px] leading-[20px] font-[500] text-[#0b57d0] hover:bg-[#f2f0f0]"
            >
              Demo film
            </a>

            <button
              type="button"
              data-testid="open-community-btn"
              onClick={() => setCommunityOpen(true)}
              className="apple-pill hidden sm:inline-flex items-center h-9 px-3 rounded-full text-[13.5px] leading-[20px] font-[500] text-[#0b57d0] hover:bg-[#f2f0f0]"
            >
              Community
            </button>

            <button
              type="button"
              onClick={() => setExploreOpen(true)}
              className="apple-pill hidden md:inline-flex items-center h-9 px-3 rounded-full text-[13.5px] leading-[20px] font-[500] text-[#0b57d0] hover:bg-[#f2f0f0]"
            >
              All 15 labs
            </button>

            <button
              type="button"
              data-testid="open-a11y-btn"
              onClick={() => setA11yDrawerOpen(true)}
              className="apple-pill inline-flex items-center h-9 px-2.5 sm:px-3 rounded-full text-[13.5px] leading-[20px] font-[500] text-[#0b57d0] hover:bg-[#f2f0f0]"
            >
              Accessibility
            </button>

            <Button
              size="sm"
              onPress={toggleHighContrastStage}
              className="apple-pill hidden sm:inline-flex h-9 rounded-full bg-[#f2f0f0] hover:bg-[#eae7e7] text-[#000000] text-[13.5px] leading-[20px] font-[500] pl-2.5 pr-3 items-center gap-1.5"
            >
              <EyeIcon className="w-4 h-4" aria-hidden="true" />
              <span>{highContrastStage ? "Light stage" : "High contrast"}</span>
            </Button>

            <Button
              size="sm"
              onPress={triggerShareFeedback}
              data-testid="share-lab-btn"
              className="apple-pill h-9 rounded-full bg-[#9dd2ff] hover:bg-[#8ec9fc] text-[#000000] text-[13.5px] leading-[20px] font-[500] px-3.5 inline-flex items-center gap-1.5 shrink-0"
            >
              <ShareIcon className="w-4 h-4" aria-hidden="true" />
              <span>{shareNotice ?? "Share lab"}</span>
            </Button>
          </div>
        </header>

        {/* Main Centered Task Column with Apple Vertical Rhythm */}
        <main className="w-full max-w-[1100px] mx-auto flex-1 flex flex-col justify-center gap-7 py-5">
          {/* Hero Greeting (Optical negative tracking) + PromptPill */}
          <div className="space-y-5 text-center" ref={promptFocusRef}>
            <h1 className="text-[28px] sm:text-[36px] type-display font-[330] text-[#1f1f1f]">
              Step inside any concept. Touch the math.
            </h1>

            <PromptPill
              value={promptText}
              isCompiling={isCompiling}
              feedback={promptFeedback}
              onChange={setPromptText}
              onClearFeedback={clearPromptFeedback}
              onSubmit={(q, img) => {
                void compileLocalPrompt(q, img);
              }}
              onQuickChip={(q) => {
                setPromptText(q);
                void compileLocalPrompt(q);
              }}
            />
          </div>

          {/* 3D Optical Stage + Living KaTeX / Socratic Inspector Split */}
          <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.46fr)_minmax(320px,1fr)] gap-6 items-stretch">
            <OpticalStage
              scene={activeScene}
              paramValues={paramValues}
              activeHighlight={activeHighlight}
              highContrastStage={highContrastStage}
              sonifyEnabled={sonifyEnabled}
              breathingActive={breathingActive}
              isCompiling={isCompiling}
              onToggleSonify={toggleSonify}
              onCloseBreathing={() => setBreathingActive(false)}
              onReadout={setLiveReadout}
              onFps={setFps}
            />

            <InspectorPanel
              scene={activeScene}
              report={report}
              paramValues={paramValues}
              arrivalMood={arrivalMood}
              deepInspectorOpen={deepInspectorOpen}
              activeHighlight={activeHighlight}
              liveReadout={liveReadout}
              customCoachPrompt={customCoachPrompt}
              isCoaching={isCoaching}
              isCompiling={isCompiling}
              calmNudgeVisible={calmNudgeVisible}
              onParamChange={setParamValue}
              onHighlight={setActiveHighlight}
              onToggleDeepInspector={() => setDeepInspectorOpen(!deepInspectorOpen)}
              onRefreshCoach={() => {
                void refreshCoachStep();
              }}
              onStartBreathing={() => setBreathingActive(true)}
              onDismissCalmNudge={dismissCalmNudge}
            />
          </div>
        </main>

        {/* DESIGN-gemini.md legal-footer */}
        <footer className="text-center pt-4 text-[12.5px] leading-[19px] text-[#444746]">
          Built for students · Verified deterministic math · Zero tracking cookies ·{" "}
          <a
            href="https://youtu.be/cTTFIbyWdzk"
            target="_blank"
            rel="noopener noreferrer"
            data-testid="footer-demo-link"
            className="text-[#0b57d0] hover:underline font-[500]"
          >
            Watch 2:47 demo
          </a>
        </footer>
      </div>

      {/* Synchronized Screen-Reader Live Region */}
      <div className="sr-only" aria-live="polite" data-testid="aria-live-narrator">
        {liveReadout?.ariaAnnouncement ?? ariaOverview}
      </div>

      {/* Lazy-Loaded Modals & Drawers */}
      {a11yDrawerOpen ? (
        <AccessibilityDrawer
          open={a11yDrawerOpen}
          scene={activeScene}
          report={report}
          liveReadout={liveReadout}
          sonifyEnabled={sonifyEnabled}
          neuroTypography={neuroTypography}
          highContrastStage={highContrastStage}
          locale={locale}
          onClose={() => setA11yDrawerOpen(false)}
          onToggleSonify={toggleSonify}
          onToggleNeuroTypography={toggleNeuroTypography}
          onToggleHighContrast={toggleHighContrastStage}
          onSelectLocale={setLocale}
          onNudgeProbe={(dx, dy) => window.__lucidEngine?.nudgeProbeByKeyboard(dx, dy, 0)}
        />
      ) : null}

      {communityOpen ? (
        <CommunityGalleryModal
          open={communityOpen}
          onClose={() => setCommunityOpen(false)}
          onLoadHash={(irHash) => {
            window.history.replaceState(null, "", `#${irHash}`);
            restoreFromHash(`#${irHash}`);
          }}
        />
      ) : null}

      {exploreOpen ? (
        <ExploreLabsModal
          open={exploreOpen}
          activeSceneId={activeScene.id}
          onClose={() => setExploreOpen(false)}
          onSelectPreset={selectPreset}
        />
      ) : null}
    </div>
  );
}
