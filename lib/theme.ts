// Recharts needs concrete colour values, so the chart palette lives here and
// globals.css mirrors the surface tokens. Change both together.
//
// ponytail: these are chosen to read on BOTH the dark and light themes rather
// than switching per theme, because Recharts reads them once at render and a
// data-theme flip does not re-render the tree. Grid/axis stay mid-grey (legible
// either way); accent + forecast pop on both. Swap to a runtime CSS-var read
// only if per-theme chart tuning ever matters.

export const COLORS = {
  bg: "#0b0a10",
  surface: "#131019",
  border: "rgba(150,140,165,0.22)",
  ink: "#f4f1f9",
  muted: "#8b8498",
  accent: "#ff3d80",
  forecast: "#2bb5a6",
  green: "#4fce6f",
  amber: "#e0a340",
  red: "#ff6a5e",
  blue: "#5aa2e6",
} as const;
