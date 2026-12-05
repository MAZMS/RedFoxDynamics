import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C, alpha } from "../theme";
import { MONO, SANS } from "../fonts";
import { ChapterFrame } from "../components/ChapterFrame";
import { PulseDot } from "../components/PulseDot";
import { TiltPanel } from "../components/TiltPanel";
import { enterAt } from "../components/anim";
import { useLayout } from "../components/layout";
import { CUES, local } from "../cues";

const BRIEF: [string, string][] = [
  ["ACCOUNT", "Kestrel Cloud · Score 91"],
  ["SIGNAL", "Hiring 4 AEs · 2 → 6 reps"],
  ["ASK", "Thursday · 2:00 PM"],
  ["CONTEXT", "Auditing outbound stack this week"],
  ["OWNER", "Founder · calendar hold placed"],
];

const ClassifierPill: React.FC<{ analyzeAt: number; warmAt: number; vertical: boolean }> = ({ analyzeAt, warmAt, vertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const a = enterAt(frame, fps, analyzeAt, 10);
  const w = enterAt(frame, fps, warmAt, 8);
  const warm = frame >= warmAt;
  const fs = vertical ? 1.12 : 1;
  if (frame < analyzeAt) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", opacity: a }}>
      <span
        style={{
          position: "relative",
          overflow: "hidden",
          fontFamily: MONO,
          fontSize: 17 * fs,
          fontWeight: 500,
          letterSpacing: "0.14em",
          padding: "8px 16px",
          borderRadius: 999,
          color: warm ? C.accent : C.muted,
          border: `1px solid ${warm ? alpha(C.accent, 0.7) : C.lineStrong}`,
          background: warm ? alpha(C.accent, 0.12) : C.surface2,
          boxShadow: warm ? `0 0 ${36 * (1 - w) + 14}px ${alpha(C.accent, 0.3)}` : undefined,
          transform: `scale(${warm ? 1 + 0.08 * (1 - w) : 1})`,
          display: "inline-flex",
          alignItems: "center",
          gap: 10,
          minWidth: 190 * fs,
          justifyContent: "center",
        }}
      >
        {warm ? <PulseDot size={8} /> : null}
        {warm ? "WARM INTENT" : `ANALYZING${".".repeat(1 + (Math.floor(frame / 6) % 3))}`}
        {!warm && (
          <span
            style={{
              position: "absolute",
              top: 0,
              bottom: 0,
              width: 40,
              left: `${((frame - analyzeAt) * 6) % 260 - 40}px`,
              background: `linear-gradient(90deg, transparent, ${alpha("#FFFFFF", 0.08)}, transparent)`,
            }}
          />
        )}
      </span>
      {warm &&
        ["CONF 0.94", "MEETING REQUEST", "ACTIVE EVALUATION"].map((t, i) => {
          const p = enterAt(frame, fps, warmAt + 4 + i * 4, 10);
          return (
            <span
              key={t}
              style={{
                fontFamily: MONO,
                fontSize: 14 * fs,
                letterSpacing: "0.12em",
                color: i === 0 ? C.fg : C.muted,
                border: `1px solid ${C.line}`,
                borderRadius: 6,
                padding: "6px 10px",
                opacity: p,
                transform: `translateX(${(1 - p) * -10}px)`,
              }}
            >
              {t}
            </span>
          );
        })}
    </div>
  );
};

const DocIcon: React.FC<{ size: number }> = ({ size }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={C.fg} strokeWidth={1.6}>
    <path d="M6 2.5h8l4 4V21.5H6z" strokeLinejoin="round" />
    <path d="M14 2.5v4h4M9 12h6M9 15.5h6M9 9h3" />
  </svg>
);

const HandoffPanel: React.FC<{ at: number; vertical: boolean }> = ({ at, vertical }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = enterAt(frame, fps, at, 18);
  const fs = vertical ? 1.1 : 1;
  const items = vertical ? BRIEF.slice(0, 4) : BRIEF;
  return (
    <div
      style={{
        width: vertical ? 936 : 560,
        background: C.surface,
        border: `1px solid ${C.lineStrong}`,
        borderRadius: 16,
        overflow: "hidden",
        opacity: p,
        transform: vertical ? `translateY(${(1 - p) * 220}px)` : `translateX(${(1 - p) * 320}px)`,
        boxShadow: `-40px 50px 120px -30px rgba(0,0,0,0.95)`,
      }}
    >
      <div style={{ height: 3, background: C.accent, transform: `scaleX(${p})`, transformOrigin: "left" }} />
      <div style={{ padding: vertical ? "24px 30px" : "26px 30px", display: "flex", flexDirection: "column", gap: vertical ? 16 : 18 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontWeight: 700, fontSize: 18 * fs, letterSpacing: "0.16em", color: C.fg }}>
          <PulseDot size={9} />
          HANDOFF READY
        </div>
        <div style={{ fontFamily: MONO, fontSize: 24 * fs, fontWeight: 500, color: C.fg, letterSpacing: "0.04em" }}>
          <span style={{ color: C.accent }}>→</span> ASSIGNED TO FOUNDER
        </div>
        <div
          style={{
            display: "inline-flex",
            alignSelf: "flex-start",
            alignItems: "center",
            gap: 10,
            fontFamily: MONO,
            fontSize: 15 * fs,
            letterSpacing: "0.12em",
            color: C.fg,
            border: `1px solid ${C.lineStrong}`,
            background: C.surface2,
            borderRadius: 8,
            padding: "8px 12px",
          }}
        >
          <DocIcon size={18 * fs} />
          [FULL BRIEF ATTACHED]
        </div>
        <div style={{ marginTop: 4, borderTop: `1px solid ${C.line}` }}>
          {items.map(([k, v], i) => {
            const ip = enterAt(frame, fps, at + 12 + i * 5, 12);
            return (
              <div
                key={k}
                style={{
                  display: "flex",
                  gap: 18,
                  padding: vertical ? "12px 0" : "11px 0",
                  borderBottom: `1px solid ${C.line}`,
                  opacity: ip,
                  transform: `translateX(${(1 - ip) * 14}px)`,
                }}
              >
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

/** 1530–1860f. 04 / THE REPLY LINE — a reply lands, the classifier calls warm intent, the human gets the brief. */
export const Scene06_Handoff: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();

  const replyAt = local("handoff", CUES.reply) - 6;
  const analyzeAt = local("handoff", CUES.analyze) - 6;
  const warmAt = local("handoff", CUES.warm);
  const handoffAt = local("handoff", CUES.handoff);
  const r = enterAt(frame, fps, replyAt, 14);
  const fs = vertical ? 1.1 : 1;

  const thread = (
    <TiltPanel
      width={vertical ? 936 : 1000}
      delay={10}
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
      <div
        style={{
          padding: "16px 28px",
          display: "flex",
          justifyContent: "space-between",
          fontFamily: MONO,
          fontSize: 15 * fs,
          color: C.dim,
          borderBottom: `1px solid ${C.line}`,
        }}
      >
        <span>
          You → Elena Vance · <span style={{ color: C.muted }}>4 AEs, one pipeline gap</span>
        </span>
        <span>Tue 08:12</span>
      </div>
      <div style={{ minHeight: vertical ? 290 : 270 }}>
        {frame >= replyAt && (
          <div style={{ padding: vertical ? "26px 28px" : "28px 30px", opacity: r, transform: `translateY(${(1 - r) * 18}px)` }}>
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div
                style={{
                  width: 56 * fs,
                  height: 56 * fs,
                  borderRadius: "50%",
                  background: C.surface2,
                  border: `1px solid ${C.lineStrong}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: SANS,
                  fontWeight: 600,
                  fontSize: 20 * fs,
                  color: C.fg,
                }}
              >
                EV
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 23 * fs, color: C.fg }}>Elena Vance</div>
                <div style={{ fontFamily: SANS, fontSize: 17 * fs, color: C.muted }}>VP of Growth, Kestrel Cloud</div>
              </div>
              <span style={{ fontFamily: MONO, fontSize: 15 * fs, color: C.dim }}>Thu 09:41</span>
            </div>
            <div style={{ marginTop: 22, fontFamily: SANS, fontSize: (vertical ? 33 : 32), lineHeight: 1.42, color: C.fg, letterSpacing: "-0.01em" }}>
              “Timely note — we’re auditing our outbound stack this week. Free Thursday at 2pm?”
            </div>
          </div>
        )}
      </div>
      <div style={{ padding: vertical ? "20px 28px 24px" : "20px 30px 24px", borderTop: `1px solid ${C.line}`, display: "flex", flexDirection: "column", gap: 12 }}>
        <span style={{ fontFamily: MONO, fontSize: 13 * fs, letterSpacing: "0.18em", color: C.dim }}>REDFOX CLASSIFIER</span>
        <div style={{ minHeight: 44 * fs }}>
          <ClassifierPill analyzeAt={analyzeAt} warmAt={warmAt} vertical={vertical} />
        </div>
      </div>
    </TiltPanel>
  );

  if (vertical) {
    return (
      <ChapterFrame index="04" label="THE REPLY LINE" headline="AI hunts. Humans close.">
        <div style={{ position: "relative", width: 936, height: 960 }}>
          <div style={{ position: "absolute", top: 0, left: 0 }}>{thread}</div>
          <div style={{ position: "absolute", top: 548, left: 0, zIndex: 2 }}>
            <HandoffPanel at={handoffAt} vertical />
          </div>
        </div>
      </ChapterFrame>
    );
  }

  return (
    <ChapterFrame index="04" label="THE REPLY LINE" headline="AI hunts. Humans close.">
      <div style={{ position: "relative", width: 1500, height: 640 }}>
        <div style={{ position: "absolute", left: 0, top: 0 }}>{thread}</div>
        <div style={{ position: "absolute", right: 0, top: 50, zIndex: 2 }}>
          <HandoffPanel at={handoffAt} vertical={false} />
        </div>
      </div>
    </ChapterFrame>
  );
};
