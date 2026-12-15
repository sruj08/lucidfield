"use client";

import { create } from "zustand";
import {
  CANONICAL_STEM_PRESETS,
  type ConceptSceneIR,
  MathParseError,
  type SupportedLocale,
  type VerificationReport,
  decodeScenePermalink,
  encodeScenePermalink,
  getPresetById,
  matchPromptToPreset,
  parseMathExpression,
  validatePublicHttpsUrl,
  verifySceneIR,
} from "@lucidfield/core";
import type { LiveReadout } from "../components/viewport/engineTypes";
import { recordClientDiagnostic } from "./errorTelemetry";
import { publishCommunityLab } from "./momenClient";

export type ArrivalMood = "rough" | "low" | "okay" | "good";
export type SyncMode = "guest" | "local-vault";

export interface PromptFeedback {
  readonly tone: "info" | "warning" | "error";
  readonly message: string;
  readonly suggestionQuery?: string;
}

const MAX_PROMPT_LENGTH = 1000;
const WORKSPACE_SYNC_KEY = "lucidfield:workspace-sync:v1";

function extractDefaultParams(scene: ConceptSceneIR): Record<string, number> {
  const out: Record<string, number> = {};
  for (const p of scene.parameters) {
    out[p.id] = p.value;
  }
  return out;
}

const initialScene = CANONICAL_STEM_PRESETS[0]!;
const initialReport = verifySceneIR(initialScene);

let activeCompileAbort: AbortController | null = null;

export interface StudioState {
  activeScene: ConceptSceneIR;
  report: VerificationReport;
  paramValues: Record<string, number>;
  promptText: string;
  promptFeedback: PromptFeedback | null;
  isCompiling: boolean;
  compilerSource: "adaption-live" | "anakin-live" | "deterministic-fallback";
  customCoachPrompt: string | null;
  isCoaching: boolean;
  arrivalMood: ArrivalMood;
  syncMode: SyncMode;
  railOpen: boolean;
  mobileNavOpen: boolean;
  exploreOpen: boolean;
  communityOpen: boolean;
  deepInspectorOpen: boolean;
  highContrastStage: boolean;
  neuroTypography: boolean;
  sonifyEnabled: boolean;
  a11yDrawerOpen: boolean;
  breathingActive: boolean;
  calmNudgeVisible: boolean;
  locale: SupportedLocale;
  activeHighlight: string | null;
  liveReadout: LiveReadout | null;
  fps: number | null;
  shareNotice: string | null;

  selectPreset: (presetId: string) => void;
  compileLocalPrompt: (query: string, image?: { base64: string; name: string }) => Promise<void>;
  refreshCoachStep: () => Promise<void>;
  setPromptText: (text: string) => void;
  clearPromptFeedback: () => void;
  setParamValue: (paramId: string, value: number) => void;
  setArrivalMood: (mood: ArrivalMood) => void;
  toggleSyncMode: () => void;
  toggleRail: () => void;
  setMobileNavOpen: (open: boolean) => void;
  setExploreOpen: (open: boolean) => void;
  setCommunityOpen: (open: boolean) => void;
  restoreFromHash: (hash: string) => boolean;
  setDeepInspectorOpen: (open: boolean) => void;
  toggleHighContrastStage: () => void;
  toggleNeuroTypography: () => void;
  toggleSonify: () => void;
  setA11yDrawerOpen: (open: boolean) => void;
  setBreathingActive: (active: boolean) => void;
  dismissCalmNudge: () => void;
  setLocale: (locale: SupportedLocale) => void;
  setActiveHighlight: (targetId: string | null) => void;
  setLiveReadout: (readout: LiveReadout) => void;
  setFps: (fps: number) => void;
  triggerShareFeedback: () => void;
}

export const useStudioStore = create<StudioState>((set, get) => ({
  activeScene: initialReport.scene,
  report: initialReport,
  paramValues: extractDefaultParams(initialReport.scene),
  promptText: "",
  promptFeedback: null,
  isCompiling: false,
  compilerSource: "deterministic-fallback",
  customCoachPrompt: null,
  isCoaching: false,
  arrivalMood: "okay",
  syncMode: "guest",
  railOpen: true,
  mobileNavOpen: false,
  exploreOpen: false,
  communityOpen: false,
  deepInspectorOpen: false,
  highContrastStage: false,
  neuroTypography: false,
  sonifyEnabled: false,
  a11yDrawerOpen: false,
  breathingActive: false,
  calmNudgeVisible: false,
  locale: "en",
  activeHighlight: null,
  liveReadout: null,
  fps: null,
  shareNotice: null,

  selectPreset: (presetId) => {
    const preset = getPresetById(presetId);
    if (!preset) return;
    activeCompileAbort?.abort();
    const report = verifySceneIR(preset);
    const params = extractDefaultParams(report.scene);
    set({
      activeScene: report.scene,
      report,
      paramValues: params,
      promptFeedback: null,
      activeHighlight: null,
      customCoachPrompt: null,
      compilerSource: "deterministic-fallback",
      exploreOpen: false,
      mobileNavOpen: false,
    });
    if (get().syncMode === "local-vault" && typeof window !== "undefined") {
      try {
        window.localStorage.setItem(
          WORKSPACE_SYNC_KEY,
          encodeScenePermalink(report.scene, params)
        );
      } catch {
        // Ignore storage quota restrictions
      }
    }
  },

  compileLocalPrompt: async (query, image) => {
    const trimmed = query.trim();

    // Edge Case 1: Empty submission
    if (!trimmed && !image) {
      set({
        promptFeedback: {
          tone: "info",
          message: "Enter an equation like z = sin(x) * cos(y), a STEM topic, or an HTTPS syllabus URL.",
          suggestionQuery: "z = sin(x) * cos(y)",
        },
      });
      return;
    }

    // Edge Case 2: Over-length prompt
    if (trimmed.length > MAX_PROMPT_LENGTH) {
      set({
        promptFeedback: {
          tone: "warning",
          message: `Prompt is ${trimmed.length} characters (max ${MAX_PROMPT_LENGTH}). Please shorten to a focused equation or concept.`,
        },
      });
      return;
    }

    // Edge Case 3: Non-HTTPS or blocked SSRF URL entered directly in UI
    if (/^(http:\/\/|file:\/\/|javascript:)/i.test(trimmed)) {
      set({
        promptFeedback: {
          tone: "error",
          message: "Only public HTTPS syllabus links are supported for live URL ingestion.",
          suggestionQuery: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/",
        },
      });
      return;
    }

    const isHttpsUrl = /^https:\/\/[^\s]+$/i.test(trimmed) && !image;
    if (isHttpsUrl) {
      const urlCheck = validatePublicHttpsUrl(trimmed);
      if (!urlCheck.valid) {
        set({
          promptFeedback: {
            tone: "error",
            message: urlCheck.reason ?? "Please enter a valid public HTTPS course URL.",
          },
        });
        return;
      }
    }

    // Edge Case 4: Explicit surface equation with syntax error (validate before compiling)
    const explicitEq = trimmed.match(/^(?:z|f\s*\(\s*x\s*,\s*y\s*\))\s*=\s*([^\n]+)$/i);
    if (explicitEq?.[1]) {
      try {
        parseMathExpression(explicitEq[1]);
      } catch (err) {
        const detail =
          err instanceof MathParseError
            ? err.message
            : "Check parentheses and operators in your equation.";
        set({
          promptFeedback: {
            tone: "error",
            message: `Equation syntax check: ${detail}`,
            suggestionQuery: "z = 0.6 * (x^2 - y^2)",
          },
        });
        return;
      }
    }

    activeCompileAbort?.abort();
    const controller = new AbortController();
    activeCompileAbort = controller;

    set({ isCompiling: true, promptFeedback: null, mobileNavOpen: false });

    try {
      const endpoint = isHttpsUrl ? "/api/ingest" : "/api/compile";
      const payload = isHttpsUrl
        ? { url: trimmed }
        : { prompt: trimmed, imageBase64: image?.base64, imageName: image?.name };
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;

      if (res.status === 429) {
        // Rate limit gracefully handled via local deterministic compiler
        const candidate = matchPromptToPreset([trimmed, image?.name ?? ""].join(" "));
        const report = verifySceneIR(candidate);
        set({
          activeScene: report.scene,
          report,
          paramValues: extractDefaultParams(report.scene),
          compilerSource: "deterministic-fallback",
          promptFeedback: {
            tone: "info",
            message: "Cloud rate limit active — compiled instantly via local deterministic engine.",
          },
          customCoachPrompt: null,
          isCompiling: false,
          activeHighlight: null,
        });
        return;
      }

      if (res.ok) {
        const data = (await res.json()) as {
          report?: VerificationReport;
          source?: "adaption-live" | "anakin-live" | "cached-course" | "deterministic-fallback";
        };
        if (data.report?.scene) {
          const nextParams = extractDefaultParams(data.report.scene);
          set({
            activeScene: data.report.scene,
            report: data.report,
            paramValues: nextParams,
            compilerSource:
              data.source === "anakin-live"
                ? "anakin-live"
                : data.source === "adaption-live"
                  ? "adaption-live"
                  : "deterministic-fallback",
            customCoachPrompt: null,
            isCompiling: false,
            activeHighlight: null,
          });
          return;
        }
      }
    } catch (err) {
      if (controller.signal.aborted) return;
      recordClientDiagnostic("compile-fallback", err);
    }

    // Seamless <5ms deterministic offline fallback
    const candidate = matchPromptToPreset([trimmed, image?.name ?? ""].join(" "));
    const report = verifySceneIR(candidate);
    set({
      activeScene: report.scene,
      report,
      paramValues: extractDefaultParams(report.scene),
      compilerSource: "deterministic-fallback",
      customCoachPrompt: null,
      isCompiling: false,
      activeHighlight: null,
    });
  },

  refreshCoachStep: async () => {
    const state = get();
    set({ isCoaching: true });
    try {
      const res = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sceneTitle: state.activeScene.title,
          courseTag: state.activeScene.courseTag,
          currentHeadline: state.liveReadout?.headline,
          arrivalMood: state.arrivalMood,
          basePrompt: state.activeScene.socraticSnagStep.oneNextActionPrompt,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { prompt?: string };
        if (data.prompt) {
          set({ customCoachPrompt: data.prompt, isCoaching: false });
          return;
        }
      }
    } catch (err) {
      recordClientDiagnostic("coach-fallback", err);
    }
    set({ isCoaching: false });
  },

  setPromptText: (text) =>
    set((state) => ({
      promptText: text,
      promptFeedback: state.promptFeedback ? null : null,
    })),

  clearPromptFeedback: () => set({ promptFeedback: null }),

  setParamValue: (paramId, value) =>
    set((state) => {
      const next = { ...state.paramValues, [paramId]: value };
      if (state.syncMode === "local-vault" && typeof window !== "undefined") {
        try {
          window.localStorage.setItem(
            WORKSPACE_SYNC_KEY,
            encodeScenePermalink(state.activeScene, next)
          );
        } catch {
          // Ignore storage quota restrictions
        }
      }
      return { paramValues: next };
    }),

  setArrivalMood: (mood) =>
    set({
      arrivalMood: mood,
      calmNudgeVisible: mood === "rough",
      deepInspectorOpen: mood === "rough" || mood === "low" ? false : get().deepInspectorOpen,
    }),

  toggleSyncMode: () => {
    const next: SyncMode = get().syncMode === "guest" ? "local-vault" : "guest";
    if (typeof window !== "undefined") {
      try {
        if (next === "local-vault") {
          const { activeScene, paramValues } = get();
          window.localStorage.setItem(
            WORKSPACE_SYNC_KEY,
            encodeScenePermalink(activeScene, paramValues)
          );
        } else {
          window.localStorage.removeItem(WORKSPACE_SYNC_KEY);
        }
      } catch {
        // Ignore storage errors
      }
    }
    set({ syncMode: next });
  },

  toggleRail: () => set((state) => ({ railOpen: !state.railOpen })),
  setMobileNavOpen: (open) => set({ mobileNavOpen: open }),
  setExploreOpen: (open) => set({ exploreOpen: open, mobileNavOpen: false }),
  setCommunityOpen: (open) => set({ communityOpen: open, mobileNavOpen: false }),
  restoreFromHash: (hash) => {
    const decoded = decodeScenePermalink(hash);
    if (decoded) {
      set({
        activeScene: decoded.report.scene,
        report: decoded.report,
        paramValues: decoded.params,
        promptFeedback: null,
        activeHighlight: null,
        customCoachPrompt: null,
      });
      return true;
    }
    const presetMatch = hash.match(/preset=([a-z0-9-]+)/i);
    if (presetMatch && presetMatch[1]) {
      get().selectPreset(presetMatch[1]);
      return true;
    }
    return false;
  },
  setDeepInspectorOpen: (open) => set({ deepInspectorOpen: open }),
  toggleHighContrastStage: () =>
    set((state) => ({ highContrastStage: !state.highContrastStage })),
  toggleNeuroTypography: () =>
    set((state) => ({ neuroTypography: !state.neuroTypography })),
  toggleSonify: () => set((state) => ({ sonifyEnabled: !state.sonifyEnabled })),
  setA11yDrawerOpen: (open) => set({ a11yDrawerOpen: open, mobileNavOpen: false }),
  setBreathingActive: (active) =>
    set({ breathingActive: active, calmNudgeVisible: active ? false : get().calmNudgeVisible }),
  dismissCalmNudge: () => set({ calmNudgeVisible: false }),
  setLocale: (locale) => set({ locale }),
  setActiveHighlight: (targetId) => set({ activeHighlight: targetId }),
  setLiveReadout: (readout) => set({ liveReadout: readout }),
  setFps: (fps) => set({ fps }),

  triggerShareFeedback: () => {
    const { activeScene, paramValues } = get();
    const irHash = encodeScenePermalink(activeScene, paramValues);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${irHash}`);
      const fullUrl = `${window.location.origin}${window.location.pathname}#${irHash}`;
      if (navigator.clipboard) {
        navigator.clipboard.writeText(fullUrl).catch(() => undefined);
      }
    }
    void publishCommunityLab(activeScene, paramValues);
    set({ shareNotice: "Shared & copied" });
    setTimeout(() => {
      set({ shareNotice: null });
    }, 2400);
  },
}));
