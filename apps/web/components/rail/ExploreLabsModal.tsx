"use client";

import { useMemo, useState } from "react";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { CANONICAL_STEM_PRESETS } from "@lucidfield/core";

interface ExploreLabsModalProps {
  open: boolean;
  activeSceneId: string;
  onClose: () => void;
  onSelectPreset: (id: string) => void;
}

const COURSE_FILTERS = [
  "All",
  "Linear Algebra",
  "Calculus III",
  "Electromagnetism",
  "Waves & Signals",
  "Organic Chemistry",
] as const;

export function ExploreLabsModal({
  open,
  activeSceneId,
  onClose,
  onSelectPreset,
}: ExploreLabsModalProps) {
  const [search, setSearch] = useState("");
  const [courseFilter, setCourseFilter] = useState<string>("All");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CANONICAL_STEM_PRESETS.filter((p) => {
      const matchesCourse = courseFilter === "All" || p.courseTag === courseFilter;
      const matchesQuery =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q) ||
        p.courseTag.toLowerCase().includes(q);
      return matchesCourse && matchesQuery;
    });
  }, [search, courseFilter]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Explore all 15 verified STEM labs"
      data-testid="explore-labs-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="apple-sheet-panel w-full max-w-[820px] max-h-[85dvh] overflow-y-auto overscroll-contain rounded-[32px] bg-[#ffffff] shadow-gemini-l2 p-6 sm:p-7 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <img
              src="/brand/monolith-alabaster.jpg"
              alt="LucidField CNC alabaster architectural monolith"
              width={88}
              height={52}
              loading="lazy"
              className="hidden sm:block w-[88px] h-[52px] rounded-[14px] object-cover shadow-gemini-l1 shrink-0"
            />
            <div className="space-y-1">
              <h2 className="text-[24px] sm:text-[26px] leading-[34px] font-[360] tracking-[-0.016em] text-[#1f1f1f]">
                15 Verified STEM Concept Labs
              </h2>
              <p className="text-[13.5px] leading-[21px] text-[#444746]">
                Every lab is audited post-hoc by our deterministic mathematical invariant verifier.
              </p>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close lab explorer"
            onClick={onClose}
            className="apple-pill w-9 h-9 rounded-full flex items-center justify-center text-[#595959] hover:bg-[#f2f0f0] shrink-0"
          >
            <XMarkIcon className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Search & Course Tag Filter Strip */}
        <div className="space-y-3">
          <div className="flex items-center gap-2.5 rounded-full bg-[#faf9f9] px-4 h-11 focus-within:ring-2 focus-within:ring-[#0b57d0]/25">
            <MagnifyingGlassIcon className="w-4 h-4 text-[#595959] shrink-0" aria-hidden="true" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter 15 canonical labs by topic, equation, or course..."
              aria-label="Filter 15 canonical STEM labs"
              data-testid="explore-search-input"
              className="flex-1 bg-transparent text-[14px] leading-[20px] text-[#1f1f1f] outline-none placeholder:text-[#595959]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by STEM course">
            {COURSE_FILTERS.map((tag) => {
              const active = courseFilter === tag;
              return (
                <button
                  key={tag}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setCourseFilter(tag)}
                  className={`apple-pill h-7.5 px-3 rounded-full text-[12.5px] leading-[18px] ${
                    active
                      ? "bg-[#9dd2ff] text-[#000000] font-[540]"
                      : "bg-[#f2f0f0] hover:bg-[#eae7e7] text-[#1f1f1f] font-[430]"
                  }`}
                >
                  {tag}
                </button>
              );
            })}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div
            data-testid="explore-empty-state"
            className="rounded-[24px] bg-[#faf9f9] py-10 px-6 text-center space-y-3"
          >
            <p className="text-[15px] leading-[22px] font-[500] text-[#1f1f1f]">
              No canonical labs match your current filter
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCourseFilter("All");
              }}
              className="apple-pill inline-flex items-center justify-center h-9 px-4 rounded-full bg-[#9dd2ff] hover:bg-[#8ec9fc] text-[#000000] text-[13.5px] font-[520]"
            >
              Show all 15 labs
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
            {filtered.map((preset) => {
              const isCurrent = preset.id === activeSceneId;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => onSelectPreset(preset.id)}
                  className={`apple-card-btn rounded-[24px] p-4.5 text-left space-y-2 ${
                    isCurrent ? "bg-[#c2e2fd]/55" : "bg-[#faf9f9] hover:bg-[#f2f0f0]"
                  }`}
                >
                  <div className="text-[12px] leading-[17px] font-[540] type-micro-label text-[#0b57d0]">
                    {preset.courseTag}
                  </div>
                  <div className="text-[15px] leading-[21px] font-[540] text-[#1f1f1f]">
                    {preset.title}
                  </div>
                  <p className="text-[13px] leading-[20px] text-[#444746] line-clamp-2">
                    {preset.summary}
                  </p>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
