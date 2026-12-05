import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { C, alpha } from "../theme";
import { MONO, SANS } from "../fonts";
import { Background } from "../components/Background";
import { KineticWords } from "../components/Kinetic";
import { FloatLabel, Stamp, shakeAt } from "../components/fx";
import { EASE, enterAt, lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { CUES, clipWords } from "../cues";

const SUBJECTS = [
  "Quick question?", "Circling back", "Hope this finds you well", "Synergies?", "15 min this week?",
  "Following up", "Re: Re: Re:", "Touching base", "Just checking in", "Can I steal 5 min?", "Partnership?", "Bumping this up",
];
const LABELS = ["DELETED", "SPAM", "IGNORED", "ARCHIVED", "UNSUBSCRIBED"];
const TRAVEL = 20;

/** Cold-email "missiles": spawn rate accelerates so the attack escalates. Shared with the audio layer. */
export const MISSILES = Array.from({ length: 34 }, (_, k) => {
  const spawn = Math.round(CUES.swarmStart + 175 * Math.pow(k / 34, 0.8));
  return {
    spawn,
    hit: spawn + TRAVEL,
    angle: random(`ang-${k}`) * Math.PI * 2,
    subject: SUBJECTS[k % SUBJECTS.length],
    label: LABELS[k % LABELS.length],
    bump: 3 + Math.floor(random(`bump-${k}`) * 7),
  };
});

const EnvelopeIcon: React.FC<{ size: number; color: string }> = ({ size, color }) => (
  <svg width={size} height={size * 0.72} viewBox="0 0 50 36" fill="none" stroke={color} strokeWidth={2.2} strokeLinejoin="round">
    <rect x="2" y="2" width="46" height="32" rx="3" />
    <path d="M3 4l22 17L47 4" />
  </svg>
);

const Attack: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical, width, height } = useLayout();
  const cx = width / 2;
  const cy = vertical ? 900 : 560;
  const R = vertical ? 170 : 150;
  const far = Math.max(width, height) * 0.8;

  const landed = MISSILES.filter((m) => frame >= m.hit);
  const unread = 147 + landed.reduce((s, m) => s + m.bump, 0);
  const lastHit = landed.at(-1)?.hit ?? -99;
  const hitGlow = lerp(frame - lastHit, [0, 8], [1, 0]);
  const zoom = lerp(frame, [0, 54], [1.75, 1], EASE);
  const shake = shakeAt(frame, MISSILES.map((m) => ({ at: m.hit, amp: 4, dur: 6 })));

  const joke1 = frame >= CUES.joke1 && frame < CUES.joke2;
  const joke2 = frame >= CUES.joke2 && frame < CUES.replyRate;
  const rate = frame >= CUES.replyRate;
  const dim = joke1 || joke2 || rate ? 0.28 : 1;

  // CRT power-off: collapse to a line, then to a dot.
  const crtY = lerp(frame, [CUES.crtOff, CUES.crtOff + 7], [1, 0.004]);
  const crtX = lerp(frame, [CUES.crtOff + 7, CUES.thesis], [1, 0]);

  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${crtX}, ${crtY})`, filter: frame >= CUES.crtOff ? "brightness(2.2)" : undefined }}>
        <Background />
        <AbsoluteFill
          style={{
            transform: `translate(${shake.x}px, ${shake.y}px) scale(${zoom})`,
            transformOrigin: `${cx}px ${cy}px`,
            opacity: dim,
          }}
        >
          {/* Missiles */}
          {MISSILES.map((m, k) => {
            const t = frame - m.spawn;
            if (t < 0 || t > TRAVEL) return null;
            const p = (t / TRAVEL) ** 2;
            const dx = Math.cos(m.angle), dy = Math.sin(m.angle);
            const sx = cx + dx * far, sy = cy + dy * far;
            const ex = cx + dx * R, ey = cy + dy * R;
            const x = sx + (ex - sx) * p, y = sy + (ey - sy) * p;
            const trail = 60 + 160 * p;
            return (
              <React.Fragment key={k}>
                <div
                  style={{
                    position: "absolute",
                    left: x,
                    top: y,
                    width: trail,
                    height: 2,
                    transformOrigin: "0 50%",
                    transform: `rotate(${(m.angle * 180) / Math.PI}deg)`,
                    background: `linear-gradient(90deg, ${alpha(C.bad, 0.9)}, transparent)`,
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    left: x,
                    top: y,
                    transform: "translate(-50%, -50%)",
                    fontFamily: MONO,
                    fontSize: vertical ? 17 : 15,
                    color: "#E6B3AC",
                    background: C.surface,
                    border: `1px solid ${alpha(C.bad, 0.6)}`,
                    borderRadius: 6,
                    padding: "5px 10px",
                    whiteSpace: "nowrap",
                    boxShadow: `0 0 18px ${alpha(C.bad, 0.35)}`,
                  }}
                >
                  ✉ {m.subject}
                </div>
              </React.Fragment>
            );
          })}

          {/* The buyer's inbox */}
          <div
            style={{
              position: "absolute",
              left: cx - R,
              top: cy - R,
              width: R * 2,
              height: R * 2,
              borderRadius: "50%",
              border: `2px solid ${frame >= CUES.swarmStart ? alpha(C.bad, 0.4 + 0.6 * hitGlow) : C.lineStrong}`,
              boxShadow: `0 0 ${20 + 70 * hitGlow}px ${alpha(C.bad, 0.15 + 0.4 * hitGlow)}, inset 0 0 60px ${alpha(C.bad, 0.12 * hitGlow)}`,
              background: C.surface,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
            }}
          >
            <EnvelopeIcon size={vertical ? 74 : 64} color={C.fg} />
            <div style={{ fontFamily: MONO, fontSize: vertical ? 18 : 15, letterSpacing: "0.2em", color: C.muted }}>BUYER INBOX</div>
            <div style={{ fontFamily: MONO, fontSize: vertical ? 30 : 26, fontWeight: 700, color: frame >= CUES.swarmStart ? C.bad : C.fg }}>
              {unread} <span style={{ fontSize: "0.55em", letterSpacing: "0.16em" }}>UNREAD</span>
            </div>
          </div>
          {[1.35, 1.75].map((s, i) => (
            <div
              key={i}
              style={{
                position: "absolute",
                left: cx - R * s,
                top: cy - R * s,
                width: R * 2 * s,
                height: R * 2 * s,
                borderRadius: "50%",
                border: `1px dashed ${alpha(C.fg, 0.08)}`,
                transform: `rotate(${frame * (i ? -0.4 : 0.6)}deg)`,
              }}
            />
          ))}
          {landed.slice(-6).map((m, k) => (
            <FloatLabel key={k} at={m.hit} x={cx + Math.cos(m.angle) * (R + 40)} y={cy + Math.sin(m.angle) * (R + 40)} text={m.label} size={vertical ? 20 : 17} />
          ))}
        </AbsoluteFill>

        {/* Alert banner */}
        {frame >= CUES.attack - 16 && (
          <div
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: vertical ? 300 : 120,
              display: "flex",
              justifyContent: "center",
              opacity: enterAt(frame, fps, CUES.attack - 16, 8) * (Math.floor(frame / 8) % 2 === 0 ? 1 : 0.55),
            }}
          >
            <div
              style={{
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: vertical ? 30 : 26,
                letterSpacing: "0.28em",
                color: C.bad,
                border: `1.5px solid ${C.bad}`,
                background: alpha(C.bad, 0.12),
                padding: "12px 26px",
                borderRadius: 8,
              }}
            >
              ⚠ INBOX UNDER ATTACK
            </div>
          </div>
        )}

        {joke1 && <JokeOne />}
        {joke2 && <JokeTwo />}
        {rate && <ReplyRate />}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/** "Hope this finds you well..."  →  IT DIDN'T. */
const JokeOne: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const p = enterAt(frame, fps, CUES.joke1, 10);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div
        style={{
          position: "relative",
          width: vertical ? 900 : 860,
          padding: vertical ? "36px 40px" : "34px 40px",
          background: C.surface,
          border: `1px solid ${C.lineStrong}`,
          borderRadius: 16,
          boxShadow: "0 60px 140px -30px rgba(0,0,0,0.95)",
          transform: `scale(${0.85 + 0.15 * p}) rotate(${(1 - p) * -4}deg)`,
          opacity: p,
        }}
      >
        <div style={{ fontFamily: MONO, fontSize: vertical ? 19 : 16, color: C.dim, letterSpacing: "0.12em" }}>FROM: JORDAN · SDR · TEMPLATE #12</div>
        <div style={{ marginTop: 18, fontFamily: SANS, fontSize: vertical ? 54 : 52, fontWeight: 600, color: C.fg, letterSpacing: "-0.02em" }}>
          “Hope this finds you well...”
        </div>
        <Stamp at={CUES.joke1Stamp} text="IT DIDN'T." color={C.bad} size={vertical ? 70 : 80} rotate={-9} style={{ left: vertical ? "50%" : "62%", top: vertical ? "150%" : "135%" }} />
      </div>
    </AbsoluteFill>
  );
};

/** Copy-paste outreach multiplies: "Quick question?" ×47. */
const JokeTwo: React.FC = () => {
  const frame = useCurrentFrame();
  const { vertical } = useLayout();
  const count = Math.min(16, 2 ** Math.floor((frame - CUES.joke2) / 4));
  const cols = 4;
  const w = vertical ? 220 : 300;
  const h = vertical ? 92 : 84;
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: cols * (w + 14), height: 4 * (h + 14) }}>
        {Array.from({ length: count }).map((_, i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              left: (i % cols) * (w + 14),
              top: Math.floor(i / cols) * (h + 14),
              width: w,
              height: h,
              background: C.surface,
              border: `1px solid ${C.lineStrong}`,
              borderRadius: 10,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontFamily: SANS,
              fontWeight: 600,
              fontSize: vertical ? 24 : 26,
              color: "#C9C9CF",
              transform: `rotate(${(random(`qq-${i}`) - 0.5) * 6}deg)`,
            }}
          >
            Quick question?
          </div>
        ))}
        <Stamp at={CUES.joke2Stamp} text="×47 IDENTICAL" color={C.bad} size={vertical ? 54 : 76} rotate={-7} style={{ left: "50%", top: "50%" }} />
      </div>
    </AbsoluteFill>
  );
};

/** The scoreboard that matters, crashing. */
const ReplyRate: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const p = enterAt(frame, fps, CUES.replyRate, 8);
  const v = lerp(frame, [CUES.replyRate, CUES.replyRateSlam - 6], [28, 1.4], EASE);
  const bad = lerp(frame, [CUES.replyRate, CUES.replyRateSlam - 6], [0, 1]);
  const slam = lerp(frame, [CUES.replyRateSlam, CUES.replyRateSlam + 6], [1.18, 1]);
  const glitch = frame >= CUES.replyRateSlam && frame < CUES.replyRateSlam + 8;
  const mix = (a: number, b: number) => Math.round(a + (b - a) * bad);
  const color = `rgb(${mix(245, 185)}, ${mix(245, 73)}, ${mix(245, 61)})`;
  const pts = Array.from({ length: 24 }, (_, i) => {
    const x = (i / 23) * 520;
    const drop = lerp(frame, [CUES.replyRate, CUES.replyRateSlam], [0, 1]);
    const y = 20 + (i / 23) ** 2 * 120 * drop + Math.sin(i * 1.7) * 6;
    return `${x},${y}`;
  }).join(" ");
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", opacity: p }}>
      <div style={{ fontFamily: MONO, fontSize: vertical ? 26 : 24, letterSpacing: "0.32em", color: C.muted }}>REPLY RATE</div>
      <div
        style={{
          fontFamily: MONO,
          fontWeight: 700,
          fontSize: vertical ? 220 : 230,
          lineHeight: 1,
          color,
          transform: `scale(${frame >= CUES.replyRateSlam ? slam : 1})`,
          textShadow: glitch ? `8px 0 ${alpha("#FF2A55", 0.7)}, -8px 0 ${alpha("#2AD4FF", 0.6)}` : `0 0 60px ${alpha(C.bad, 0.3 * bad)}`,
          marginTop: 10,
        }}
      >
        {v.toFixed(1)}%
      </div>
      <svg width={520} height={160} style={{ marginTop: 10, overflow: "visible" }}>
        <polyline points={pts} fill="none" stroke={color} strokeWidth={3} strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  );
};

const Statement: React.FC = () => {
  const frame = useCurrentFrame();
  const { vertical } = useLayout();
  const words = clipWords("n04");
  const fallback = [292, 316, 328, 354, 369, 383];
  const at = (i: number) => words[i]?.start ?? fallback[i];
  const dim = lerp(frame, [at(3), at(3) + 10], [0, 1]);
  const mix = (a: number, b: number) => Math.round(a + (b - a) * dim);
  const line1Color = `rgb(${mix(245, 138)}, ${mix(245, 138)}, ${mix(245, 147)})`;
  const size = vertical ? 132 : 128;
  return (
    <AbsoluteFill style={{ background: C.bg, alignItems: "center", justifyContent: "center", flexDirection: "column", gap: vertical ? 40 : 6 }}>
      <KineticWords
        size={size}
        color={line1Color}
        words={[
          { text: "Outbound", at: at(0), breakAfter: vertical },
          { text: "isn't", at: at(1) },
          { text: "dead.", at: at(2) },
        ]}
      />
      <KineticWords
        size={size}
        words={[
          { text: "Blind", at: at(3), color: C.accent, breakAfter: vertical },
          { text: "outbound", at: at(4) },
          { text: "is.", at: at(5) },
        ]}
      />
    </AbsoluteFill>
  );
};

/** 0–400f. Hook: the buyer's inbox under attack → reply rate crashes → CRT off → the thesis. */
export const Scene01_Attack: React.FC = () => {
  const frame = useCurrentFrame();
  return frame < CUES.thesis ? <Attack /> : <Statement />;
};
