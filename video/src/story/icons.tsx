import React from "react";
import { SANS } from "../fonts";
import { alpha } from "../theme";
import { S } from "./theme";

/** Line icons drawn on a 24x24 grid. Everything is stroke-only so it matches the film's drawing style. */
const PATHS = {
  setSquare: ["M4 20H20L4 4Z", "M8 16H11.5L8 12.5Z"],
  cross: ["M9 4H15V9H20V15H15V20H9V15H4V9H9Z"],
  plane: ["M3 11.5L21 3L14.5 21L11 13.5Z", "M11 13.5L21 3"],
  store: ["M3 9.5L5 4H19L21 9.5", "M3 9.5H21", "M5 9.5V20H19V9.5", "M10 20V14H14V20"],
  candy: ["M8.5 12A3.5 3.5 0 1 0 15.5 12A3.5 3.5 0 1 0 8.5 12Z", "M8.5 12L3.5 8.5V15.5Z", "M15.5 12L20.5 8.5V15.5Z"],
  robot: ["M7 8H17V16H7Z", "M12 8V4.5", "M10 11.5H10.01", "M14 11.5H14.01", "M9 16V20", "M15 16V20", "M4.5 10.5V13.5", "M19.5 10.5V13.5"],
  laptop: ["M5 5H19V15H5Z", "M2.5 19H21.5", "M5 15L2.5 19", "M19 15L21.5 19"],
  medal: ["M12 9A5 5 0 1 0 12 19A5 5 0 1 0 12 9Z", "M9 9.5L6.5 3H10L12 7.5L14 3H17.5L15 9.5"],
  tomb: ["M6 21V10A6 6 0 0 1 18 10V21Z", "M3.5 21H20.5"],
  bulb: ["M9 17H15", "M10 20.5H14", "M9 17C9 14.5 6.5 13.5 6.5 10A5.5 5.5 0 0 1 17.5 10C17.5 13.5 15 14.5 15 17"],
  moon: ["M20 14.5A8.5 8.5 0 1 1 9.5 4A6.5 6.5 0 0 0 20 14.5Z"],
  play: ["M4 5H20V19H4Z", "M10 9L15.5 12L10 15Z"],
  cube: ["M12 3L20 7.5V16.5L12 21L4 16.5V7.5Z", "M4 7.5L12 12L20 7.5", "M12 12V21"],
  pad: ["M3 9A3 3 0 0 1 6 6H18A3 3 0 0 1 21 9V15A3 3 0 0 1 18 18H6A3 3 0 0 1 3 15Z", "M8 10V14", "M6 12H10", "M15.5 11H15.51", "M17.5 13.5H17.51"],
  code: ["M9 7L4 12L9 17", "M15 7L20 12L15 17"],
  note: ["M9 18V5.5L19 3.5V16", "M9 18A2.5 2.5 0 1 1 4 18A2.5 2.5 0 1 1 9 18Z", "M19 16A2.5 2.5 0 1 1 14 16A2.5 2.5 0 1 1 19 16Z"],
  bowl: ["M3 11H21A9 9 0 0 1 3 11Z", "M8 20.5H16", "M9 7.5C9 6 10.5 6 10.5 4.5", "M13.5 7.5C13.5 6 15 6 15 4.5"],
  check: ["M4.5 12.5L10 18L19.5 6.5"],
  x: ["M5.5 5.5L18.5 18.5", "M18.5 5.5L5.5 18.5"],
  arrow: ["M4 12H20", "M14 6L20 12L14 18"],
  book: ["M5 4H17A2 2 0 0 1 19 6V20H7A2 2 0 0 1 5 18Z", "M5 17.5A2 2 0 0 1 7 15.5H19"],
  pin: ["M12 21.5C12 21.5 5 15 5 10A7 7 0 0 1 19 10C19 15 12 21.5 12 21.5Z", "M12 7.5A2.5 2.5 0 1 0 12 12.5A2.5 2.5 0 1 0 12 7.5Z"],
  chip: ["M7 7H17V17H7Z", "M10 10H14V14H10Z", "M9 4V7", "M12 4V7", "M15 4V7", "M9 17V20", "M12 17V20", "M15 17V20", "M4 9H7", "M4 12H7", "M4 15H7", "M17 9H20", "M17 12H20", "M17 15H20"],
  drone: ["M9 10H15V14H9Z", "M9 10L6 7", "M15 10L18 7", "M9 14L6 17", "M15 14L18 17", "M3 6.5A2.5 2.5 0 1 0 8 6.5A2.5 2.5 0 1 0 3 6.5Z", "M16 6.5A2.5 2.5 0 1 0 21 6.5A2.5 2.5 0 1 0 16 6.5Z", "M3 17.5A2.5 2.5 0 1 0 8 17.5A2.5 2.5 0 1 0 3 17.5Z", "M16 17.5A2.5 2.5 0 1 0 21 17.5A2.5 2.5 0 1 0 16 17.5Z"],
  atom: ["M10.4 12A1.6 1.6 0 1 0 13.6 12A1.6 1.6 0 1 0 10.4 12Z", "M3 12A9 3.6 0 1 0 21 12A9 3.6 0 1 0 3 12Z", "M7.5 4.2A9 3.6 60 1 0 16.5 19.8A9 3.6 60 1 0 7.5 4.2Z", "M16.5 4.2A9 3.6 120 1 0 7.5 19.8A9 3.6 120 1 0 16.5 4.2Z"],
  dna: ["M8 3C8 8.5 16 7.5 16 12C16 16.5 8 15.5 8 21", "M16 3C16 8.5 8 7.5 8 12C8 16.5 16 15.5 16 21", "M9.3 6H14.7", "M9.3 18H14.7", "M10.5 12H13.5"],
  lock: ["M6 11H18V20H6Z", "M8.5 11V8A3.5 3.5 0 0 1 15.5 8V11", "M12 14.5V16.5"],
  heart: ["M12 20.5C12 20.5 3.5 15 3.5 9.2A4.4 4.4 0 0 1 12 7.2A4.4 4.4 0 0 1 20.5 9.2C20.5 15 12 20.5 12 20.5Z"],
  mail: ["M3 6H21V18H3Z", "M3 6.5L12 13L21 6.5"],
  star: ["M12 3L14.7 9L21 9.6L16.2 13.9L17.7 20.3L12 16.9L6.3 20.3L7.8 13.9L3 9.6L9.3 9Z"],
} as const;

export type IconName = keyof typeof PATHS;

export const Icon: React.FC<{ name: IconName; size?: number; color?: string; stroke?: number; style?: React.CSSProperties }> = ({
  name,
  size = 48,
  color = S.fg,
  stroke = 1.6,
  style,
}) => (
  <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={{ display: "block", flexShrink: 0, ...style }}>
    {PATHS[name].map((d, i) => (
      <path key={i} d={d} />
    ))}
  </svg>
);

/** A peso coin. The sign is drawn (a P with two bars) so it does not depend on a font having the glyph. */
export const Coin: React.FC<{ size?: number; color?: string; glow?: number; style?: React.CSSProperties }> = ({ size = 64, color = S.gold, glow = 0, style }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      border: `${Math.max(2, size * 0.055)}px solid ${color}`,
      background: alpha(color, 0.12),
      boxShadow: glow > 0 ? `0 0 ${glow}px ${alpha(color, 0.55)}, inset 0 0 ${size * 0.2}px ${alpha(color, 0.25)}` : `inset 0 0 ${size * 0.2}px ${alpha(color, 0.25)}`,
      position: "relative",
      flexShrink: 0,
      ...style,
    }}
  >
    <div style={{ position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 800, fontSize: size * 0.52, color, lineHeight: 1 }}>P</div>
    <div style={{ position: "absolute", left: size * 0.26, width: size * 0.4, top: size * 0.36, height: Math.max(1.5, size * 0.035), background: color }} />
    <div style={{ position: "absolute", left: size * 0.26, width: size * 0.4, top: size * 0.45, height: Math.max(1.5, size * 0.035), background: color }} />
  </div>
);
