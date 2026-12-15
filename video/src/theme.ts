/**
 * LucidField Launch Film Design System Tokens
 * Grounded in BRAND_SYSTEM.md and the core LucidField studio palette.
 */
export const FPS = 30;
export const WIDTH = 1920;
export const HEIGHT = 1080;

export const C = {
  // World A: Anodized Obsidian (hooks, architecture, sovereign title & finale)
  obsidian: "#0A0D13",
  obsidianRaised: "#121722",
  obsidianPanel: "#161C29",
  obsidianLine: "rgba(237, 241, 247, 0.11)",
  obsidianLineStrong: "rgba(237, 241, 247, 0.22)",
  titanium: "#EDF1F7",
  titaniumMuted: "#94A3B8",
  titaniumSubtle: "#64748B",

  // World B: Studio Alabaster (DESIGN-gemini.md exact product shell tokens)
  alabaster: "#FAF9F9",
  white: "#FFFFFF",
  chip: "#F2F0F0",
  graphite: "#1F1F1F",
  inkBlack: "#000000",
  inkMuted: "#444746",
  inkQuiet: "#737373",
  alabasterLine: "rgba(15, 23, 42, 0.08)",

  // Single Disciplined Accent Ramp + Okabe-Ito Scientific Semantics
  cobalt: "#0B57D0",
  cobaltBright: "#2570F0",
  cobaltPill: "#9DD2FF",
  cobaltGlow: "#C2E2FD",
  teal: "#0F766E",
  tealBright: "#14B8A6",
  amber: "#D97706",
  crimson: "#E11D48",
} as const;

export const TYPE = {
  display: '"Space Grotesk", "Plus Jakarta Sans", system-ui, sans-serif',
  sans: '"Plus Jakarta Sans", system-ui, sans-serif',
  mono: '"JetBrains Mono", ui-monospace, monospace',
} as const;

export const SAFE = {
  x: 96,
  top: 64,
  bottom: 136, // Reserve clean lower band for frame-fitted CC captions!
} as const;
