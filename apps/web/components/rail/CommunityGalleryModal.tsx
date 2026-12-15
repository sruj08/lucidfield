"use client";

import { useEffect, useState } from "react";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import {
  type CommunityLabEntry,
  fetchCommunityLabs,
  getInitialCommunityLabs,
} from "../../lib/momenClient";

interface CommunityGalleryModalProps {
  open: boolean;
  onClose: () => void;
  onLoadHash: (irHash: string) => void;
}

export function CommunityGalleryModal({
  open,
  onClose,
  onLoadHash,
}: CommunityGalleryModalProps) {
  const [query, setQuery] = useState("");
  const [labs, setLabs] = useState<CommunityLabEntry[]>(() => getInitialCommunityLabs());
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!open) return;
    let active = true;
    // Populate synchronously from local/starter labs first so zero-wall gallery opens in 0ms
    if (!query.trim()) {
      setLabs(getInitialCommunityLabs());
    }
    fetchCommunityLabs(query)
      .then((rows) => {
        if (active) {
          setLabs(rows);
          setLoading(false);
        }
      })
      .catch(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [open, query]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Community 3D STEM labs gallery"
      data-testid="community-gallery-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/25 backdrop-blur-xs p-4"
      onClick={onClose}
    >
      <div
        className="apple-sheet-panel w-full max-w-[760px] max-h-[84dvh] overflow-y-auto overscroll-contain rounded-[32px] bg-[#ffffff] shadow-gemini-l2 p-6 sm:p-7 space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-[24px] leading-[32px] font-[360] tracking-[-0.016em] text-[#1f1f1f]">
              Community 3D Labs
            </h2>
            <p className="text-[13.5px] leading-[21px] text-[#444746]">
              Powered by Momen Guest GraphQL + lossless offline #ir= permalinks (zero login wall).
            </p>
          </div>
          <button
            type="button"
            aria-label="Close community gallery"
            onClick={onClose}
            className="apple-pill w-9 h-9 rounded-full flex items-center justify-center text-[#595959] hover:bg-[#f2f0f0] shrink-0"
          >
            <XMarkIcon className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-2.5 rounded-full bg-[#faf9f9] px-4 h-11 focus-within:ring-2 focus-within:ring-[#0b57d0]/25">
          <MagnifyingGlassIcon className="w-4 h-4 text-[#595959] shrink-0" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search community labs by course or concept..."
            aria-label="Search community labs"
            data-testid="community-search-input"
            className="flex-1 bg-transparent text-[14px] leading-[20px] text-[#1f1f1f] outline-none placeholder:text-[#595959]"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-[12px] font-[500] text-[#0b57d0] px-2 py-0.5 rounded-full hover:bg-[#f2f0f0]"
            >
              Clear
            </button>
          ) : null}
        </div>

        {loading ? (
          <div
            data-testid="gallery-loading-skeleton"
            className="grid grid-cols-1 sm:grid-cols-2 gap-3.5"
            aria-label="Loading community labs"
          >
            {[0, 1, 2, 3].map((idx) => (
              <div
                key={idx}
                className="rounded-[24px] bg-[#faf9f9] p-4.5 space-y-2.5 animate-pulse"
              >
                <div className="h-3.5 w-24 rounded-full bg-[#eae7e7]" />
                <div className="h-4 w-44 rounded-full bg-[#eae7e7]" />
                <div className="h-3.5 w-full rounded-full bg-[#eae7e7]" />
              </div>
            ))}
          </div>
        ) : labs.length === 0 ? (
          <div
            data-testid="empty-search-state"
            className="rounded-[24px] bg-[#faf9f9] py-10 px-6 text-center space-y-3"
          >
            <p className="text-[15px] leading-[22px] font-[500] text-[#1f1f1f]">
              No community labs match &ldquo;{query}&rdquo;
            </p>
            <p className="text-[13.5px] leading-[20px] text-[#444746]">
              Try searching for Linear Algebra, Calculus III, Curl, Fourier, or Chirality.
            </p>
            <button
              type="button"
              onClick={() => setQuery("")}
              className="apple-pill inline-flex items-center justify-center h-9 px-4 rounded-full bg-[#9dd2ff] hover:bg-[#8ec9fc] text-[#000000] text-[13.5px] font-[520]"
            >
              Reset search filter
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {labs.map((lab) => (
              <button
                key={lab.id}
                type="button"
                onClick={() => {
                  onLoadHash(lab.irHash);
                  onClose();
                }}
                className="apple-card-btn rounded-[24px] bg-[#faf9f9] hover:bg-[#f2f0f0] p-4.5 text-left space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-[12px] leading-[17px] text-[#0b57d0] font-[540] type-micro-label">
                  <span>{lab.courseTag}</span>
                  <span className="text-[#595959] font-[420]">
                    {lab.source === "momen" ? "Momen Cloud" : "Local Guest"}
                  </span>
                </div>
                <div className="text-[15.5px] leading-[22px] font-[540] text-[#1f1f1f]">
                  {lab.title}
                </div>
                <p className="text-[13px] leading-[20px] text-[#444746] line-clamp-2">
                  {lab.summary}
                </p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
