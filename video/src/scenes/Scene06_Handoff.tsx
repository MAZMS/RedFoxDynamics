import React from "react";
import { AbsoluteFill, useCurrentFrame, useVideoConfig } from "remotion";
import { C, alpha } from "../theme";
import { MONO, SANS } from "../fonts";
import { ChapterFrame } from "../components/ChapterFrame";
import { KineticWords } from "../components/Kinetic";
import { PulseDot } from "../components/PulseDot";
import { TiltPanel } from "../components/TiltPanel";
import { Shockwave, Stamp } from "../components/fx";
import { enterAt, lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { CUES, clipWords, local } from "../cues";

const L = (cueGlobal: number) => local("handoff", cueGlobal);

const BRIEF: [string, string][] = [
  ["ACCOUNT", "Kestrel Cloud · Score 91"],
  ["SIGNAL", "Hiring 4 AEs · 2 → 6 reps"],
  ["ASK", "Thursday · 2:00 PM"],
  ["CONTEXT", "Auditing outbound stack this week"],
  ["OWNER", "Founder · calendar hold placed"],
];

const Avatar: React.FC<{ size: number }> = ({ size }) => (
  <div
    style={{
      width: size,
      height: size,
      borderRadius: "50%",
      background: C.surface2,
      border: `1px solid ${C.lineStrong}`,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontFamily: SANS,
      fontWeight: 600,
      fontSize: size * 0.36,
      color: C.fg,
      flexShrink: 0,
    }}
  >
    EV
  </div>
);

const TypingDots: React.FC = () => {
  const frame = useCurrentFrame();
  return (
    <span style={{ display: "inline-flex", gap: 8, alignItems: "flex-end", height: 24 }}>
      {[0, 1, 2].map((i) => (
        <span
          key={i}
          style={{
            width: 11,
            height: 11,
            borderRadius: "50%",
            background: C.muted,
            transform: `translateY(${-9 * Math.max(0, Math.sin(frame * 0.32 - i * 0.9))}px)`,
          }}
        />
      ))}
    </span>
  );
};

const ClassifierPill: React.FC<{ analyzeAt: number; warmAt: number; vertical: boolean }> = ({ analyzeAt, warmAt, vertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  if (frame < analyzeAt) return <span style={{ fontFamily: MONO, fontSize: vertical ? 17 : 15, letterSpacing: "0.16em", color: C.dim }}>STANDING BY</span>;
  const w = enterAt(frame, fps, warmAt, 8);
  const warm = frame >= warmAt;
  const fs = vertical ? 1.12 : 1;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 14, flexWrap: "wrap" }}>
      <span
        style={{
          position: "relative",
          overflow: "hidden",
          fontFamily: MONO,
          fontSize: 18 * fs,
          fontWeight: 700,
          letterSpacing: "0.14em",
          padding: "9px 18px",
          borderRadius: 999,
          color: warm ? C.accent : C.muted,
          border: `1.5px solid ${warm ? C.accent : C.lineStrong}`,
          background: warm ? alpha(C.accent, 0.14) : C.surface2,
          boxShadow: warm ? `0 0 ${40 * (1 - w) + 16}px ${alpha(C.accent, 0.4)}` : undefined,
          transform: `scale(${warm ? 1 + 0.25 * (1 - w) : 1})`,
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
        }}
      >
        {warm ? <PulseDot size={9} /> : null}
        {warm ? "WARM INTENT" : `ANALYZING${".".repeat(1 + (Math.floor(frame / 6) % 3))}`}
      </span>
      {warm &&
        ["CONF 0.94", "MEETING REQUEST"].map((t, i) => (
          <span
            key={t}
            style={{
              fontFamily: MONO,
              fontSize: 15 * fs,
              letterSpacing: "0.12em",
              color: i === 0 ? C.fg : C.muted,
              border: `1px solid ${C.line}`,
              borderRadius: 6,
              padding: "6px 10px",
              opacity: enterAt(frame, fps, warmAt + 4 + i * 4, 8),
            }}
          >
            {t}
          </span>
        ))}
    </div>
  );
};

const HandoffPanel: React.FC<{ at: number; vertical: boolean }> = ({ at, vertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enterAt(frame, fps, at, 14);
  const fs = vertical ? 1.1 : 1;
  const items = vertical ? BRIEF.slice(0, 3) : BRIEF;
  if (frame < at) return null;
  return (
    <div
      style={{
        width: vertical ? 936 : 560,
        background: C.surface,
        border: `1px solid ${C.lineStrong}`,
        borderRadius: 16,
        overflow: "hidden",
        opacity: p,
        transform: vertical ? `translateY(${(1 - p) * 300}px)` : `translateX(${(1 - p) * 420}px)`,
        boxShadow: "-40px 50px 120px -30px rgba(0,0,0,0.95)",
      }}
    >
      <div style={{ height: 3, background: C.accent, transform: `scaleX(${p})`, transformOrigin: "left" }} />
      <div style={{ padding: vertical ? "22px 30px" : "24px 30px", display: "flex", flexDirection: "column", gap: vertical ? 14 : 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontWeight: 700, fontSize: 19 * fs, letterSpacing: "0.16em", color: C.fg }}>
          <PulseDot size={9} />
          HANDOFF READY
        </div>
        <div style={{ fontFamily: MONO, fontSize: 24 * fs, fontWeight: 500, color: C.fg, letterSpacing: "0.04em" }}>
          <span style={{ color: C.accent }}>→</span> ASSIGNED TO FOUNDER
        </div>
        <div style={{ alignSelf: "flex-start", fontFamily: MONO, fontSize: 15 * fs, letterSpacing: "0.12em", color: C.fg, border: `1px solid ${C.lineStrong}`, background: C.surface2, borderRadius: 8, padding: "8px 12px" }}>
          ▤ [FULL BRIEF ATTACHED]
        </div>
        <div style={{ borderTop: `1px solid ${C.line}` }}>
          {items.map(([k, v], i) => {
            const ip = enterAt(frame, fps, at + 10 + i * 4, 10);
            return (
              <div key={k} style={{ display: "flex", gap: 18, padding: "10px 0", borderBottom: `1px solid ${C.line}`, opacity: ip, transform: `translateX(${(1 - ip) * 14}px)` }}>
                <span style={{ width: 110 * fs, fontFamily: MONO, fontSize: 13 * fs, letterSpacing: "0.16em", color: C.dim, paddingTop: 3 }}>{k}</span>
                <span style={{ fontFamily: SANS, fontSize: 19 * fs, color: C.fg }}>{v}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

/** 1530–1902f. The wait (typing…, music out) → the reply lands on the hit → WARM INTENT → handoff → "AI hunts. Humans close." */
export const Scene06_Handoff: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const openedAt = L(CUES.opened);
  const typingAt = L(CUES.typing);
  const replyAt = L(CUES.reply);
  const analyzeAt = L(CUES.analyze);
  const warmAt = L(CUES.warm);
  const successAt = L(CUES.success);
  const handoffAt = L(CUES.handoff);
  const huntAt = L(CUES.hunt);
  const r = enterAt(frame, fps, replyAt, 10);
  const fs = vertical ? 1.1 : 1;

  // Suspense: slow push in, darken; release on the reply.
  const push = frame < replyAt ? lerp(frame, [typingAt - 10, replyAt], [1, 1.12]) : 1 + 0.12 * (1 - enterAt(frame, fps, replyAt, 12));
  const dark = frame < replyAt ? lerp(frame, [typingAt, replyAt - 4], [0, 0.6]) : 0;
  const finale = enterAt(frame, fps, huntAt - 4, 12);

  const thread = (
    <TiltPanel
      width={vertical ? 936 : 1000}
      delay={4}
      ry={vertical ? -3 : 10}
      title="Inbox · Replies"
      right={
        frame >= replyAt ? (
          <>
            <PulseDot size={9} />
            <span style={{ color: C.fg }}>1 new</span>
          </>
        ) : (
          <span>listening</span>
        )
      }
    >
      <div style={{ padding: "16px 28px", display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 15 * fs, color: C.dim, borderBottom: `1px solid ${C.line}` }}>
        <span>
          You → Elena Vance · <span style={{ color: C.muted }}>4 AEs, one pipeline gap</span>
        </span>
        <span style={{ color: frame >= openedAt ? C.ok : C.dim }}>{frame >= openedAt ? "DELIVERED ✓ OPENED ✓" : "DELIVERED ✓"}</span>
      </div>
      <div style={{ minHeight: vertical ? 300 : 280, position: "relative" }}>
        {frame >= typingAt && frame < replyAt && (
          <div style={{ padding: "30px 30px", display: "flex", alignItems: "center", gap: 16, opacity: enterAt(frame, fps, typingAt, 8) }}>
            <Avatar size={56 * fs} />
            <span style={{ fontFamily: SANS, fontSize: 24 * fs, color: C.muted }}>Elena Vance is typing</span>
            <TypingDots />
          </div>
        )}
        {frame >= replyAt && (
          <div style={{ padding: vertical ? "26px 28px" : "28px 30px", opacity: r, transform: `scale(${0.94 + 0.06 * r})`, transformOrigin: "left top" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <Avatar size={56 * fs} />
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 23 * fs, color: C.fg }}>Elena Vance</div>
                <div style={{ fontFamily: SANS, fontSize: 17 * fs, color: C.muted }}>VP of Growth, Kestrel Cloud</div>
              </div>
              <span style={{ fontFamily: MONO, fontSize: 15 * fs, color: C.dim }}>Thu 09:41</span>
            </div>
            <div style={{ marginTop: 22, fontFamily: SANS, fontSize: vertical ? 34 : 33, lineHeight: 1.4, color: C.fg, letterSpacing: "-0.01em" }}>
              “Timely note — we’re auditing our outbound stack this week. Free Thursday at 2pm?”
            </div>
          </div>
        )}
        <Stamp at={successAt} text="MISSION SUCCESS" color={C.accent} size={vertical ? 58 : 60} rotate={-7} style={{ left: "62%", top: vertical ? "88%" : "84%" }} />
      </div>
      <div style={{ padding: "18px 28px 22px", borderTop: `1px solid ${C.line}`, display: "flex", flexDirection: "column", gap: 10 }}>
        <span style={{ fontFamily: MONO, fontSize: 13 * fs, letterSpacing: "0.18em", color: C.dim }}>REDFOX CLASSIFIER</span>
        <div style={{ minHeight: 46 * fs }}>
          <ClassifierPill analyzeAt={analyzeAt} warmAt={warmAt} vertical={vertical} />
        </div>
      </div>
    </TiltPanel>
  );

  const stage = vertical ? (
    <div style={{ position: "relative", width: 936, height: 860 }}>
      <div style={{ position: "absolute", top: 0, left: 0 }}>{thread}</div>
      <div style={{ position: "absolute", top: 440, left: 0, zIndex: 2 }}>
        <HandoffPanel at={handoffAt} vertical />
      </div>
    </div>
  ) : (
    <div style={{ position: "relative", width: 1500, height: 600 }}>
      <div style={{ position: "absolute", left: 0, top: 0 }}>{thread}</div>
      <div style={{ position: "absolute", right: 0, top: 40, zIndex: 2 }}>
        <HandoffPanel at={handoffAt} vertical={false} />
      </div>
    </div>
  );

  const words = clipWords("n16");
  const fallback = [1828, 1845, 1877, 1886];
  const at = (i: number) => L(words[i]?.start ?? fallback[i]);

  return (
    <AbsoluteFill>
      <ChapterFrame index="04" label="THE REPLY LINE" headline="Then, the reply.">
        <div
          style={{
            position: "relative",
            transform: `scale(${push * (1 - 0.04 * finale)})`,
            opacity: 1 - 0.82 * finale,
            filter: finale > 0 ? `blur(${finale * 6}px)` : undefined,
          }}
        >
          {stage}
          <Shockwave at={replyAt} x={vertical ? 300 : 360} y={vertical ? 260 : 240} size={1400} color={C.fg} />
        </div>
      </ChapterFrame>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse at 50% 50%, transparent 30%, rgba(0,0,0,${dark}) 85%)`, pointerEvents: "none" }} />
      {frame >= huntAt - 4 && (
        <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column", gap: vertical ? 8 : 4 }}>
          <KineticWords
            size={vertical ? 120 : 128}
            words={[
              { text: "AI", at: at(0) },
              { text: "hunts.", at: at(1), color: C.accent },
            ]}
          />
          <KineticWords
            size={vertical ? 120 : 128}
            words={[
              { text: "Humans", at: at(2) },
              { text: "close.", at: at(3) },
            ]}
          />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
