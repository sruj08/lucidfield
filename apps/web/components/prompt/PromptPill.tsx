"use client";

import { useRef, useState } from "react";
import { Button } from "@heroui/react";
import {
  ArrowRightIcon,
  ChevronDownIcon,
  ExclamationCircleIcon,
  GlobeAltIcon,
  InformationCircleIcon,
  PlusIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";
import { UNIVERSITY_COURSE_CHIPS } from "@lucidfield/core";
import type { PromptFeedback } from "../../lib/studioStore";

interface PromptPillProps {
  value: string;
  isCompiling: boolean;
  feedback: PromptFeedback | null;
  onChange: (val: string) => void;
  onClearFeedback: () => void;
  onSubmit: (query: string, image?: { base64: string; name: string }) => void;
  onQuickChip: (query: string) => void;
}

const QUICK_PROMPTS = [
  { label: "z = sin(x) * cos(y)", query: "z = sin(x) * cos(y)" },
];

export function PromptPill({
  value,
  isCompiling,
  feedback,
  onChange,
  onClearFeedback,
  onSubmit,
  onQuickChip,
}: PromptPillProps) {
  const [modeLabel, setModeLabel] = useState<"Auto" | "Exact AST">("Auto");
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textInputRef = useRef<HTMLInputElement | null>(null);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(value);
  };

  const handleImagePick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2_000_000) {
      onSubmit("x".repeat(1005)); // Triggers gentle length/size guard if oversized
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const base64 = typeof reader.result === "string" ? reader.result : "";
      if (base64) {
        onSubmit(value || file.name.replace(/\.[^.]+$/, ""), { base64, name: file.name });
      }
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const nearLimit = value.length > 820;

  return (
    <div className="relative w-full max-w-[660px] mx-auto">
      {/* DESIGN-gemini.md glow-backdrop: radial sky-blue halo peaking at #c2e2fd strictly in main area */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -inset-x-16 -top-6 -bottom-10 -z-10 rounded-full opacity-90 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 50% 56%, #c2e2fd 0%, #f6f9fc 56%, rgba(250, 249, 249, 0) 100%)",
        }}
      />

      {/* DESIGN-gemini.md input-prompt: 660px x 64px, rounded-[32px], #ffffff, Level 2 shadow */}
      <form
        onSubmit={handleFormSubmit}
        role="search"
        aria-label="Compile any STEM equation or concept into 3D"
        className="flex items-center w-full h-[64px] rounded-[32px] bg-[#ffffff] shadow-gemini-l2 pl-3 sm:pl-4 pr-2.5 sm:pr-3.5 gap-1.5 sm:gap-2 transition-shadow duration-150 focus-within:ring-2 focus-within:ring-[#0b57d0]/25"
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="sr-only"
          aria-label="Upload notebook or lecture slide photo"
          onChange={handleImagePick}
        />
        <button
          type="button"
          aria-label="Upload slide or notebook photo"
          onClick={() => fileInputRef.current?.click()}
          className="apple-pill flex items-center justify-center w-9 h-9 rounded-full text-[#595959] hover:bg-[#f2f0f0] shrink-0"
        >
          <PlusIcon className="w-5 h-5" aria-hidden="true" />
        </button>

        <input
          ref={textInputRef}
          type="text"
          value={value}
          maxLength={1200}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Paste an equation (z = sin(x)*cos(y)), concept, or syllabus..."
          aria-label="Equation or STEM concept prompt"
          data-testid="prompt-input"
          className="flex-1 min-w-0 bg-transparent text-[15px] sm:text-[16.5px] leading-[24px] font-[400] text-[#1f1f1f] placeholder:text-[#595959] outline-none"
        />

        {value.length > 0 ? (
          <button
            type="button"
            aria-label="Clear prompt input"
            onClick={() => {
              onChange("");
              onClearFeedback();
              textInputRef.current?.focus();
            }}
            className="apple-pill flex items-center justify-center w-7 h-7 rounded-full text-[#595959] hover:bg-[#f2f0f0] shrink-0"
          >
            <XMarkIcon className="w-4 h-4" aria-hidden="true" />
          </button>
        ) : null}

        {nearLimit ? (
          <span
            aria-live="polite"
            className={`hidden sm:inline text-[11.5px] tabular-nums shrink-0 ${
              value.length > 1000 ? "text-[#b91c1c] font-[540]" : "text-[#595959]"
            }`}
          >
            {value.length}/1000
          </span>
        ) : null}

        <button
          type="button"
          onClick={() => setModeLabel((m) => (m === "Auto" ? "Exact AST" : "Auto"))}
          className="apple-pill hidden sm:inline-flex items-center gap-1 rounded-full h-9 px-3.5 text-[13.5px] leading-[20px] font-[500] text-[#444746] hover:bg-[#f2f0f0] shrink-0"
        >
          <span>{modeLabel}</span>
          <ChevronDownIcon className="w-3.5 h-3.5" aria-hidden="true" />
        </button>

        <Button
          type="submit"
          isDisabled={isCompiling}
          data-testid="prompt-submit-btn"
          className="apple-pill rounded-full h-10 px-4 bg-[#9dd2ff] hover:bg-[#8ec9fc] text-[#000000] text-[14px] leading-[20px] font-[520] shrink-0"
        >
          <span className="inline-grid">
            <span
              aria-hidden={isCompiling}
              className={
                isCompiling
                  ? "invisible col-start-1 row-start-1 inline-flex items-center gap-1.5"
                  : "col-start-1 row-start-1 inline-flex items-center gap-1.5"
              }
            >
              Compile
              <ArrowRightIcon className="w-4 h-4" aria-hidden="true" />
            </span>
            <span
              aria-hidden={!isCompiling}
              className={
                isCompiling ? "col-start-1 row-start-1" : "invisible col-start-1 row-start-1"
              }
            >
              Compiling…
            </span>
          </span>
        </Button>
      </form>

      {/* Safe Inline Validation / Guidance Banner for Empty, Long, or Malformed Inputs */}
      {feedback ? (
        <div
          role="status"
          data-testid="prompt-feedback-banner"
          className={`mt-2.5 rounded-[18px] px-4 py-2.5 flex flex-wrap items-center justify-between gap-2 text-left text-[13px] leading-[19px] shadow-gemini-l1 ${
            feedback.tone === "error"
              ? "bg-[#fef2f2] text-[#991b1b]"
              : feedback.tone === "warning"
                ? "bg-[#fffbeb] text-[#92400e]"
                : "bg-[#ffffff] text-[#1f1f1f]"
          }`}
        >
          <span className="inline-flex items-center gap-2">
            {feedback.tone === "error" || feedback.tone === "warning" ? (
              <ExclamationCircleIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <InformationCircleIcon className="w-4 h-4 text-[#0b57d0] shrink-0" aria-hidden="true" />
            )}
            <span>{feedback.message}</span>
          </span>

          <span className="inline-flex items-center gap-2 ml-auto">
            {feedback.suggestionQuery ? (
              <button
                type="button"
                onClick={() => onQuickChip(feedback.suggestionQuery!)}
                className="apple-pill rounded-full bg-[#f2f0f0] hover:bg-[#e6e3e3] text-[#000000] px-2.5 py-0.5 text-[12px] font-[540]"
              >
                Try example
              </button>
            ) : null}
            <button
              type="button"
              aria-label="Dismiss prompt notice"
              onClick={onClearFeedback}
              className="text-[12px] font-[500] underline underline-offset-2 opacity-80 hover:opacity-100"
            >
              Dismiss
            </button>
          </span>
        </div>
      ) : null}

      {/* Calm 1-Click University Course URL Chips (MIT OCW / OpenStax / LibreTexts via Anakin) */}
      <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
        {UNIVERSITY_COURSE_CHIPS.map((chip) => (
          <button
            key={chip.id}
            type="button"
            data-testid={`course-chip-${chip.id}`}
            onClick={() => onQuickChip(chip.url)}
            className="apple-pill inline-flex items-center gap-1.5 rounded-full h-7.5 px-3.5 bg-[#f2f0f0] hover:bg-[#eae7e7] text-[#000000] text-[12.5px] leading-[18px] font-[430]"
          >
            <GlobeAltIcon className="w-3.5 h-3.5 text-[#0b57d0] shrink-0" aria-hidden="true" />
            <span>{chip.label}</span>
          </button>
        ))}
        {QUICK_PROMPTS.map((item) => (
          <button
            key={item.label}
            type="button"
            onClick={() => onQuickChip(item.query)}
            className="apple-pill rounded-full h-7.5 px-3.5 bg-[#f2f0f0] hover:bg-[#eae7e7] text-[#000000] text-[12.5px] leading-[18px] font-[430]"
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
}
