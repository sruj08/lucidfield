import React from "react";
import { Img, interpolate, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { CLAMP, EASE_IO } from "../anim";
import { C, TYPE } from "../theme";

export type CamKey = { f: number; x: number; y: number; z: number };

function evalCam(keys: CamKey[], f: number): { x: number; y: number; z: number } {
  if (!keys.length) return { x: 0.5, y: 0.5, z: 1 };
  if (f <= keys[0].f) return { x: keys[0].x, y: keys[0].y, z: keys[0].z };
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i];
    const b = keys[i + 1];
    if (f <= b.f) {
      const t = interpolate(f, [a.f, b.f], [0, 1], { ...CLAMP, easing: EASE_IO });
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        z: a.z + (b.z - a.z) * t,
      };
    }
  }
  const last = keys[keys.length - 1];
  return { x: last.x, y: last.y, z: last.z };
}

/**
 * Hardware-staged browser viewport framing REAL LucidField captures (2x PNGs or live WebGL2 MP4s).
 * Follows Zelios LangEase / Tome framing + Apple nested radius math.
 */
export const WindowStage: React.FC<{
  src: string;
  kind: "image" | "video";
  url?: string;
  browser?: "chrome" | "firefox";
  width?: number;
  height?: number;
  cam?: CamKey[];
  playbackRate?: number;
  badge?: string;
  badgeColor?: string;
  darkChrome?: boolean;
  style?: React.CSSProperties;
}> = ({
  src,
  kind,
  url = "lucidfield.vercel.app",
  browser = "chrome",
  width = 1440,
  height = 810,
  cam,
  playbackRate = 1,
  badge,
  badgeColor = C.cobalt,
  darkChrome = false,
  style,
}) => {
  const f = useCurrentFrame();
  const c = cam ? evalCam(cam, f) : { x: 0.5, y: 0.5, z: 1 };
  const barH = 38;
  // Enforce exact 16:9 viewport height so 1440x810 real captures NEVER crop top/bottom ascenders
  const innerH = Math.round((width * 9) / 16);
  const totalH = innerH + barH;
  // Clamp pan translation so zoomed content stays inside the viewport cleanly
  const maxTx = (width * (c.z - 1)) / 2;
  const maxTy = (innerH * (c.z - 1)) / 2;
  const tx = Math.max(-maxTx, Math.min(maxTx, (0.5 - c.x) * width * (c.z - 1)));
  const ty = Math.max(-maxTy, Math.min(maxTy, (0.5 - c.y) * innerH * (c.z - 1)));

  return (
    <div
      style={{
        width,
        height: totalH,
        borderRadius: 22,
        overflow: "hidden",
        backgroundColor: darkChrome ? C.obsidianRaised : C.white,
        border: darkChrome ? `1px solid ${C.obsidianLineStrong}` : `1px solid rgba(15, 23, 42, 0.10)`,
        boxShadow: darkChrome
          ? "0 36px 90px rgba(0, 0, 0, 0.62), 0 4px 16px rgba(0,0,0,0.35)"
          : "0 32px 84px rgba(15, 23, 42, 0.14), 0 4px 14px rgba(15, 23, 42, 0.06)",
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      {/* Clean browser bar */}
      <div
        style={{
          height: barH,
          flexShrink: 0,
          backgroundColor: darkChrome ? "#141A26" : "#F6F6F7",
          borderBottom: darkChrome ? `1px solid ${C.obsidianLine}` : "1px solid rgba(15,23,42,0.07)",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "0 18px",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ width: 11, height: 11, borderRadius: 99, backgroundColor: "#E5E7EB", border: "1px solid rgba(0,0,0,0.08)" }} />
          <span style={{ width: 11, height: 11, borderRadius: 99, backgroundColor: "#E5E7EB", border: "1px solid rgba(0,0,0,0.08)" }} />
          <span style={{ width: 11, height: 11, borderRadius: 99, backgroundColor: "#E5E7EB", border: "1px solid rgba(0,0,0,0.08)" }} />
          {browser === "firefox" && (
            <div style={{ display: "flex", alignItems: "center", gap: 7, marginLeft: 12 }}>
              <Img src={staticFile("brand/sponsors/firefox.svg")} style={{ width: 20, height: 20 }} />
              <span
                style={{
                  fontFamily: TYPE.sans,
                  fontSize: 13,
                  fontWeight: 600,
                  color: darkChrome ? C.titanium : C.graphite,
                }}
              >
                Mozilla Firefox · WebGL2 60 FPS
              </span>
            </div>
          )}
        </div>

        {/* Address pill */}
        <div
          style={{
            height: 28,
            padding: "0 18px",
            borderRadius: 999,
            backgroundColor: darkChrome ? "rgba(255,255,255,0.06)" : C.white,
            border: darkChrome ? `1px solid ${C.obsidianLine}` : "1px solid rgba(15,23,42,0.08)",
            display: "flex",
            alignItems: "center",
            gap: 8,
            fontFamily: TYPE.mono,
            fontSize: 13,
            color: darkChrome ? C.titaniumMuted : C.inkMuted,
          }}
        >
          <span style={{ width: 7, height: 7, borderRadius: 99, backgroundColor: C.tealBright }} />
          <span>https://{url}</span>
        </div>

        {/* Right live badge */}
        <div style={{ minWidth: 120, display: "flex", justifyContent: "flex-end" }}>
          {badge && (
            <span
              style={{
                padding: "4px 12px",
                borderRadius: 999,
                backgroundColor: darkChrome ? "rgba(37,112,240,0.18)" : "rgba(11,87,208,0.08)",
                color: darkChrome ? C.cobaltPill : badgeColor,
                fontFamily: TYPE.mono,
                fontSize: 12,
                fontWeight: 600,
              }}
            >
              {badge}
            </span>
          )}
        </div>
      </div>

      {/* Real app viewport */}
      <div style={{ position: "relative", width: "100%", height: innerH, overflow: "hidden", backgroundColor: C.alabaster }}>
        <div
          style={{
            width: "100%",
            height: "100%",
            transform: `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, 0) scale(${c.z.toFixed(4)})`,
            transformOrigin: "50% 50%",
          }}
        >
          {kind === "video" ? (
            <OffthreadVideo
              src={staticFile(src)}
              muted
              playbackRate={playbackRate}
              style={{ width: "100%", height: "100%", objectFit: "contain", backgroundColor: C.alabaster }}
            />
          ) : (
            <Img src={staticFile(src)} style={{ width: "100%", height: "100%", objectFit: "contain", backgroundColor: C.alabaster }} />
          )}
        </div>
      </div>
    </div>
  );
};
