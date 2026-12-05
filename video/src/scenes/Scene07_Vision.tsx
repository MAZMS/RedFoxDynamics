import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, alpha } from "../theme";
import { MONO, SANS } from "../fonts";
import { Background } from "../components/Background";
import { KineticWords } from "../components/Kinetic";
import { PulseDot } from "../components/PulseDot";
import { EASE_IN_OUT, enterAt, lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { CUES, clipWords, local } from "../cues";

const MOVES = [
  { n: "01", title: "AI SDR ENGINE", tag: "LIVE", body: "Signal → research → send → reply line. Running today." },
  { n: "02", title: "VOICE QUALIFICATION", tag: "NEXT", body: "Inbound and outbound calls, qualified by voice, then booked." },
  { n: "03", title: "UNIFIED GTM OS", tag: "FUTURE", body: "Signals, outreach, voice and CRM in one operating system." },
];

const MoveCard: React.FC<{ i: number; w: number; h: number; mention: number; vertical: boolean }> = ({ i, w, h, mention, vertical }) => {
  const frame = useCurrentFrame();
  const m = MOVES[i];
  const live = i === 0;
  const fs = vertical ? 1.08 : 1;
  // Cards 2 and 3 brighten briefly when the narration names them. Only Move 01 ever goes ember.
  const lift = live ? 0 : lerp(frame, [mention - 4, mention + 4, mention + 50], [0, 1, 0.35]);
  const border = live ? alpha(C.accent, 0.75) : `rgba(${46 + 30 * lift}, ${46 + 30 * lift}, ${52 + 30 * lift}, 1)`;
  return (
    <div
      style={{
        width: w,
        height: h,
        background: C.surface,
        border: `1px solid ${border}`,
        borderRadius: 16,
        padding: vertical ? "30px 34px" : "30px 32px",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        boxShadow: live
          ? `0 0 0 1px ${alpha(C.accent, 0.2)}, 0 0 70px ${alpha(C.accent, 0.22)}, 0 40px 100px -30px rgba(0,0,0,0.9)`
          : "0 40px 100px -30px rgba(0,0,0,0.9)",
        opacity: i === 2 ? 0.88 + 0.12 * lift : 1,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontFamily: MONO, fontSize: 16 * fs, letterSpacing: "0.18em" }}>
        <span style={{ color: C.muted }}>MOVE {m.n}</span>
        <span style={{ display: "flex", alignItems: "center", gap: 10, color: live ? C.accent : i === 1 ? C.muted : C.dim }}>
          {live && <PulseDot size={8} />}[{m.tag}]
        </span>
      </div>
      <div>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 36 * fs, letterSpacing: "-0.02em", color: live ? C.fg : "#C9C9CF" }}>{m.title}</div>
        <div style={{ marginTop: 10, fontFamily: SANS, fontSize: 19 * fs, lineHeight: 1.45, color: C.muted }}>{m.body}</div>
      </div>
      <div style={{ height: 3, borderRadius: 2, background: C.line, overflow: "hidden" }}>
        <div style={{ width: live ? "100%" : i === 1 ? "28%" : "6%", height: "100%", background: live ? C.accent : C.lineStrong }} />
      </div>
    </div>
  );
};

/** 1860–2100f. Camera pulls back from Move 01 to the full three-move system. */
export const Scene07_Vision: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical, safeBottom } = useLayout();

  const cardW = vertical ? 840 : 520;
  const cardH = vertical ? 250 : 310;
  const gap = vertical ? 64 : 90;
  const step = (vertical ? cardH : cardW) + gap;

  // Camera: hold close on Move 01 while it is named, then ease back to the whole grid.
  const pull = lerp(frame, [24, 96], [0, 1], EASE_IN_OUT);
  const zoom = vertical ? 1.22 : 1.95;
  const scale = zoom - (zoom - 1) * pull;
  const offset = step * (1 - pull); // card 1 sits one step before center
  const tilt = 14 * (1 - pull) + 4;
  const label = enterAt(frame, fps, 92, 16);

  const words = clipWords("s07").slice(-5);
  const fallback = [2006, 2014, 2038, 2051, 2059];
  const kinetic = ["One", "engine.", "Zero", "tool", "sprawl."].map((text, i) => ({
    text,
    at: local("vision", words[i]?.start ?? fallback[i]),
    breakAfter: vertical && i === 1,
  }));

  const mentions = [local("vision", CUES.move1), local("vision", CUES.move2), local("vision", CUES.move3)];

  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", top: vertical ? -150 : -70 }}>
        <div
          style={{
            fontFamily: MONO,
            fontSize: vertical ? 20 : 17,
            letterSpacing: "0.24em",
            color: C.dim,
            marginBottom: vertical ? 40 : 56,
            opacity: label,
          }}
        >
          REDFOX DYNAMICS · SYSTEM ARCHITECTURE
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
            {MOVES.map((_, i) => (
              <React.Fragment key={i}>
                <MoveCard i={i} w={cardW} h={cardH} mention={mentions[i]} vertical={vertical} />
              </React.Fragment>
            ))}
            {/* Connectors between cards */}
            {[0, 1].map((k) => {
              const p = lerp(frame, [40 + k * 14, 70 + k * 14], [0, 1], EASE_IN_OUT);
              const pos: React.CSSProperties = vertical
                ? { left: "50%", top: (k + 1) * cardH + k * gap, width: 1, height: gap * p }
                : { top: "50%", left: (k + 1) * cardW + k * gap, height: 1, width: gap * p };
              return (
                <React.Fragment key={k}>
                  <div style={{ position: "absolute", background: C.lineStrong, ...pos }} />
                  <div
                    style={{
                      position: "absolute",
                      width: 9,
                      height: 9,
                      borderRadius: "50%",
                      border: `1px solid ${C.lineStrong}`,
                      background: C.bg,
                      opacity: p,
                      ...(vertical
                        ? { left: "calc(50% - 4px)", top: (k + 1) * cardH + k * gap + gap / 2 - 4 }
                        : { top: "calc(50% - 4px)", left: (k + 1) * cardW + k * gap + gap / 2 - 4 }),
                    }}
                  />
                </React.Fragment>
              );
            })}
          </div>
        </div>
      </AbsoluteFill>
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: vertical ? safeBottom + 30 : safeBottom + 60,
          display: "flex",
          justifyContent: "center",
        }}
      >
        <KineticWords words={kinetic} size={vertical ? 76 : 68} maxWidth={vertical ? 900 : undefined} />
      </div>
    </AbsoluteFill>
  );
};
