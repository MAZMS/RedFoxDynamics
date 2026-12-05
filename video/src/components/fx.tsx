import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C, alpha } from "../theme";
import { MONO, SANS } from "../fonts";
import { EASE, lerp } from "./anim";

/** Summed, decaying camera shake from a list of impacts. Deterministic per frame. */
export function shakeAt(frame: number, hits: { at: number; amp: number; dur: number }[]) {
  let x = 0, y = 0, r = 0;
  for (const h of hits) {
    const t = frame - h.at;
    if (t < 0 || t >= h.dur) continue;
    const k = h.amp * (1 - t / h.dur) ** 2;
    x += (random(`sx-${h.at}-${frame}`) - 0.5) * 2 * k;
    y += (random(`sy-${h.at}-${frame}`) - 0.5) * 2 * k;
    r += (random(`sr-${h.at}-${frame}`) - 0.5) * 0.08 * k;
  }
  return { x, y, r };
}

/** Full-frame color flash that decays over `dur` frames. */
export const Flashes: React.FC<{ hits: { at: number; color: string; peak: number; dur: number }[] }> = ({ hits }) => {
  const frame = useCurrentFrame();
  const live = hits.find((h) => frame >= h.at && frame < h.at + h.dur);
  if (!live) return null;
  const o = lerp(frame, [live.at, live.at + live.dur], [live.peak, 0]);
  return <AbsoluteFill style={{ background: live.color, opacity: o, mixBlendMode: "screen", pointerEvents: "none" }} />;
};

/** Expanding ring from a point, for impacts and lock-ons. Coordinates are in the parent's space. */
export const Shockwave: React.FC<{ at: number; x: number; y: number; size?: number; color?: string; dur?: number }> = ({
  at,
  x,
  y,
  size = 900,
  color = C.accent,
  dur = 26,
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > dur) return null;
  const p = EASE(t / dur);
  const d = size * p;
  return (
    <div
      style={{
        position: "absolute",
        left: x - d / 2,
        top: y - d / 2,
        width: d,
        height: d,
        borderRadius: "50%",
        border: `${Math.max(1, 10 * (1 - p))}px solid ${color}`,
        opacity: 1 - p,
        boxShadow: `0 0 ${40 * (1 - p)}px ${alpha(color, 0.6)}`,
        pointerEvents: "none",
      }}
    />
  );
};

/** A rubber stamp that slams down onto whatever it overlays. */
export const Stamp: React.FC<{
  at: number;
  text: string;
  color?: string;
  size?: number;
  rotate?: number;
  style?: React.CSSProperties;
}> = ({ at, text, color = C.accent, size = 64, rotate = -8, style }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0) return null;
  const p = lerp(t, [0, 6], [0, 1], (x) => x * x);
  const scale = 2.6 - 1.6 * p;
  return (
    <div
      style={{
        position: "absolute",
        pointerEvents: "none",
        transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${scale})`,
        opacity: lerp(t, [0, 3], [0, 1]),
        ...style,
      }}
    >
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: size,
          letterSpacing: "0.04em",
          lineHeight: 1,
          color,
          padding: `${size * 0.18}px ${size * 0.32}px`,
          border: `${Math.max(3, size * 0.07)}px solid ${color}`,
          borderRadius: size * 0.12,
          outline: `${Math.max(1, size * 0.025)}px solid ${alpha(color, 0.6)}`,
          outlineOffset: size * 0.06,
          background: alpha(color, 0.1),
          whiteSpace: "nowrap",
          textShadow: `0 0 ${size * 0.3}px ${alpha(color, 0.5)}`,
          boxShadow: `0 0 ${size * 0.6}px ${alpha(color, 0.25)}`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

/** Damage-number style label that pops and floats up, e.g. "DELETED" where a spam email hits. */
export const FloatLabel: React.FC<{ at: number; x: number; y: number; text: string; color?: string; size?: number }> = ({
  at,
  x,
  y,
  text,
  color = C.bad,
  size = 18,
}) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  if (t < 0 || t > 26) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        top: y - t * 2.2,
        transform: `translate(-50%, -50%) scale(${lerp(t, [0, 4], [1.6, 1])})`,
        opacity: lerp(t, [0, 3, 18, 26], [0, 1, 1, 0]),
        fontFamily: MONO,
        fontWeight: 700,
        fontSize: size,
        letterSpacing: "0.1em",
        color,
        textShadow: `0 0 12px ${alpha(color, 0.6)}`,
        whiteSpace: "nowrap",
        pointerEvents: "none",
      }}
    >
      {text}
    </div>
  );
};
