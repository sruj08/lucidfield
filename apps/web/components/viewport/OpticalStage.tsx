"use client";

import { memo, useEffect, useRef, useState } from "react";
import { Button } from "@heroui/react";
import {
  ArrowPathIcon,
  CubeTransparentIcon,
  HandRaisedIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
} from "@heroicons/react/24/outline";
import type { ConceptSceneIR } from "@lucidfield/core";
import { LucidSonifier } from "../../lib/sonification";
import { BreathingResetOverlay } from "./BreathingResetOverlay";
import type { CameraViewPreset, LiveReadout } from "./engineTypes";
import { HandHintModal } from "./HandHintModal";
import type { LucidFieldThreeEngine } from "./threeEngine";

interface OpticalStageProps {
  scene: ConceptSceneIR;
  paramValues: Record<string, number>;
  activeHighlight: string | null;
  highContrastStage: boolean;
  sonifyEnabled: boolean;
  breathingActive: boolean;
  isCompiling?: boolean;
  onToggleSonify: () => void;
  onCloseBreathing: () => void;
  onReadout: (readout: LiveReadout) => void;
  onFps: (fps: number) => void;
}

const CAMERA_PRESETS: readonly { id: CameraViewPreset; label: string }[] = [
  { id: "3d", label: "3D" },
  { id: "xy", label: "XY" },
  { id: "xz", label: "XZ" },
];

/**
 * Memoized Vanilla Three.js WebGL2 Optical Stage.
 * Dynamically code-splits Three.js out of First Load JS while preserving zero-CLS SSR geometry
 * and 0 React re-renders per animation frame.
 */
export const OpticalStage = memo(function OpticalStage({
  scene,
  paramValues,
  activeHighlight,
  highContrastStage,
  sonifyEnabled,
  breathingActive,
  isCompiling = false,
  onToggleSonify,
  onCloseBreathing,
  onReadout,
  onFps,
}: OpticalStageProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<LucidFieldThreeEngine | null>(null);
  const sonifierRef = useRef<LucidSonifier | null>(null);
  const [engineReady, setEngineReady] = useState(false);
  const [activePreset, setActivePreset] = useState<CameraViewPreset>("3d");
  const [isDraggingHandle, setIsDraggingHandle] = useState(false);
  const [handHintOpen, setHandHintOpen] = useState(false);

  const onReadoutRef = useRef(onReadout);
  const onFpsRef = useRef(onFps);
  const latestSceneRef = useRef(scene);
  const latestParamsRef = useRef(paramValues);
  const latestHighlightRef = useRef(activeHighlight);
  const latestContrastRef = useRef(highContrastStage);

  onReadoutRef.current = onReadout;
  onFpsRef.current = onFps;
  latestSceneRef.current = scene;
  latestParamsRef.current = paramValues;
  latestHighlightRef.current = activeHighlight;
  latestContrastRef.current = highContrastStage;

  // Lazy-load Three.js WebGL2 engine chunk once after first paint
  useEffect(() => {
    const el = hostRef.current;
    if (!el) return;
    let cancelled = false;
    const sonifier = new LucidSonifier();
    sonifierRef.current = sonifier;

    void import("./threeEngine").then(({ LucidFieldThreeEngine: EngineClass }) => {
      if (cancelled || !hostRef.current) return;
      const engine = new EngineClass(hostRef.current, {
        onReadout: (r) => {
          sonifier.updateFromReadout(r);
          onReadoutRef.current(r);
        },
        onFps: (f) => onFpsRef.current(f),
        onDragStateChange: (dragging) => setIsDraggingHandle(dragging),
      });
      engine.setHighContrastStage(latestContrastRef.current);
      engine.loadScene(latestSceneRef.current, latestParamsRef.current);
      engine.setHighlightTarget(latestHighlightRef.current);
      engineRef.current = engine;
      setEngineReady(true);
    });

    return () => {
      cancelled = true;
      sonifier.dispose();
      sonifierRef.current = null;
      engineRef.current?.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    sonifierRef.current?.setEnabled(sonifyEnabled);
  }, [sonifyEnabled]);

  useEffect(() => {
    engineRef.current?.loadScene(scene, latestParamsRef.current);
  }, [scene]);

  useEffect(() => {
    engineRef.current?.updateParams(paramValues);
  }, [paramValues]);

  useEffect(() => {
    engineRef.current?.setHighlightTarget(activeHighlight);
  }, [activeHighlight]);

  useEffect(() => {
    engineRef.current?.setHighContrastStage(highContrastStage);
  }, [highContrastStage]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = e.shiftKey ? 0.25 : 0.12;
    switch (e.key) {
      case "ArrowRight":
      case "d":
      case "D":
        e.preventDefault();
        engineRef.current?.nudgeProbeByKeyboard(step, 0, 0);
        break;
      case "ArrowLeft":
      case "a":
      case "A":
        e.preventDefault();
        engineRef.current?.nudgeProbeByKeyboard(-step, 0, 0);
        break;
      case "ArrowUp":
      case "w":
      case "W":
        e.preventDefault();
        engineRef.current?.nudgeProbeByKeyboard(0, step, 0);
        break;
      case "ArrowDown":
      case "s":
      case "S":
        e.preventDefault();
        engineRef.current?.nudgeProbeByKeyboard(0, -step, 0);
        break;
    }
  };

  return (
    <section
      aria-label={`Interactive 3D optical stage for ${scene.title}`}
      className="relative flex flex-col w-full h-[420px] sm:h-[490px] rounded-[40px] bg-[#ffffff] shadow-gemini-l1 overflow-clip"
    >
      {/* Zero-CLS Stage Loading Skeleton prior to WebGL2 chunk mount */}
      {!engineReady ? (
        <div
          aria-hidden="true"
          data-testid="stage-loading-skeleton"
          className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#ffffff]"
        >
          <div className="w-28 h-28 rounded-full bg-[#faf9f9] border border-[#f2f0f0] animate-pulse" />
          <span className="text-[12.5px] leading-[18px] text-[#595959]">
            Calibrating 3D optical stage…
          </span>
        </div>
      ) : null}

      {/* WebGL2 Canvas Host — keyboard accessible for 3D probe nudging */}
      <div
        ref={hostRef}
        tabIndex={0}
        role="application"
        aria-label={`3D canvas for ${scene.title}. Drag the teal probe handle or use Arrow and WASD keys to explore.`}
        onKeyDown={handleKeyDown}
        data-testid="optical-stage-host"
        className={`w-full h-full outline-none focus-visible:ring-2 focus-visible:ring-[#0b57d0] focus-visible:ring-inset rounded-[40px] ${
          isDraggingHandle ? "cursor-grabbing" : "cursor-grab"
        }`}
      />

      {/* Top-Left Minimal Interaction Status Pill */}
      <div className="pointer-events-none absolute top-4 left-5 right-5 flex items-center justify-between gap-2">
        <span className="apple-translucent inline-flex items-center gap-1.5 rounded-full bg-[#f2f0f0]/90 px-3.5 h-8 text-[12.5px] leading-[18px] font-[430] text-[#1f1f1f] backdrop-blur-sm">
          <HandRaisedIcon className="w-4 h-4 text-[#0f766e]" aria-hidden="true" />
          {isDraggingHandle ? "Tracking 1:1" : "Drag gimbal probe · Orbit stage"}
        </span>

        {isCompiling ? (
          <span
            data-testid="stage-compiling-pill"
            className="apple-translucent inline-flex items-center gap-2 rounded-full bg-[#9dd2ff]/95 px-3.5 h-8 text-[12.5px] leading-[18px] font-[540] text-[#000000] backdrop-blur-sm"
          >
            Compiling verified IR…
          </span>
        ) : null}
      </div>

      {/* Bottom Floating Camera, Sonify & Real-World Blueprint Pills */}
      <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between gap-2 pointer-events-none">
        <div className="flex flex-wrap items-center gap-1.5 pointer-events-auto">
          {CAMERA_PRESETS.map((preset) => {
            const isActive = activePreset === preset.id;
            return (
              <Button
                key={preset.id}
                size="sm"
                variant="secondary"
                onPress={() => {
                  setActivePreset(preset.id);
                  engineRef.current?.setCameraPreset(preset.id);
                }}
                className={`apple-pill rounded-full h-9 px-3.5 text-[13.5px] leading-[20px] font-[500] ${
                  isActive
                    ? "bg-[#9dd2ff] hover:bg-[#8ec9fc] text-[#000000]"
                    : "bg-[#f2f0f0] hover:bg-[#eae7e7] text-[#000000]"
                }`}
              >
                {preset.label}
              </Button>
            );
          })}
          <Button
            size="sm"
            variant="ghost"
            aria-label="Reset camera view"
            onPress={() => {
              setActivePreset("3d");
              engineRef.current?.setCameraPreset("3d");
            }}
            className="apple-pill rounded-full h-9 w-9 min-w-9 p-0 bg-[#f2f0f0] hover:bg-[#eae7e7] text-[#1f1f1f]"
          >
            <ArrowPathIcon className="w-4 h-4" aria-hidden="true" />
          </Button>
          <Button
            size="sm"
            variant="secondary"
            aria-label={
              sonifyEnabled ? "Sonify: active, press to mute" : "Sonify: off, press to enable"
            }
            aria-pressed={sonifyEnabled}
            data-testid="stage-sonify-btn"
            onPress={onToggleSonify}
            className={`apple-pill rounded-full h-9 px-3.5 text-[13px] leading-[18px] font-[500] inline-flex items-center gap-1.5 ${
              sonifyEnabled
                ? "bg-[#9dd2ff] hover:bg-[#8ec9fc] text-[#000000]"
                : "bg-[#f2f0f0] hover:bg-[#eae7e7] text-[#000000]"
            }`}
          >
            {sonifyEnabled ? (
              <SpeakerWaveIcon className="w-4 h-4" aria-hidden="true" />
            ) : (
              <SpeakerXMarkIcon className="w-4 h-4" aria-hidden="true" />
            )}
            <span>Sonify</span>
          </Button>
          <Button
            size="sm"
            variant="secondary"
            data-testid="stage-hand-hint-btn"
            onPress={() => setHandHintOpen(true)}
            className="apple-pill hidden sm:inline-flex rounded-full h-9 px-3.5 bg-[#f2f0f0] hover:bg-[#eae7e7] text-[#000000] text-[13px] leading-[18px] font-[500] items-center gap-1.5"
          >
            <HandRaisedIcon className="w-4 h-4 text-[#0f766e]" aria-hidden="true" />
            <span>Hand hint</span>
          </Button>
        </div>

        <span className="apple-translucent hidden md:inline-flex items-center gap-1.5 rounded-full bg-[#f2f0f0]/90 px-3.5 h-8 text-[12.5px] leading-[18px] text-[#444746] backdrop-blur-sm">
          <CubeTransparentIcon className="w-4 h-4 text-[#0b57d0]" aria-hidden="true" />
          {scene.courseTag}
        </span>
      </div>

      {/* 90-Second Somatic Particle-Breathing Reset Overlay */}
      <BreathingResetOverlay active={breathingActive} onClose={onCloseBreathing} />

      {/* Offline Spatial Right-Hand / Chiral & Real-World Engineering Blueprint Modal */}
      <HandHintModal
        open={handHintOpen}
        kind={scene.kind}
        onClose={() => setHandHintOpen(false)}
      />
    </section>
  );
});
