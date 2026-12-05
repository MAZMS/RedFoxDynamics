import React from "react";
import { AbsoluteFill, Sequence, random, useCurrentFrame, useVideoConfig } from "remotion";
import { C, alpha } from "../theme";
import { MONO, SANS } from "../fonts";
import { Background } from "../components/Background";
import { ChapterBadge, ChapterFrame } from "../components/ChapterFrame";
import { PulseDot } from "../components/PulseDot";
import { TiltPanel } from "../components/TiltPanel";
import { Stamp } from "../components/fx";
import { EASE, enterAt, lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { CUES, local } from "../cues";

const RADAR_AT = local("recon", CUES.radar);
const FEED_AT = local("recon", CUES.feed);

/* ───────────────────────── Mission card ───────────────────────── */

const MissionCard: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const titleAt = local("recon", CUES.opTitle);
  const t = enterAt(frame, fps, titleAt, 8);
  const obj = "OBJECTIVE ▸ ONE REPLY FROM THE RIGHT BUYER";
  const typed = obj.slice(0, Math.max(0, Math.floor((frame - 30) * 2.4)));
  const status = enterAt(frame, fps, 48, 10);
  return (
    <AbsoluteFill>
      <Background />
      <AbsoluteFill style={{ alignItems: "center", justifyContent: "center", flexDirection: "column" }}>
      <div style={{ fontFamily: MONO, fontSize: vertical ? 22 : 18, letterSpacing: "0.4em", color: C.muted }}>
        {"INCOMING ORDERS".slice(0, Math.floor(frame * 1.2))}
      </div>
      <div style={{ marginTop: 26, fontFamily: MONO, fontSize: vertical ? 34 : 30, letterSpacing: "0.5em", marginRight: "-0.5em", color: C.muted, opacity: enterAt(frame, fps, 6, 8) }}>
        OPERATION
      </div>
      <div
        style={{
          fontFamily: SANS,
          fontWeight: 800,
          fontSize: vertical ? 150 : 180,
          lineHeight: 0.95,
          letterSpacing: "-0.04em",
          color: C.fg,
          textAlign: "center",
          opacity: t,
          transform: `scale(${1.45 - 0.45 * t})`,
          filter: t < 1 ? `blur(${(1 - t) * 12}px)` : undefined,
          marginTop: 8,
        }}
      >
        FIRST{vertical ? <br /> : " "}REPLY
      </div>
      <div style={{ width: (vertical ? 760 : 900) * lerp(frame, [titleAt + 4, titleAt + 20], [0, 1], EASE), height: 1, background: C.lineStrong, marginTop: 34 }} />
      <div style={{ marginTop: 26, fontFamily: MONO, fontSize: 24, letterSpacing: "0.14em", color: C.fg, minHeight: "1.3em", maxWidth: 940, textAlign: "center" }}>
        {typed}
      </div>
      <div style={{ marginTop: 16, display: "flex", alignItems: "center", gap: 12, fontFamily: MONO, fontSize: vertical ? 22 : 20, letterSpacing: "0.2em", color: C.muted, opacity: status }}>
        STATUS ▸ <span style={{ color: C.accent }}>ACTIVE</span> <PulseDot size={10} />
      </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────────────────────── Radar ───────────────────────── */

const TARGETS = [
  { name: "Vektor Logistics", signal: "SERIES A · $14M", fx: 0.46, fy: -0.38 },
  { name: "Kestrel Cloud", signal: "HIRING 4 AEs", fx: -0.42, fy: 0.22 },
  { name: "Northstar Freight", signal: "NEW VP SALES", fx: 0.24, fy: 0.56 },
];
const DOTS = Array.from({ length: 240 }, (_, i) => {
  const r = Math.sqrt(random(`dr-${i}`)) * 0.95;
  const a = random(`da-${i}`) * Math.PI * 2;
  return { fx: Math.cos(a) * r, fy: Math.sin(a) * r };
});
const DECOYS = [11, 47, 90, 133, 170, 205];

const Radar: React.FC = () => {
  const frame = useCurrentFrame(); // local to the radar sequence
  const { fps } = useVideoConfig();
  const { vertical, width } = useLayout();
  const g = (cueGlobal: number) => local("recon", cueGlobal) - RADAR_AT;
  const detected = g(CUES.detected);
  const spot = g(CUES.spot);
  const R = vertical ? 350 : 360;
  const cx = vertical ? width / 2 : 1150;
  const cy = vertical ? 1030 : 575;
  const sweep = (frame * (frame > spot && frame < detected ? 2.2 : 4.4)) % 360;
  const appear = enterAt(frame, fps, 0, 14);
  const scanned = Math.round(lerp(frame, [0, g(CUES.companies) - 4], [0, 12408], EASE));
  const push = lerp(frame, [0, 210], [1, 1.07]);

  const cssAngle = (fx: number, fy: number) => ((Math.atan2(fx, -fy) * 180) / Math.PI + 360) % 360;
  const lit = (fx: number, fy: number) => {
    const behind = (sweep - cssAngle(fx, fy) + 360) % 360;
    return lerp(behind, [0, 70], [1, 0]);
  };

  const stats = (
    <div style={{ display: "flex", flexDirection: vertical ? "row" : "column", gap: vertical ? 70 : 46 }}>
      <div>
        <div style={{ fontFamily: MONO, fontSize: vertical ? 18 : 16, letterSpacing: "0.22em", color: C.dim }}>ACCOUNTS SCANNED</div>
        <div style={{ fontFamily: MONO, fontWeight: 700, fontSize: vertical ? 64 : 76, color: C.fg, lineHeight: 1.1 }}>{scanned.toLocaleString("en-US")}</div>
      </div>
      <div>
        <div style={{ fontFamily: MONO, fontSize: vertical ? 18 : 16, letterSpacing: "0.22em", color: C.dim }}>READY TO BUY</div>
        <div
          style={{
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: vertical ? 64 : 76,
            lineHeight: 1.1,
            color: frame >= detected ? C.accent : C.muted,
            opacity: frame < detected && Math.floor(frame / 8) % 2 ? 0.35 : 1,
            transform: `scale(${frame >= detected ? lerp(frame - detected, [0, 6], [1.4, 1]) : 1})`,
            transformOrigin: "left center",
          }}
        >
          {frame >= detected ? "3" : "?"}
        </div>
      </div>
    </div>
  );

  return (
    <AbsoluteFill>
      <Background />
      <div style={{ position: "absolute", left: vertical ? 72 : 120, top: vertical ? 220 : 110 }}>
        <ChapterBadge index="01" label="RECON" size={vertical ? 24 : 20} />
        <div style={{ marginTop: vertical ? 40 : 60 }}>{stats}</div>
      </div>

      <div style={{ position: "absolute", inset: 0, transform: `scale(${push})`, transformOrigin: `${cx}px ${cy}px`, opacity: appear }}>
        {/* Range rings */}
        {[1, 0.66, 0.33].map((s) => (
          <div key={s} style={{ position: "absolute", left: cx - R * s, top: cy - R * s, width: R * 2 * s, height: R * 2 * s, borderRadius: "50%", border: `1px solid ${C.line}` }} />
        ))}
        <div style={{ position: "absolute", left: cx - R, top: cy, width: R * 2, height: 1, background: C.line }} />
        <div style={{ position: "absolute", left: cx, top: cy - R, width: 1, height: R * 2, background: C.line }} />
        {/* Sweep */}
        <div
          style={{
            position: "absolute",
            left: cx - R,
            top: cy - R,
            width: R * 2,
            height: R * 2,
            borderRadius: "50%",
            background: `conic-gradient(from ${sweep}deg, ${alpha(C.fg, 0)} 0deg, ${alpha(C.fg, 0)} 290deg, ${alpha(C.fg, 0.1)} 357deg, ${alpha(C.fg, 0.32)} 360deg)`,
          }}
        />
        {/* Companies */}
        {DOTS.map((d, i) => {
          const l = lit(d.fx, d.fy);
          const s = 4 + l * 2;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: cx + d.fx * R - s / 2,
                top: cy + d.fy * R - s / 2,
                width: s,
                height: s,
                borderRadius: "50%",
                background: `rgba(${130 + 100 * l}, ${130 + 100 * l}, ${138 + 100 * l}, ${0.7 + 0.3 * l})`,
              }}
            />
          );
        })}
        {/* "Can you spot them?" decoys */}
        {frame >= spot &&
          frame < detected &&
          [...DECOYS.map((k) => DOTS[k]), ...TARGETS].map((d, i) => (
            <div
              key={`q${i}`}
              style={{
                position: "absolute",
                left: cx + d.fx * R,
                top: cy + d.fy * R - 26,
                transform: "translate(-50%, -50%)",
                fontFamily: MONO,
                fontWeight: 700,
                fontSize: 26,
                color: C.fg,
                opacity: Math.floor((frame + i * 3) / 6) % 2 ? 0.9 : 0.25,
              }}
            >
              ?
            </div>
          ))}
        {/* Targets */}
        {TARGETS.map((tg, i) => {
          const at = detected + 2 + i * 6;
          const x = cx + tg.fx * R;
          const y = cy + tg.fy * R;
          if (frame < at) {
            return <div key={i} style={{ position: "absolute", left: x - 2, top: y - 2, width: 4, height: 4, borderRadius: "50%", background: "#78787F" }} />;
          }
          const p = enterAt(frame, fps, at, 10);
          const ping = ((frame - at) % 30) / 30;
          const right = tg.fx < 0.2;
          const lx = right ? x + 46 : x - 46;
          return (
            <React.Fragment key={i}>
              <div style={{ position: "absolute", left: x - 8, top: y - 8, width: 16, height: 16, borderRadius: "50%", background: C.accent, boxShadow: `0 0 24px ${C.accent}`, transform: `scale(${0.4 + 0.6 * p})` }} />
              <div style={{ position: "absolute", left: x - 30, top: y - 30, width: 60, height: 60, borderRadius: "50%", border: `2px solid ${C.accent}`, transform: `scale(${0.4 + ping * 1.6})`, opacity: 1 - ping }} />
              <div style={{ position: "absolute", left: Math.min(x, lx), top: y, width: Math.abs(lx - x) * p, height: 1.5, background: C.accent }} />
              <div
                style={{
                  position: "absolute",
                  left: lx,
                  top: y,
                  transform: `translate(${right ? "0" : "-100%"}, -50%)`,
                  opacity: p,
                  background: alpha(C.bg, 0.85),
                  border: `1px solid ${alpha(C.accent, 0.6)}`,
                  borderRadius: 8,
                  padding: "8px 14px",
                  whiteSpace: "nowrap",
                }}
              >
                <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: vertical ? 24 : 22, color: C.fg }}>{tg.name}</div>
                <div style={{ fontFamily: MONO, fontSize: vertical ? 17 : 15, letterSpacing: "0.12em", color: C.accent, marginTop: 2 }}>{tg.signal}</div>
              </div>
            </React.Fragment>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/* ───────────────────────── Feed + lock ───────────────────────── */

const ROWS = [
  { name: "Vektor Logistics", domain: "vektorlogistics.com", signal: "Series A ($14M)", age: "2d ago", score: 94 },
  { name: "Kestrel Cloud", domain: "kestrel.cloud", signal: "Hiring 4 AEs", age: "9d ago", score: 91 },
  { name: "Northstar Freight", domain: "northstarfreight.com", signal: "New VP Sales", age: "5d ago", score: 89 },
];
const LOCK_ROW = 1;

const Feed: React.FC = () => {
  const frame = useCurrentFrame(); // local to the feed sequence
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const g = (cueGlobal: number) => local("recon", cueGlobal) - FEED_AT;
  const lockAt = g(CUES.lock);
  const acquiredAt = g(CUES.acquired);
  const lock = enterAt(frame, fps, lockAt, 10);
  const cursorP = lerp(frame, [lockAt - 16, lockAt - 1], [0, 1], EASE);
  const punch = lerp(frame, [acquiredAt - 4, acquiredAt + 6], [1, 1.1], EASE);
  const panelW = vertical ? 936 : 1380;
  const rowH = vertical ? 160 : 118;
  const pad = vertical ? 28 : 30;

  return (
    <ChapterFrame index="01" label="RECON" headline="Track who is moving.">
      <div style={{ position: "relative", transform: `scale(${punch})` }}>
        <TiltPanel
          width={panelW}
          delay={0}
          title="Live Signal Feed"
          right={
            <>
              <PulseDot size={9} />
              <span style={{ color: C.fg }}>Live</span>
              <span style={{ color: C.dim }}>·</span>
              <span>3 new</span>
            </>
          }
        >
          <div style={{ position: "relative" }}>
            {ROWS.map((row, i) => {
              const at = 2 + i * 6;
              const p = enterAt(frame, fps, at, 8);
              const score = Math.round(lerp(frame, [at, at + 12], [0, row.score], EASE));
              const isLock = i === LOCK_ROW;
              const hot = isLock ? lock : 0;
              return (
                <div
                  key={row.name}
                  style={{
                    position: "relative",
                    height: rowH,
                    padding: `0 ${pad}px`,
                    display: "flex",
                    alignItems: "center",
                    gap: 22,
                    borderBottom: i < ROWS.length - 1 ? `1px solid ${C.line}` : undefined,
                    background: hot ? alpha(C.accent, 0.06 * hot) : undefined,
                    opacity: (isLock ? 1 : 1 - lock * 0.62) * p,
                    transform: `translateX(${(1 - p) * -40}px)`,
                  }}
                >
                  <PulseDot size={11} offset={i * 11} />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontFamily: SANS, fontSize: vertical ? 40 : 34, fontWeight: 600, color: C.fg, letterSpacing: "-0.01em" }}>{row.name}</div>
                    {vertical ? (
                      <div style={{ marginTop: 12, display: "flex", alignItems: "center", gap: 12 }}>
                        <SignalChip text={row.signal} vertical />
                        <span style={{ fontFamily: MONO, fontSize: 19, color: C.dim }}>{row.age}</span>
                      </div>
                    ) : (
                      <div style={{ marginTop: 4, fontFamily: MONO, fontSize: 16, color: C.dim }}>{row.domain}</div>
                    )}
                  </div>
                  {!vertical && (
                    <div style={{ width: 440, display: "flex", alignItems: "center", gap: 14 }}>
                      <SignalChip text={row.signal} />
                      <span style={{ fontFamily: MONO, fontSize: 16, color: C.dim }}>{row.age}</span>
                    </div>
                  )}
                  <div style={{ width: vertical ? 150 : 200, display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 10 }}>
                    <span style={{ fontFamily: MONO, fontSize: vertical ? 58 : 50, fontWeight: 500, color: hot > 0.5 ? C.accent : C.fg, lineHeight: 1 }}>{score}</span>
                    <div style={{ width: vertical ? 130 : 170, height: 3, background: C.line, borderRadius: 2 }}>
                      <div style={{ width: `${score}%`, height: "100%", borderRadius: 2, background: hot > 0.5 ? C.accent : "#9A9AA3" }} />
                    </div>
                  </div>
                  {isLock && lock > 0 && <LockRing p={lock} />}
                </div>
              );
            })}
            {cursorP > 0 && (
              <Cursor
                x={lerp(cursorP, [0, 1], [panelW * 0.9, panelW * (vertical ? 0.42 : 0.3)])}
                y={lerp(cursorP, [0, 1], [rowH * 3.2, rowH * 1.55])}
                pressed={frame >= lockAt && frame < lockAt + 5}
              />
            )}
          </div>
        </TiltPanel>
        <Stamp at={acquiredAt} text="TARGET ACQUIRED" color={C.accent} size={vertical ? 64 : 70} rotate={-6} style={{ left: "58%", top: "86%" }} />
      </div>
    </ChapterFrame>
  );
};

const SignalChip: React.FC<{ text: string; vertical?: boolean }> = ({ text, vertical }) => (
  <span
    style={{
      fontFamily: MONO,
      fontSize: vertical ? 21 : 18,
      color: C.fg,
      padding: "7px 12px",
      border: `1px solid ${C.lineStrong}`,
      background: C.surface2,
      borderRadius: 6,
      whiteSpace: "nowrap",
    }}
  >
    <span style={{ color: C.muted }}>Signal: </span>
    {text}
  </span>
);

/** Fire-control corner brackets that snap from wide to tight around the locked row. */
const LockRing: React.FC<{ p: number }> = ({ p }) => {
  const grow = (1 - p) * 22;
  const arm = 24;
  const s = `2px solid ${C.accent}`;
  const corner = (pos: React.CSSProperties, b: React.CSSProperties) => <span style={{ position: "absolute", width: arm, height: arm, ...pos, ...b }} />;
  return (
    <div style={{ position: "absolute", top: 4 - grow, bottom: 4 - grow, left: 8 - grow, right: 8 - grow, opacity: p, pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, border: `1px solid ${alpha(C.accent, 0.35)}`, borderRadius: 4 }} />
      {corner({ left: 0, top: 0 }, { borderLeft: s, borderTop: s })}
      {corner({ right: 0, top: 0 }, { borderRight: s, borderTop: s })}
      {corner({ left: 0, bottom: 0 }, { borderLeft: s, borderBottom: s })}
      {corner({ right: 0, bottom: 0 }, { borderRight: s, borderBottom: s })}
    </div>
  );
};

const Cursor: React.FC<{ x: number; y: number; pressed: boolean }> = ({ x, y, pressed }) => (
  <svg
    width={30}
    height={30}
    viewBox="0 0 24 24"
    style={{ position: "absolute", left: x, top: y, transform: `scale(${pressed ? 0.86 : 1})`, filter: "drop-shadow(0 4px 10px rgba(0,0,0,0.6))", zIndex: 5 }}
  >
    <path d="M4 2 L4 19 L8.5 14.8 L11.4 21.5 L14.2 20.3 L11.3 13.7 L17.5 13.7 Z" fill={C.fg} stroke={C.bg} strokeWidth={1.2} strokeLinejoin="round" />
  </svg>
);

/** 600–960f. Operation card → "Can you spot them?" radar → three signals flare → target locked. */
export const Scene03_Recon: React.FC = () => (
  <AbsoluteFill>
    <Sequence durationInFrames={RADAR_AT} name="Mission card">
      <MissionCard />
    </Sequence>
    <Sequence from={RADAR_AT} durationInFrames={FEED_AT - RADAR_AT} name="Radar">
      <Radar />
    </Sequence>
    <Sequence from={FEED_AT} name="Feed + lock">
      <Feed />
    </Sequence>
  </AbsoluteFill>
);
