"use client";

import { useState } from "react";
import { Button, Card, Chip } from "@heroui/react";
import {
  CheckBadgeIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  ExclamationTriangleIcon,
  HeartIcon,
  LightBulbIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";
import type { ConceptSceneIR, VerificationReport } from "@lucidfield/core";
import type { ArrivalMood } from "../../lib/studioStore";
import type { LiveReadout } from "../viewport/engineTypes";
import { LivingKatexStrip } from "./LivingKatexStrip";

interface InspectorPanelProps {
  scene: ConceptSceneIR;
  report: VerificationReport;
  paramValues: Record<string, number>;
  arrivalMood: ArrivalMood;
  deepInspectorOpen: boolean;
  activeHighlight: string | null;
  liveReadout: LiveReadout | null;
  customCoachPrompt: string | null;
  isCoaching: boolean;
  isCompiling?: boolean;
  calmNudgeVisible: boolean;
  onParamChange: (id: string, value: number) => void;
  onHighlight: (targetId: string | null) => void;
  onToggleDeepInspector: () => void;
  onRefreshCoach: () => void;
  onStartBreathing: () => void;
  onDismissCalmNudge: () => void;
}

export function InspectorPanel({
  scene,
  report,
  paramValues,
  arrivalMood,
  deepInspectorOpen,
  activeHighlight,
  liveReadout,
  customCoachPrompt,
  isCoaching,
  isCompiling = false,
  calmNudgeVisible,
  onParamChange,
  onHighlight,
  onToggleDeepInspector,
  onRefreshCoach,
  onStartBreathing,
  onDismissCalmNudge,
}: InspectorPanelProps) {
  const [hintVisible, setHintVisible] = useState(false);

  const isCalmReduced = arrivalMood === "rough" || arrivalMood === "low";
  const visibleParams =
    isCalmReduced && !deepInspectorOpen
      ? scene.parameters.filter((p) => p.isPrimary)
      : scene.parameters;

  const isVerifiedExact = report.tier === "VERIFIED_EXACT";
  const confPct = Math.round(report.calibratedConfidence * 100);

  return (
    <Card className="rounded-[28px] bg-[#ffffff] shadow-gemini-l1 border-0 p-6 flex flex-col justify-between gap-5">
      <div className="space-y-5">
        {/* Header: Post-Hoc Verifier Pill + Title + Relaxed Summary Prose */}
        <Card.Header className="p-0 flex flex-col gap-2.5">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <Chip
              size="sm"
              className={`rounded-full px-3 h-7 text-[12.5px] leading-[18px] font-[540] type-micro-label ${
                isVerifiedExact
                  ? "bg-[#e8f5ee] text-[#0f766e]"
                  : "bg-[#fef3c7] text-[#92400e]"
              }`}
              data-testid="verifier-badge"
            >
              <Chip.Label className="inline-flex items-center gap-1.5">
                {isVerifiedExact ? (
                  <CheckBadgeIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                ) : (
                  <ExclamationTriangleIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
                )}
                {report.badgeLabel} · {confPct}%
              </Chip.Label>
            </Chip>

            <span className="text-[12.5px] leading-[18px] text-[#595959] tabular-nums">
              {report.maxResidual < 1e-6
                ? "Residual < 1e-6"
                : `Residual ${report.maxResidual.toExponential(1)}`}
            </span>
          </div>

          <div className="space-y-1.5 pt-0.5">
            <Card.Title className="text-[18.5px] type-section-title font-[540] text-[#1f1f1f]">
              {scene.title}
            </Card.Title>
            <Card.Description className="text-[13.5px] type-body-prose font-[400] text-[#444746]">
              {scene.summary}
            </Card.Description>
          </div>
        </Card.Header>

        {/* Living Color-Linked KaTeX Strip + Socratic Card + Machined Sliders */}
        <Card.Content className="p-0 space-y-5">
          <LivingKatexStrip
            scene={scene}
            liveReadout={liveReadout}
            activeHighlight={activeHighlight}
            isCompiling={isCompiling}
            onHighlight={onHighlight}
          />

          {/* 55-Word Socratic Next-Step Card */}
          <div className="rounded-[20px] bg-[#faf9f9] px-4 py-3.5 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[12.5px] leading-[18px] font-[540] type-micro-label text-[#1f1f1f]">
                <LightBulbIcon className="w-4 h-4 text-[#0b57d0] shrink-0" aria-hidden="true" />
                One next step
              </span>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  disabled={isCoaching}
                  onClick={onRefreshCoach}
                  className="apple-pill text-[12.5px] leading-[18px] font-[500] text-[#444746] rounded-full px-2.5 py-0.5 hover:bg-[#eae7e7] disabled:opacity-50"
                >
                  {isCoaching ? "Guiding…" : "Coach"}
                </button>
                <button
                  type="button"
                  onClick={() => setHintVisible((v) => !v)}
                  className="apple-pill text-[12.5px] leading-[18px] font-[500] text-[#0b57d0] rounded-full px-2.5 py-0.5 hover:bg-[#eae7e7]"
                >
                  {hintVisible ? "Hide hint" : "Hint"}
                </button>
              </div>
            </div>
            <p className="text-[14px] leading-[22px] font-[400] text-[#1f1f1f]">
              {customCoachPrompt ?? scene.socraticSnagStep.oneNextActionPrompt}
            </p>
            {hintVisible ? (
              <p className="text-[13px] leading-[20px] text-[#444746] pt-1">
                {scene.socraticSnagStep.targetHint}
              </p>
            ) : null}
          </div>

          {/* Progressive Disclosure Parameter Sliders */}
          <div className="space-y-3.5">
            {visibleParams.map((param) => {
              const current = paramValues[param.id] ?? param.value;
              return (
                <div key={param.id} className="space-y-2">
                  <div className="flex items-center justify-between text-[13px] leading-[19px]">
                    <label
                      htmlFor={`param-${param.id}`}
                      className="font-[540] text-[#1f1f1f]"
                    >
                      {param.label}
                    </label>
                    <span
                      data-testid={`param-value-${param.id}`}
                      className="text-[#444746] font-[480] tabular-nums"
                    >
                      {param.symbol} = {current.toFixed(param.step >= 1 ? 0 : 2)}
                      {param.unit ?? ""}
                    </span>
                  </div>
                  <input
                    id={`param-${param.id}`}
                    type="range"
                    min={param.min}
                    max={param.max}
                    step={param.step}
                    value={current}
                    onChange={(e) => onParamChange(param.id, Number(e.target.value))}
                    className="apple-slider"
                  />
                </div>
              );
            })}
          </div>
        </Card.Content>
      </div>

      {/* Deep Inspector / Verifier Audit + 90s Somatic Breathing Reset */}
      <div className="pt-1 space-y-2.5">
        {calmNudgeVisible ? (
          <div
            data-testid="calm-nudge-banner"
            className="rounded-[20px] bg-[#c2e2fd]/45 px-4 py-3 flex items-center justify-between gap-3 text-[13px] leading-[19px] text-[#1f1f1f]"
          >
            <span>Tough night? Try a 90s breath reset before the next step.</span>
            <button
              type="button"
              onClick={onDismissCalmNudge}
              className="apple-pill text-[#0b57d0] font-[540] shrink-0 px-2 py-0.5 rounded-full hover:bg-white/60"
            >
              Later
            </button>
          </div>
        ) : null}

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="ghost"
            onPress={onToggleDeepInspector}
            className="apple-pill flex-1 rounded-full h-9 bg-[#f2f0f0] hover:bg-[#eae7e7] text-[#000000] text-[13px] leading-[18px] font-[500] justify-between px-4"
          >
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheckIcon className="w-4 h-4 text-[#0f766e]" aria-hidden="true" />
              {deepInspectorOpen ? "Hide audit" : "Verifier audit"}
            </span>
            {deepInspectorOpen ? (
              <ChevronUpIcon className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDownIcon className="w-4 h-4" aria-hidden="true" />
            )}
          </Button>

          <Button
            size="sm"
            variant="ghost"
            onPress={onStartBreathing}
            data-testid="start-breathing-btn"
            className="apple-pill rounded-full h-9 bg-[#f2f0f0] hover:bg-[#eae7e7] text-[#000000] text-[13px] leading-[18px] font-[500] px-4 inline-flex items-center gap-1.5"
          >
            <HeartIcon className="w-4 h-4 text-[#0b57d0]" aria-hidden="true" />
            <span>90s reset</span>
          </Button>
        </div>

        {deepInspectorOpen ? (
          <div className="rounded-[20px] bg-[#faf9f9] px-4 py-3.5 space-y-2.5 text-[12.5px] leading-[19px]">
            {report.checks.map((check) => (
              <div key={check.name} className="flex items-start justify-between gap-3">
                <span className="text-[#1f1f1f] font-[500]">{check.name}</span>
                <span className="text-[#0f766e] tabular-nums text-right">{check.detail}</span>
              </div>
            ))}
            {report.disclosures.length > 0 ? (
              <div className="pt-1.5 text-[#444746] space-y-1.5">
                {report.disclosures.map((d, idx) => (
                  <p key={idx}>• {d}</p>
                ))}
              </div>
            ) : null}
          </div>
        ) : null}
      </div>
    </Card>
  );
}
