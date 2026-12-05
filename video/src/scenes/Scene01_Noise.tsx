import React from "react";
import { AbsoluteFill, random, useCurrentFrame, useVideoConfig } from "remotion";
import { C, alpha } from "../theme";
import { MONO, SANS } from "../fonts";
import { Background } from "../components/Background";
import { KineticWords } from "../components/Kinetic";
import { enterAt, lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { CUES, clipWords } from "../cues";

type Card =
  | { kind: "email"; from: string; subject: string; body: string }
  | { kind: "alert"; text: string }
  | { kind: "metric"; label: string; value: string };

const CARDS: Card[] = [
  { kind: "email", from: "Jordan · SDR", subject: "Quick question", body: "Hope this finds you well..." },
  { kind: "alert", text: "BOUNCE: 550 Spam Rejected" },
  { kind: "metric", label: "Reply Rate", value: "1.4%" },
  { kind: "email", from: "Taylor · BDR", subject: "Following up", body: "Just circling back on my last note..." },
  { kind: "alert", text: "Marked as spam by recipient" },
  { kind: "metric", label: "Open Rate", value: "3.2%" },
  { kind: "email", from: "Casey · Growth", subject: "Synergies?", body: "I'd love to pick your brain for 15 min..." },
  { kind: "alert", text: "Domain reputation: POOR" },
  { kind: "email", from: "Morgan · AE", subject: "Re: Re: Touching base", body: "Bumping this to the top of your inbox..." },
  { kind: "alert", text: "BOUNCE: 554 Message rejected" },
  { kind: "metric", label: "Meetings Booked", value: "0" },
  { kind: "alert", text: "Unsubscribes +38% this week" },
];

/** Global frames at which each failure card lands. The audio layer ticks on these. */
export const CARD_TIMES = CARDS.map((_, i) => 4 + Math.round(i * 10.5));

/** Hand-placed card centers (fractions of the stage) so the pile reads as chaos, not a grid. */
const SPOTS: [number, number][] = [
  [0.3, 0.3], [0.68, 0.24], [0.52, 0.52], [0.24, 0.66], [0.76, 0.6], [0.42, 0.17],
  [0.62, 0.8], [0.2, 0.44], [0.8, 0.4], [0.45, 0.72], [0.34, 0.5], [0.6, 0.38],
];

/** Glitch intensity over the first 140 frames: short bursts, then a rising storm before the cut. */
function glitchAt(frame: number) {
  const bursts: [number, number][] = [[38, 44], [70, 75], [96, 100]];
  const inBurst = bursts.some(([a, b]) => frame >= a && frame <= b) ? 1 : 0;
  const storm = lerp(frame, [104, 139], [0, 1]);
  return Math.max(inBurst * 0.7, storm);
}

const FailureCard: React.FC<{ card: Card; index: number; vertical: boolean }> = ({ card, index, vertical }) => {
  const w = vertical ? 640 : 520;
  const base: React.CSSProperties = {
    width: w,
    background: C.surface,
    border: `1px solid ${C.line}`,
    borderRadius: 12,
    padding: vertical ? "24px 28px" : "20px 24px",
    boxShadow: "0 30px 80px -20px rgba(0,0,0,0.9)",
    fontFamily: SANS,
  };
  const fs = vertical ? 1.15 : 1;
  if (card.kind === "email") {
    return (
      <div style={base}>
        <div style={{ display: "flex", justifyContent: "space-between", fontFamily: MONO, fontSize: 14 * fs, color: C.dim, letterSpacing: "0.08em" }}>
          <span>{card.from.toUpperCase()}</span>
          <span>{`0${(index % 9) + 1}:1${index % 6} AM`}</span>
        </div>
        <div style={{ marginTop: 10, fontSize: 22 * fs, fontWeight: 600, color: "#C9C9CF" }}>{card.subject}</div>
        <div style={{ marginTop: 6, fontSize: 20 * fs, color: C.muted }}>{card.body}</div>
      </div>
    );
  }
  if (card.kind === "alert") {
    return (
      <div style={{ ...base, borderColor: alpha(C.bad, 0.35), background: `linear-gradient(${alpha(C.bad, 0.07)}, ${alpha(C.bad, 0.07)}), ${C.surface}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontSize: 19 * fs, color: C.bad, letterSpacing: "0.04em" }}>
          <span style={{ width: 9, height: 9, borderRadius: 2, background: C.bad, flexShrink: 0 }} />
          {card.text}
        </div>
      </div>
    );
  }
  return (
    <div style={{ ...base, display: "flex", alignItems: "baseline", justifyContent: "space-between" }}>
      <span style={{ fontFamily: MONO, fontSize: 15 * fs, color: C.muted, letterSpacing: "0.14em" }}>{card.label.toUpperCase()}</span>
      <span style={{ fontFamily: MONO, fontSize: 40 * fs, fontWeight: 500, color: C.bad }}>{card.value}</span>
    </div>
  );
};

const Noise: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical, width, height } = useLayout();
  const g = glitchAt(frame);
  // Deterministic per-2-frame jitter seed (Math.random would break frame-exact rendering).
  const tick = Math.floor(frame / 2);
  return (
    <AbsoluteFill>
      <Background grid={false} />
      {CARDS.map((card, i) => {
        const at = CARD_TIMES[i];
        if (frame < at) return null;
        const p = enterAt(frame, fps, at, 10);
        const [sx, sy] = SPOTS[i];
        const x = vertical ? 0.5 + (sx - 0.5) * 0.5 : sx;
        const y = vertical ? 0.02 + sy * 1.08 : sy;
        const dir = i % 2 === 0 ? -1 : 1;
        const rot = (random(`rot-${i}`) - 0.5) * 5;
        const age = lerp(frame - at, [0, 70], [1, 0.42]);
        const jx = (random(`jx-${i}-${tick}`) - 0.5) * 60 * g;
        const jy = (random(`jy-${i}-${tick}`) - 0.5) * 14 * g;
        const split = g > 0.2 ? 3 + g * 6 : 0;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x * width,
              top: y * height,
              opacity: p * age,
              transform: `translate(-50%, -50%) translate(${(1 - p) * dir * 160 + jx}px, ${jy}px) rotate(${rot}deg)`,
              filter: split
                ? `drop-shadow(${split}px 0 0 ${alpha("#FF2A55", 0.45)}) drop-shadow(${-split}px 0 0 ${alpha("#2AD4FF", 0.4)})`
                : undefined,
            }}
          >
            <FailureCard card={card} index={i} vertical={vertical} />
          </div>
        );
      })}
      {/* Tear lines during glitch bursts */}
      {g > 0.15 &&
        Array.from({ length: Math.ceil(2 + g * 7) }).map((_, k) => (
          <div
            key={k}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: random(`tear-y-${k}-${tick}`) * height,
              height: 1 + random(`tear-h-${k}-${tick}`) * 5,
              background: alpha("#FFFFFF", 0.05 + 0.12 * g),
              transform: `translateX(${(random(`tear-x-${k}-${tick}`) - 0.5) * 80}px)`,
            }}
          />
        ))}
      {/* Static */}
      <AbsoluteFill style={{ opacity: 0.05 + 0.16 * g, mixBlendMode: "screen" }}>
        <svg width="100%" height="100%">
          <filter id="static">
            <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="1" seed={frame} stitchTiles="stitch" />
            <feColorMatrix type="saturate" values="0" />
          </filter>
          <rect width="100%" height="100%" filter="url(#static)" />
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Statement: React.FC = () => {
  const frame = useCurrentFrame();
  const { vertical } = useLayout();
  const words = clipWords("s01b");
  const fallback = [143, 160, 168, 193, 206, 224];
  const at = (i: number) => words[i]?.start ?? fallback[i];
  const line2At = at(3);
  // Line one recedes to muted once the turn ("Blind outbound is.") lands.
  const dim = lerp(frame, [line2At, line2At + 10], [0, 1]);
  const mix = (a: number, b: number) => Math.round(a + (b - a) * dim);
  const line1Color = `rgb(${mix(245, 138)}, ${mix(245, 138)}, ${mix(245, 147)})`;
  const size = vertical ? 132 : 128;
  // Vertical breaks after the first word of each line: "Outbound / isn't dead. / Blind / outbound is."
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

/** 0–240f. Broken outbound piles up and glitches, hard cut at f140 to the thesis. */
export const Scene01_Noise: React.FC = () => {
  const frame = useCurrentFrame();
  return frame < CUES.cut ? <Noise /> : <Statement />;
};
