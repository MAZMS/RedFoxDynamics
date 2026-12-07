import React from "react";
import { AbsoluteFill, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { MONO, SANS } from "../fonts";
import { alpha } from "../theme";
import { lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { S } from "./theme";

/**
 * Where things go. Each scene is "copy" (a few big keywords) plus "art" (a 900x700 drawing):
 * side by side in 16:9, stacked in 9:16. Both stay clear of the chapter bar and the captions.
 */
export function useStage() {
  const L = useLayout();
  const v = L.vertical;
  return {
    ...L,
    top: v ? 270 : 120,
    bottom: v ? 1370 : 890,
    art: v ? { x: 540, y: 650, s: 1.02 } : { x: 1340, y: 505, s: 1 },
    copy: v ? { left: 70, width: 940, top: 1050, height: 320 } : { left: 120, width: 720, top: 150, height: 710 },
  };
}

/** The 900x700 art box. Children use its coordinates in both aspect ratios. */
export const Art: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { art } = useStage();
  return (
    <div style={{ position: "absolute", left: art.x - 450, top: art.y - 350, width: 900, height: 700, transform: `scale(${art.s})` }}>
      {children}
    </div>
  );
};

/** Shows its children between two scene-local frames, with a short fade at both ends. */
export const Shot: React.FC<{ from: number; to: number; fade?: number; children: React.ReactNode }> = ({ from, to, fade = 7, children }) => {
  const f = useCurrentFrame();
  if (f < from || f >= to) return null;
  const o = lerp(f, [from, from + fade, to - fade, to], [0, 1, 1, 0]);
  return <div style={{ position: "absolute", inset: 0, opacity: o }}>{children}</div>;
};

/** Springs its children in at `at`; fades them out at `out` if given. */
export const Pop: React.FC<{
  at: number;
  out?: number;
  y?: number;
  from?: number;
  dur?: number;
  style?: React.CSSProperties;
  children: React.ReactNode;
}> = ({ at, out, y = 18, from = 0.94, dur = 14, style, children }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (f < at) return null;
  const p = spring({ frame: f - at, fps, config: { damping: 200 }, durationInFrames: dur });
  const o = out === undefined ? 1 : lerp(f, [out - 6, out], [1, 0]);
  if (o <= 0) return null;
  return <div style={{ ...style, opacity: p * o, transform: `${style?.transform ?? ""} translateY(${(1 - p) * y}px) scale(${from + (1 - from) * p})` }}>{children}</div>;
};

export const Mono: React.FC<{ size?: number; color?: string; spacing?: string; style?: React.CSSProperties; children: React.ReactNode }> = ({
  size = 18,
  color = S.muted,
  spacing = "0.18em",
  style,
  children,
}) => (
  <div style={{ fontFamily: MONO, fontSize: size, fontWeight: 500, letterSpacing: spacing, color, textTransform: "uppercase", whiteSpace: "nowrap", ...style }}>{children}</div>
);

export const Card: React.FC<{ style?: React.CSSProperties; tone?: string; children?: React.ReactNode }> = ({ style, tone = S.line, children }) => (
  <div style={{ background: S.surface, border: `1.5px solid ${tone}`, borderRadius: 18, ...style }}>{children}</div>
);

export type CopyLine = { t: string; at: number; color?: string };
export type CopyPage = { label?: string; size?: number; lines: CopyLine[] };

/**
 * The scene's big keywords. Each page replaces the previous one when its first line lands, and each
 * line slams in on its narration cue. Captions carry the full sentences; this is the headline.
 */
export const Copy: React.FC<{ pages: CopyPage[]; end: number }> = ({ pages, end }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical, copy } = useStage();
  return (
    <>
      {pages.map((page, i) => {
        const from = page.lines[0].at;
        const to = i + 1 < pages.length ? pages[i + 1].lines[0].at - 3 : end;
        if (f < from - 2 || f >= to) return null;
        const o = lerp(f, [to - 6, to], [1, 0]);
        const size = page.size ?? (vertical ? 78 : 88);
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: copy.left,
              top: copy.top,
              width: copy.width,
              height: copy.height,
              display: "flex",
              flexDirection: "column",
              justifyContent: vertical ? "flex-start" : "center",
              alignItems: vertical ? "center" : "flex-start",
              textAlign: vertical ? "center" : "left",
              opacity: o,
            }}
          >
            {page.label && (
              <Mono size={vertical ? 22 : 19} color={S.dim} style={{ marginBottom: vertical ? 14 : 22, opacity: lerp(f, [from - 2, from + 6], [0, 1]) }}>
                {page.label}
              </Mono>
            )}
            {page.lines.map((l, j) => {
              const p = spring({ frame: f - l.at, fps, config: { damping: 200 }, durationInFrames: 10 });
              return (
                <div
                  key={j}
                  style={{
                    fontFamily: SANS,
                    fontWeight: 800,
                    fontSize: size,
                    lineHeight: 1.02,
                    letterSpacing: "-0.035em",
                    textTransform: "uppercase",
                    color: l.color ?? S.fg,
                    opacity: f < l.at ? 0 : p,
                    transform: `translateY(${(1 - p) * 0.25}em)`,
                    filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined,
                    marginBottom: "0.12em",
                  }}
                >
                  {l.t}
                </div>
              );
            })}
          </div>
        );
      })}
    </>
  );
};

/**
 * Public-safe mode. When on, nothing that identifies Z beyond the name "Z" is drawn: no private notes,
 * no account handles, no client details. Cuts made for posting wrap themselves in <Safe.Provider value>.
 */
export const Safe = React.createContext(false);
export const useSafe = () => React.useContext(Safe);

/**
 * A page from Z's own notes, shown as a card: the page's title, where and when it is from, and the
 * words themselves. Everything inside one of these is quoted from Z's Notion, not written for the film.
 */
export const Note: React.FC<{ title: string; meta: string; width?: number; size?: number; style?: React.CSSProperties; children: React.ReactNode }> = ({
  title,
  meta,
  width = 420,
  size = 26,
  style,
  children,
}) => {
  // Private notes never appear in a public-safe cut.
  if (useSafe()) return null;
  return (
  <div style={{ width, background: "#14151B", border: `1.5px solid ${S.lineStrong}`, borderRadius: 14, padding: "18px 22px 20px", boxShadow: "0 18px 50px rgba(0,0,0,0.55)", ...style }}>
    <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "baseline", columnGap: 16, rowGap: 4, marginBottom: 12, overflow: "hidden" }}>
      <Mono size={Math.round(size * 0.58)} color={S.gold} spacing="0.12em">{title}</Mono>
      <Mono size={Math.round(size * 0.5)} color={S.dim} spacing="0.1em">{meta}</Mono>
    </div>
    <div style={{ fontFamily: SANS, fontSize: size, fontWeight: 500, lineHeight: 1.36, letterSpacing: "-0.01em", color: S.fg }}>{children}</div>
  </div>
  );
};

/** Every scene sits on this: the film's dark ground, a quick fade from black, and a mood tint. */
export const Ground: React.FC<{ duration: number; tint?: string; strength?: number; children: React.ReactNode }> = ({ duration, tint = S.cold, strength = 0.1, children }) => {
  const f = useCurrentFrame();
  const o = lerp(f, [0, 9, duration - 7, duration], [0, 1, 1, 0]);
  const line = alpha("#FFFFFF", 0.022);
  return (
    <AbsoluteFill style={{ background: S.bg, opacity: o }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 60% at 50% 42%, ${alpha(tint, strength)} 0%, transparent 70%)` }} />
      <AbsoluteFill
        style={{
          backgroundImage: `linear-gradient(${line} 1px, transparent 1px), linear-gradient(90deg, ${line} 1px, transparent 1px)`,
          backgroundSize: "80px 80px",
          backgroundPosition: `0px ${-f * 0.18}px`,
          maskImage: "radial-gradient(ellipse 80% 70% at 50% 50%, black 10%, transparent 100%)",
          WebkitMaskImage: "radial-gradient(ellipse 80% 70% at 50% 50%, black 10%, transparent 100%)",
        }}
      />
      {children}
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 55%, rgba(0,0,0,0.6) 100%)", pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};

/** A rubber stamp slammed onto the art (art-box coordinates). */
export const Slam: React.FC<{ at: number; x: number; y: number; text: string; color?: string; size?: number; rotate?: number; out?: number }> = ({
  at,
  x,
  y,
  text,
  color = S.gold,
  size = 60,
  rotate = -7,
  out,
}) => {
  const f = useCurrentFrame();
  const t = f - at;
  if (t < 0) return null;
  const p = lerp(t, [0, 6], [0, 1], (v) => v * v);
  const o = lerp(t, [0, 3], [0, 1]) * (out === undefined ? 1 : lerp(f, [out - 6, out], [1, 0]));
  return (
    <div style={{ position: "absolute", left: x, top: y, transform: `translate(-50%, -50%) rotate(${rotate}deg) scale(${2.4 - 1.4 * p})`, opacity: o, pointerEvents: "none" }}>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: size,
          letterSpacing: "0.05em",
          lineHeight: 1,
          color,
          padding: `${size * 0.2}px ${size * 0.34}px`,
          border: `${Math.max(3, size * 0.07)}px solid ${color}`,
          borderRadius: size * 0.14,
          background: alpha(S.bg, 0.82),
          whiteSpace: "nowrap",
          boxShadow: `0 0 ${size * 0.7}px ${alpha(color, 0.3)}`,
        }}
      >
        {text}
      </div>
    </div>
  );
};
