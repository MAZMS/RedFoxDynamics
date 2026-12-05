export const C = {
  bg: "#050505",
  surface: "#0E0E10",
  surface2: "#141417",
  line: "#222226",
  lineStrong: "#2E2E34",
  fg: "#F5F5F5",
  muted: "#8A8A93",
  dim: "#55555D",
  accent: "#E84C1E",
  ok: "#22C55E",
  /** Muted red for "broken outbound" telemetry in the opening. Never used as brand accent. */
  bad: "#B9493D",
} as const;

/** Crisp, overshoot-free spring used for every entrance. */
export const SPRING = { damping: 200 } as const;

export const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};
