import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { C, alpha } from "../theme";
import { MONO, SANS } from "../fonts";
import { Background } from "../components/Background";
import { FoxMark } from "../components/FoxMark";
import { KineticWords } from "../components/Kinetic";
import { Shockwave } from "../components/fx";
import { EASE, EASE_IN_OUT, enterAt, lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { CUES, clipWords, local } from "../cues";

const TAG = "SIGNAL-FIRST GTM INTELLIGENCE";
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>-_#";

function decode(text: string, frame: number, start: number, perFrame = 1.8) {
  const solved = Math.floor((frame - start) * perFrame);
  if (solved < 0) return "";
  return text
    .split("")
    .map((ch, i) => {
      if (ch === " " || i < solved) return ch;
      if (i > solved + 6) return "";
      return GLYPHS[Math.floor(random(`g-${i}-${Math.floor(frame / 2)}`) * GLYPHS.length)];
    })
    .join("");
}

/** Targeting reticle that tightens onto the center during the riser. */
const Reticle: React.FC<{ lockAt: number; cx: number; cy: number }> = ({ lockAt, cx, cy }) => {
  const frame = useCurrentFrame();
  if (frame >= lockAt + 2) return null;
  const p = lerp(frame, [0, lockAt], [0, 1], EASE_IN_OUT);
  const gap = 560 - 470 * p;
  const ring = 520 - 400 * p;
  const color = p > 0.85 ? C.accent : alpha(C.fg, 0.55);
  const len = 900;
  const seg = (style: React.CSSProperties) => <div style={{ position: "absolute", background: color, ...style }} />;
  return (
    <>
      {seg({ left: cx - gap - len, top: cy, width: len, height: 1.5 })}
      {seg({ left: cx + gap, top: cy, width: len, height: 1.5 })}
      {seg({ left: cx, top: cy - gap - len, width: 1.5, height: len })}
      {seg({ left: cx, top: cy + gap, width: 1.5, height: len })}
      <div
        style={{
          position: "absolute",
          left: cx - ring,
          top: cy - ring,
          width: ring * 2,
          height: ring * 2,
          borderRadius: "50%",
          border: `1.5px dashed ${color}`,
          transform: `rotate(${frame * 3}deg)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          left: cx + ring * 0.72,
          top: cy - ring * 0.72 - 30,
          fontFamily: MONO,
          fontSize: 16,
          letterSpacing: "0.18em",
          color,
          whiteSpace: "nowrap",
        }}
      >
        ACQUIRING {Math.round(p * 100)}%
      </div>
    </>
  );
};

/** Embers drifting up after the lock-on. Deterministic. */
const Embers: React.FC<{ from: number; width: number; height: number }> = ({ from, width, height }) => {
  const frame = useCurrentFrame();
  if (frame < from) return null;
  return (
    <>
      {Array.from({ length: 46 }).map((_, i) => {
        const t = frame - from;
        const speed = 1.2 + random(`es-${i}`) * 2.6;
        const x = random(`ex-${i}`) * width + Math.sin((t + i * 13) / 20) * 14;
        const y = height * (0.55 + random(`ey-${i}`) * 0.5) - t * speed;
        const s = 2 + random(`ez-${i}`) * 3;
        const o = lerp(t, [0, 10], [0, 1]) * (0.3 + 0.7 * Math.abs(Math.sin((t + i * 7) / 9)));
        return (
          <div
            key={i}
            style={{ position: "absolute", left: x, top: y, width: s, height: s, borderRadius: "50%", background: C.accent, opacity: o * 0.7, boxShadow: `0 0 8px ${C.accent}` }}
          />
        );
      })}
    </>
  );
};

/** 400–600f. Reticle locks on → the chevron slams in on the drop → "It doesn't spray. It hunts." */
export const Scene02_Reveal: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical, width, height } = useLayout();
  const lockAt = local("reveal", CUES.lockOn);
  const cx = width / 2;
  const cy = height * (vertical ? 0.36 : 0.36);

  const markP = lerp(frame, [lockAt - 4, lockAt + 6], [0, 1], EASE);
  const markScale = lerp(frame, [lockAt - 2, lockAt + 4, lockAt + 14], [1.6, 0.94, 1], EASE);
  const glow = lerp(frame, [lockAt, lockAt + 6, lockAt + 50], [0, 40, 14]);
  const wordAt = local("reveal", CUES.wordmark);
  const w = enterAt(frame, fps, wordAt - 2, 12);
  const tagAt = local("reveal", CUES.tagline);
  const t = enterAt(frame, fps, tagAt - 4, 16);
  const push = lerp(frame, [lockAt, 200], [1, 1.05]);

  const words = clipWords("n06");
  const fallback = [516, 524, 535, 564, 571];
  const at = (i: number) => local("reveal", words[i]?.start ?? fallback[i]);

  return (
    <AbsoluteFill>
      <Background grid={frame >= lockAt} />
      <Reticle lockAt={lockAt} cx={cx} cy={cy} />
      <Embers from={lockAt} width={width} height={height} />
      <Shockwave at={lockAt} x={cx} y={cy} size={Math.max(width, height) * 1.2} />
      <AbsoluteFill style={{ transform: `scale(${push})` }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: cy - (vertical ? 125 : 105), display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div style={{ transform: `scale(${markScale})`, opacity: markP }}>
            <FoxMark height={vertical ? 250 : 210} progress={markP} strokeWidth={4.5} glow={glow} />
          </div>
          <div
            style={{
              marginTop: vertical ? 64 : 54,
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: vertical ? 66 : 70,
              letterSpacing: "0.26em",
              marginRight: "-0.26em",
              opacity: w,
              transform: `scale(${1.35 - 0.35 * w})`,
              filter: w < 1 ? `blur(${(1 - w) * 10}px)` : undefined,
              whiteSpace: "nowrap",
              color: C.fg,
            }}
          >
            REDFOX <span style={{ color: C.muted }}>DYNAMICS</span>
          </div>
          <div style={{ marginTop: vertical ? 30 : 26, display: "flex", alignItems: "center", gap: 22, opacity: t }}>
            <span style={{ width: 64 * t, height: 1, background: C.lineStrong }} />
            <span style={{ fontFamily: MONO, fontSize: vertical ? 24 : 22, letterSpacing: "0.32em", color: C.muted, minWidth: vertical ? 690 : 640, textAlign: "center" }}>
              {decode(TAG, frame, tagAt)}
            </span>
            <span style={{ width: 64 * t, height: 1, background: C.lineStrong }} />
          </div>
          <div style={{ marginTop: vertical ? 90 : 64, display: "flex", flexDirection: vertical ? "column" : "row", alignItems: "center", gap: vertical ? 8 : 28 }}>
            <KineticWords
              size={vertical ? 80 : 72}
              color={C.muted}
              words={[
                { text: "It", at: at(0) },
                { text: "doesn't", at: at(1) },
                { text: "spray.", at: at(2) },
              ]}
            />
            <KineticWords
              size={vertical ? 80 : 72}
              words={[
                { text: "It", at: at(3) },
                { text: "hunts.", at: at(4), color: C.accent },
              ]}
            />
          </div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
