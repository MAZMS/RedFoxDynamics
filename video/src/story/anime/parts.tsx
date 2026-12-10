import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { MONO, SANS } from "../../fonts";
import { alpha } from "../../theme";
import { FoxMark } from "../../components/FoxMark";
import { EASE_IN_OUT, enterAt, lerp } from "../../components/anim";
import { useLayout } from "../../components/layout";
import { S } from "../theme";

/*
 * The few things set in type or drawn in code over the anime footage, shared by the film and the
 * public-safe short. Each takes the frames it happens on, so either timeline can drive it.
 */

/** A soft dark edge behind type, so it reads over any picture. */
export const shadow = `0 2px 24px ${alpha(S.bg, 0.95)}, 0 0 4px ${alpha(S.bg, 0.8)}`;

const useMarkPlace = () => {
  const { vertical } = useLayout();
  const place: React.CSSProperties = { position: "absolute", left: 0, right: 0, top: vertical ? 520 : 250, display: "flex", flexDirection: "column", alignItems: "center", gap: 36 };
  return { place, size: vertical ? 330 : 300 };
};

/**
 * The mark Z kept seeing in the dream, in gold over the dream's sky. It is drawn here, never by the
 * image model, so it is the real Redfox mark. Draws from `from` to `drawn`, then swells until `to`.
 */
export const DreamMark: React.FC<{ from: number; drawn: number; to: number }> = ({ from, drawn, to }) => {
  const frame = useCurrentFrame();
  const { place, size } = useMarkPlace();
  if (frame < from - 2 || frame >= to) return null;
  return (
    <div style={{ ...place, opacity: lerp(frame, [to - 6, to], [1, 0]), transform: `scale(${lerp(frame, [drawn, to], [1, 1.22])})` }}>
      <FoxMark height={size} progress={lerp(frame, [from, drawn], [0, 1], EASE_IN_OUT)} strokeWidth={3} glow={30} color={S.gold} />
    </div>
  );
};

/** "It's the logo": the gold mark turns Redfox orange on frame `on`, and the name comes in under it. */
export const LogoMark: React.FC<{ from: number; to: number; on: number }> = ({ from, to, on }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const { place, size } = useMarkPlace();
  if (frame < from || frame >= to) return null;
  const lit = frame >= on;
  return (
    <div style={{ ...place, opacity: lerp(frame, [from, from + 8, to - 5, to], [0, 1, 1, 0]) }}>
      <FoxMark height={size} strokeWidth={lit ? 5 : 3} glow={lit ? 50 : 30} color={lit ? S.fox : S.gold} />
      <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: vertical ? 56 : 54, letterSpacing: "0.26em", marginRight: "-0.26em", color: S.fg, opacity: enterAt(frame, fps, on + 4, 14), textShadow: shadow, whiteSpace: "nowrap" }}>
        REDFOX <span style={{ color: S.muted }}>DYNAMICS</span>
      </div>
    </div>
  );
};

/** The giant gold "Z" that lands on frame `on`. `label` sits above it from `labelAt`. */
export const BigZ: React.FC<{ from: number; to: number; on: number; label?: string; labelAt?: number }> = ({ from, to, on, label, labelAt = from }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  if (frame < from || frame >= to) return null;
  const z = enterAt(frame, fps, on, 12);
  return (
    <div style={{ position: "absolute", left: 0, right: 0, top: vertical ? 620 : 250, display: "flex", flexDirection: "column", alignItems: "center", gap: 10, opacity: lerp(frame, [to - 6, to], [1, 0]) }}>
      {label && <div style={{ fontFamily: MONO, fontSize: vertical ? 30 : 28, letterSpacing: "0.34em", color: S.fg, opacity: enterAt(frame, fps, labelAt, 10), textShadow: shadow }}>{label}</div>}
      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 460 : 420, lineHeight: 1, color: S.gold, opacity: z, transform: `scale(${1.25 - 0.25 * z})`, textShadow: `0 0 80px ${alpha(S.gold, 0.45)}, ${shadow}` }}>Z</div>
    </div>
  );
};

/** The real mark and the address, at the end. */
export const Footer: React.FC<{ at: number }> = ({ at }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, opacity: enterAt(frame, fps, at, 16), fontFamily: MONO, fontSize: vertical ? 28 : 24, letterSpacing: "0.12em", color: S.fg, textShadow: shadow }}>
      <FoxMark height={vertical ? 34 : 30} strokeWidth={6} color={S.fox} />
      redfoxdynamics.tech
    </div>
  );
};

/** A soft vignette, in from black over `fadeIn` frames starting at `from`, and out to black at the end. */
export const Grade: React.FC<{ from: number; total: number; fadeIn?: number }> = ({ from, total, fadeIn = 14 }) => {
  const frame = useCurrentFrame();
  const black = Math.max(lerp(frame, [from, from + fadeIn], [1, 0]), lerp(frame, [total - 20, total - 2], [0, 1]));
  return (
    <>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at center, rgba(0,0,0,0) 58%, rgba(0,0,0,0.38) 100%)", pointerEvents: "none" }} />
      {black > 0 && <AbsoluteFill style={{ background: S.bg, opacity: black, pointerEvents: "none" }} />}
    </>
  );
};
