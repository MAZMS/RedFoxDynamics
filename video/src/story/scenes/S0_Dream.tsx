import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { MONO, SANS } from "../../fonts";
import { alpha } from "../../theme";
import { EASE, lerp } from "../../components/anim";
import { useLayout } from "../../components/layout";
import { Plate } from "../components/Plate";
import { Icon } from "../icons";
import { Note } from "../kit";
import { S } from "../theme";
import { SCENES, at, endOf } from "../timeline";

const D = SCENES.dream.duration;

/** The film opens on six facts, one per beat, before the dream fades up. All true on 2026-12-08. */
const HOOK_END = 84;
const HOOK: { n: string; t: string; fox?: boolean }[] = [
  { n: "19", t: "years old" },
  { n: "4", t: "homes" },
  { n: "45", t: "repositories" },
  { n: "14,818", t: "contributions this year" },
  { n: "0", t: "employees" },
  { n: "1", t: "army", fox: true },
];

const B = {
  best: at("d2", "best"),
  mark: at("d3", "mark"),
  seeing: at("d3", "seeing", 0, "end"),
  big: at("d3", "big"),
  wake: at("d4", "wake"),
  kid: at("d4", "kid"),
  city: at("d4", "city"),
  again: at("d4", "Again"),
  title: endOf("d4") + 16,
};

/** A person, reduced to a head and shoulders. */
export const Figure: React.FC<{ h: number; color: string; glow?: number; fill?: number }> = ({ h, color, glow = 0, fill = 0.12 }) => (
  <svg viewBox="0 0 40 100" height={h} width={h * 0.4} overflow="visible" style={{ display: "block", filter: glow > 0 ? `drop-shadow(0 0 ${glow}px ${alpha(color, 0.75)})` : undefined }}>
    <circle cx={20} cy={14} r={11} fill={alpha(color, fill)} stroke={color} strokeWidth={2} />
    <path d="M3 100C3 58 8 34 20 34C32 34 37 58 37 100Z" fill={alpha(color, fill)} stroke={color} strokeWidth={2} strokeLinejoin="round" />
  </svg>
);

/** The Redfox chevron's four corners, as stars. Same geometry as the real mark (68x76). */
export const MARK_PTS: [number, number][] = [[4, 4], [34, 26.5], [64, 4], [34, 70]];

export const StarMark: React.FC<{ height: number; draw: number; color?: string; glow?: number }> = ({ height, draw, color = "#E9E4FF", glow = 14 }) => (
  <svg viewBox="0 0 68 76" height={height} width={(height * 68) / 76} fill="none" overflow="visible" style={{ filter: `drop-shadow(0 0 ${glow}px ${alpha(color, 0.8)})` }}>
    <path d="M4 4L34 26.5L64 4L34 70Z" stroke={color} strokeWidth={0.9} strokeLinejoin="miter" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - draw} opacity={0.85} />
    {MARK_PTS.map(([x, y], i) => (
      <circle key={i} cx={x} cy={y} r={1.9} fill={color} opacity={draw > i * 0.22 ? 1 : 0} />
    ))}
  </svg>
);

/**
 * Cold open. The dream: Z as the best version of themself, and a mark in the sky (the chevron that
 * becomes the Redfox logo two and a half minutes later). Then the hard cut awake, and the title.
 */
export const S0_Dream: React.FC = () => {
  const f = useCurrentFrame();
  const { vertical, width, height } = useLayout();
  const cx = width / 2;
  const groundY = vertical ? 1180 : 820;
  const bestH = vertical ? 520 : 440;
  const kidH = vertical ? 150 : 128;
  const bestX = cx + (vertical ? 110 : 150);
  const awake = f >= B.wake;
  const title = f >= B.title;

  const dreamIn = lerp(f, [HOOK_END, HOOK_END + 30], [0, 1]);
  const hook = Math.min(HOOK.length - 1, Math.floor((f - 4) / 13));
  const best = lerp(f, [B.best - 4, B.best + 26], [0, 1], EASE);
  const draw = lerp(f, [B.mark, B.seeing + 6], [0, 1]);
  const swell = lerp(f, [B.big, B.wake], [0, 1]);
  const markH = (vertical ? 270 : 210) * (1 + swell * 0.18);
  const push = 1 + lerp(f, [HOOK_END, B.wake], [0, 0.07]);

  return (
    <AbsoluteFill style={{ background: S.bg }}>
      {!awake && (
        <AbsoluteFill style={{ opacity: dreamIn, transform: `scale(${push})` }}>
          <Plate name="dream" from={HOOK_END} to={B.wake + 1} opacity={0.8} rate={0.5} fade={1} />
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 75% 65% at 50% 38%, ${alpha(S.dream, 0.34)} 0%, ${alpha("#1B1440", 0.5)} 45%, transparent 78%)` }} />
          {Array.from({ length: 90 }, (_, i) => {
            const x = random(`sx${i}`) * width;
            const y = random(`sy${i}`) * height * 0.86;
            const tw = 0.35 + 0.65 * Math.abs(Math.sin(f * 0.035 + i * 1.7));
            const r = 1 + random(`sr${i}`) * 2;
            return <div key={i} style={{ position: "absolute", left: x, top: y - f * (0.05 + random(`sv${i}`) * 0.12), width: r, height: r, borderRadius: "50%", background: "#DAD2FF", opacity: tw * 0.7 }} />;
          })}
          {/* horizon */}
          <div style={{ position: "absolute", left: 0, right: 0, top: groundY, height: 1, background: `linear-gradient(90deg, transparent, ${alpha("#CFC6FF", 0.5)}, transparent)` }} />

          {/* the kid */}
          <div style={{ position: "absolute", left: cx - (vertical ? 250 : 380), top: groundY - kidH, transform: "translateX(-50%)", opacity: lerp(f, [HOOK_END + 8, HOOK_END + 30], [0, 0.9]) }}>
            <Figure h={kidH} color="#B9B2D9" />
          </div>

          {/* the best version, ahead and larger */}
          <div style={{ position: "absolute", left: bestX, top: groundY - bestH, transform: `translateX(-50%) translateY(${(1 - best) * 24}px)`, opacity: best }}>
            <Figure h={bestH} color={S.gold} glow={22 + 10 * Math.sin(f * 0.08)} fill={0.16} />
          </div>
          <div style={{ position: "absolute", left: bestX, top: groundY + 2, width: 520, height: 60, transform: "translateX(-50%)", background: `radial-gradient(ellipse at 50% 0%, ${alpha(S.gold, 0.35 * best)} 0%, transparent 70%)` }} />

          {/* the mark */}
          {f >= B.mark && (
            <div style={{ position: "absolute", left: bestX, top: groundY - bestH - markH - (vertical ? 80 : 36), transform: "translateX(-50%)", opacity: lerp(f, [B.mark, B.mark + 10], [0, 1]) }}>
              <StarMark height={markH} draw={draw} glow={14 + swell * 26 + 6 * Math.sin(f * 0.2)} />
            </div>
          )}
        </AbsoluteFill>
      )}

      {/* the hook: one fact per beat */}
      {f >= 4 && f < HOOK_END && hook >= 0 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
          <div key={hook} style={{ textAlign: "center", transform: `scale(${lerp((f - 4) % 13, [0, 3], [1.18, 1], EASE)})` }}>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 300 : 320, lineHeight: 0.9, letterSpacing: "-0.05em", color: HOOK[hook].fox ? S.fox : S.gold, fontVariantNumeric: "tabular-nums", textShadow: `0 0 80px ${alpha(HOOK[hook].fox ? S.fox : S.gold, 0.45)}` }}>{HOOK[hook].n}</div>
            <div style={{ fontFamily: MONO, fontSize: vertical ? 40 : 38, letterSpacing: "0.3em", color: S.fg, textTransform: "uppercase", marginTop: 26, paddingLeft: "0.3em" }}>{HOOK[hook].t}</div>
          </div>
        </AbsoluteFill>
      )}

      {/* what Z wrote down about that dream, years later */}
      {!awake && f >= B.best + 4 && (
        <div style={{ position: "absolute", left: vertical ? 60 : 110, top: vertical ? 290 : 150, opacity: lerp(f, [B.best + 4, B.best + 16, B.wake - 8, B.wake - 1], [0, 1, 1, 0]) }}>
          <Note title="My purpose" meta="Notion · Jul 2024" width={vertical ? 640 : 560} size={vertical ? 32 : 30}>
            “To become the best version of myself.”
          </Note>
        </div>
      )}

      {/* awake */}
      {awake && !title && (
        <AbsoluteFill>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 50% at 50% 50%, ${alpha(S.cold, 0.09)} 0%, transparent 70%)` }} />
          <div style={{ position: "absolute", left: cx, top: height / 2 + (vertical ? 40 : 30), transform: "translate(-50%, -50%)", display: "flex", alignItems: "flex-end", gap: vertical ? 56 : 110 }}>
            {[0, 1, 2, 3].map((i) => {
              const on = i === 0 ? f >= B.kid : f >= B.again + (i - 1) * 4;
              const pin = i === 0 ? f >= B.city : on;
              return (
                <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14, opacity: on ? (i === 0 ? 1 : 0.42) : 0 }}>
                  <div style={{ opacity: pin ? 1 : 0, transform: `translateY(${pin ? lerp(f, [i === 0 ? B.city : B.again + (i - 1) * 4, (i === 0 ? B.city : B.again + (i - 1) * 4) + 6], [-26, 0], EASE) : 0}px)` }}>
                    <Icon name="pin" size={vertical ? 84 : 84} color={S.cold} />
                  </div>
                  <Figure h={vertical ? 200 : 210} color={i === 0 ? S.fg : S.cold} />
                </div>
              );
            })}
          </div>
          <div style={{ position: "absolute", left: 0, right: 0, top: height / 2 + (vertical ? 250 : 230), textAlign: "center", fontFamily: MONO, fontSize: vertical ? 34 : 30, letterSpacing: "0.3em", color: S.dim, opacity: f >= B.again ? 1 : 0 }}>
            NEW CITY · AGAIN
          </div>
        </AbsoluteFill>
      )}

      {/* title */}
      {title && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: lerp(f, [B.title, B.title + 5, D - 8, D], [0, 1, 1, 0]) }}>
          <AbsoluteFill style={{ background: `radial-gradient(ellipse 45% 40% at 50% 48%, ${alpha(S.gold, 0.16)} 0%, transparent 70%)` }} />
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 430 : 380, lineHeight: 0.9, letterSpacing: "-0.05em", color: S.gold, transform: `scale(${lerp(f, [B.title, B.title + 12], [1.25, 1], EASE) + (f - B.title) * 0.0004})`, textShadow: `0 0 80px ${alpha(S.gold, 0.45)}` }}>
            Z
          </div>
          <div style={{ marginTop: vertical ? 40 : 28, fontFamily: MONO, fontSize: vertical ? 38 : 34, letterSpacing: "0.5em", color: S.fg, opacity: lerp(f, [B.title + 14, B.title + 26], [0, 1]), paddingLeft: "0.5em" }}>
            THE WRONG MAP
          </div>
          <div style={{ marginTop: 16, fontFamily: MONO, fontSize: vertical ? 24 : 21, letterSpacing: "0.3em", color: S.muted, opacity: lerp(f, [B.title + 24, B.title + 36], [0, 1]), paddingLeft: "0.3em" }}>
            AN ORIGIN STORY
          </div>
        </AbsoluteFill>
      )}

      {/* the cut awake */}
      <AbsoluteFill style={{ background: "#FFFFFF", opacity: lerp(f, [B.wake, B.wake + 1, B.wake + 7], [0, 0.85, 0]), pointerEvents: "none" }} />
    </AbsoluteFill>
  );
};
