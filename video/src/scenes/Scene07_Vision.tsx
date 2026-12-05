import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { C, alpha } from "../theme";
import { MONO, SANS } from "../fonts";
import { Background } from "../components/Background";
import { KineticWords } from "../components/Kinetic";
import { PulseDot } from "../components/PulseDot";
import { Stamp } from "../components/fx";
import { EASE_IN_OUT, enterAt, lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { CUES, clipWords, local } from "../cues";

const L = (cueGlobal: number) => local("vision", cueGlobal);
const GLYPHS = "█▓▒░#%&$@";

/** Text hidden under a black redaction bar that peels away (with a glitch) at `at`. */
const Redacted: React.FC<{ text: string; at: number; style?: React.CSSProperties }> = ({ text, at, style }) => {
  const frame = useCurrentFrame();
  const t = frame - at;
  const peel = lerp(t, [0, 9], [1, 0], EASE_IN_OUT);
  const scramble = t >= 0 && t < 6;
  const shown = scramble
    ? text
        .split("")
        .map((ch, i) => (ch === " " ? " " : random(`rd-${i}-${frame}`) > 0.5 ? GLYPHS[Math.floor(random(`rg-${i}-${frame}`) * GLYPHS.length)] : ch))
        .join("")
    : text;
  return (
    <span style={{ position: "relative", display: "inline-block", ...style }}>
      <span style={{ opacity: t < 0 ? 0 : 1 }}>{shown}</span>
      <span
        style={{
          position: "absolute",
          inset: "-2px -6px",
          background: "#000",
          border: `1px solid ${C.lineStrong}`,
          transform: `scaleX(${peel})`,
          transformOrigin: "right",
        }}
      />
    </span>
  );
};

const OpCard: React.FC<{ i: number; w: number; h: number; vertical: boolean }> = ({ i, w, h, vertical }) => {
  const frame = useCurrentFrame();
  const fs = vertical ? 1.06 : 1;
  const live = i === 0;
  const voiceAt = L(CUES.voice);
  const everythingAt = L(CUES.everything);
  const revealAt = i === 1 ? voiceAt : i === 2 ? everythingAt : -1;
  const lift = live ? 0 : lerp(frame, [revealAt, revealAt + 6, revealAt + 50], [0, 1, 0.4]);
  const border = live ? alpha(C.accent, 0.75) : `rgba(${46 + 40 * lift}, ${46 + 40 * lift}, ${52 + 40 * lift}, 1)`;
  const tag = live ? "LIVE" : i === 1 ? (frame >= voiceAt ? "NEXT" : "CLASSIFIED") : "CLASSIFIED";
  const titles = ["AI SDR ENGINE", "VOICE QUALIFICATION", "UNIFIED GTM OS"];
  return (
    <div
      style={{
        position: "relative",
        width: w,
        height: h,
        background: C.surface,
        border: `1px solid ${border}`,
        borderRadius: 16,
        padding: vertical ? "26px 32px" : "30px 32px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxShadow: live
          ? `0 0 0 1px ${alpha(C.accent, 0.2)}, 0 0 70px ${alpha(C.accent, 0.22)}, 0 40px 100px -30px rgba(0,0,0,0.9)`
          : "0 40px 100px -30px rgba(0,0,0,0.9)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: MONO, fontSize: 16 * fs, letterSpacing: "0.18em" }}>
        <span style={{ color: C.muted }}>OPERATION 0{i + 1}</span>
        <span style={{ display: "flex", alignItems: "center", gap: 10, color: live ? C.accent : tag === "NEXT" ? C.fg : C.dim }}>
          {live && <PulseDot size={8} />}[{tag}]
        </span>
      </div>
      <div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 38 * fs, letterSpacing: "-0.02em", color: live ? C.fg : "#D2D2D8" }}>
          {live ? titles[0] : <Redacted text={titles[i]} at={revealAt} />}
        </div>
        <div style={{ marginTop: 10, fontFamily: SANS, fontSize: 19 * fs, lineHeight: 1.45, color: C.muted }}>
          {i === 0 && "Signal → research → send → reply line. Running today."}
          {i === 1 && <Redacted text="Calls qualified by voice, then booked." at={revealAt + 10} />}
          {i === 2 && (
            <span style={{ fontFamily: MONO, fontSize: 15 * fs, letterSpacing: "0.16em", color: C.dim }}>
              ████ ███████ ████ · CLEARANCE REQUIRED
            </span>
          )}
        </div>
      </div>
      <div style={{ height: 3, borderRadius: 2, background: C.line, overflow: "hidden" }}>
        <div style={{ width: live ? "100%" : i === 1 ? "28%" : "6%", height: "100%", background: live ? C.accent : C.lineStrong }} />
      </div>
      {live && <Stamp at={L(CUES.missionOne)} text="MISSION COMPLETE" color={C.ok} size={vertical ? 46 : 40} rotate={-8} style={{ left: "60%", top: "58%" }} />}
    </div>
  );
};

/** 1902–2116f. Debrief: Operation 01 complete; the next operations declassify as they are named. */
export const Scene07_Vision: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical, height } = useLayout();

  const cardW = vertical ? 840 : 520;
  const cardH = vertical ? 250 : 320;
  const gap = vertical ? 54 : 80;
  const step = (vertical ? cardH : cardW) + gap;

  const pull = lerp(frame, [36, 100], [0, 1], EASE_IN_OUT);
  const zoom = vertical ? 1.25 : 1.85;
  const scale = zoom - (zoom - 1) * pull;
  const offset = step * (1 - pull);
  const tilt = 14 * (1 - pull) + 4;
  const label = enterAt(frame, fps, 96, 14);

  const engine = clipWords("n18").filter((w) => /^(one|engine)$/i.test(w.text.replace(/[^a-z]/gi, "")));
  const zero = clipWords("n19");
  const kinetic = [
    { text: "One", at: L(engine[0]?.start ?? 2016) },
    { text: "engine.", at: L(engine[1]?.start ?? 2021), breakAfter: vertical },
    { text: "Zero", at: L(zero[0]?.start ?? 2070) },
    { text: "tool", at: L(zero[1]?.start ?? 2087) },
    { text: "sprawl.", at: L(zero[2]?.start ?? 2096), color: C.accent },
  ];

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", top: vertical ? -200 : -90 }}>
        <div style={{ fontFamily: MONO, fontSize: vertical ? 20 : 17, letterSpacing: "0.24em", color: C.muted, marginBottom: vertical ? 40 : 52, opacity: label }}>
          OPERATIONS BOARD · REDFOX DYNAMICS
        </div>
        <div style={{ perspective: 2400 }}>
          <div
            style={{
              display: "flex",
              flexDirection: vertical ? "column" : "row",
              alignItems: "center",
              gap,
              position: "relative",
              transform: `rotateX(${tilt}deg) scale(${scale}) ${vertical ? `translateY(${offset}px)` : `translateX(${offset}px)`}`,
            }}
          >
            {[0, 1, 2].map((i) => (
              <OpCard key={i} i={i} w={cardW} h={cardH} vertical={vertical} />
            ))}
            {[0, 1].map((k) => {
              const p = lerp(frame, [40 + k * 14, 70 + k * 14], [0, 1], EASE_IN_OUT);
              const pos: React.CSSProperties = vertical
                ? { left: "50%", top: (k + 1) * cardH + k * gap, width: 1, height: gap * p }
                : { top: "50%", left: (k + 1) * cardW + k * gap, height: 1, width: gap * p };
              return <div key={k} style={{ position: "absolute", background: C.lineStrong, ...pos }} />;
            })}
          </div>
        </div>
      </AbsoluteFill>
      <div style={{ position: "absolute", left: 0, right: 0, top: vertical ? 1390 : height - 210, display: "flex", justifyContent: "center" }}>
        <KineticWords words={kinetic} size={vertical ? 84 : 76} />
      </div>
    </AbsoluteFill>
  );
};
