import React from "react";
import { Img, staticFile } from "remotion";
import { C, TYPE } from "../theme";

export type SponsorId =
  | "ryze"
  | "adaption"
  | "anakin"
  | "momen"
  | "codecrafters"
  | "mobbin"
  | "rise"
  | "firefox";

const SPONSORS: Record<SponsorId, { name: string; role: string; src: string; pad?: number; lightBg?: boolean }> = {
  ryze: { name: "Ryze Hacks", role: "Host Platform", src: "brand/sponsors/ryze.svg", pad: 0 },
  adaption: { name: "Adaption Labs", role: "Neuro-Symbolic IR", src: "brand/sponsors/adaption-svg-1.svg", pad: 5 },
  anakin: { name: "Anakin", role: "Live URL Ingest", src: "brand/sponsors/anakin-icon.png", pad: 2, lightBg: true },
  momen: { name: "Momen", role: "Headless GraphQL", src: "brand/sponsors/momen.png", pad: 3, lightBg: true },
  codecrafters: { name: "CodeCrafters", role: "Systems Craft", src: "brand/sponsors/codecrafters-0.svg", pad: 4 },
  mobbin: { name: "Mobbin", role: "Design Benchmark", src: "brand/sponsors/mobbin-2.svg", pad: 0 },
  rise: { name: "Rise Research", role: "Academic Rigor", src: "brand/sponsors/riseresearch-0.png", pad: 3, lightBg: true },
  firefox: { name: "Mozilla Firefox", role: "Open-Web 60 FPS", src: "brand/sponsors/firefox.svg", pad: 2 },
};

export const SponsorBadge: React.FC<{
  id: SponsorId;
  dark?: boolean;
  showRole?: boolean;
  compact?: boolean;
  large?: boolean;
  style?: React.CSSProperties;
}> = ({ id, dark = true, showRole = false, compact = false, large = false, style }) => {
  const item = SPONSORS[id];
  const iconSize = large ? 48 : compact ? 28 : 34;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: large ? 16 : compact ? 10 : 12,
        padding: large ? "16px 28px 16px 18px" : compact ? "8px 16px 8px 10px" : "10px 20px 10px 12px",
        borderRadius: large ? 22 : 999,
        backgroundColor: dark ? "rgba(237,241,247,0.08)" : C.white,
        border: dark ? `1.5px solid rgba(237,241,247,0.22)` : "1px solid rgba(15,23,42,0.09)",
        boxShadow: dark ? "0 12px 30px rgba(0,0,0,0.32)" : "0 6px 20px rgba(15,23,42,0.06)",
        ...style,
      }}
    >
      <div
        style={{
          width: iconSize,
          height: iconSize,
          borderRadius: large ? 14 : 999,
          overflow: "hidden",
          backgroundColor: item.lightBg ? "#FFFFFF" : "#182030",
          border: item.lightBg ? "1px solid rgba(255,255,255,0.75)" : "1px solid rgba(237,241,247,0.22)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: large ? (item.pad ?? 4) + 2 : item.pad ?? 4,
          flexShrink: 0,
        }}
      >
        <Img
          src={staticFile(item.src)}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "contain",
            filter: id === "rise" ? "contrast(1.3) brightness(0.9)" : undefined,
          }}
        />
      </div>
      <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.18 }}>
        <span
          style={{
            fontFamily: TYPE.sans,
            fontSize: large ? 23 : compact ? 15 : 17,
            fontWeight: 600,
            color: dark ? "#FFFFFF" : C.graphite,
            whiteSpace: "nowrap",
          }}
        >
          {item.name}
        </span>
        {showRole && (
          <span
            style={{
              fontFamily: TYPE.mono,
              fontSize: large ? 15 : 12,
              color: dark ? "#CBD5E1" : C.inkMuted,
              whiteSpace: "nowrap",
              marginTop: 3,
            }}
          >
            {item.role}
          </span>
        )}
      </div>
    </div>
  );
};
