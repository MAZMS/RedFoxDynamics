import React from "react";
import { useCurrentFrame, useVideoConfig } from "remotion";
import { C, alpha } from "../theme";
import { MONO } from "../fonts";
import { ChapterFrame } from "../components/ChapterFrame";
import { FoxMark } from "../components/FoxMark";
import { PulseDot } from "../components/PulseDot";
import { EASE, EASE_IN_OUT, enterAt, lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { CUES, local } from "../cues";

type Pt = [number, number];
type Curve = [Pt, Pt, Pt, Pt];

const bez = ([p0, p1, p2, p3]: Curve, t: number): Pt => {
  const u = 1 - t;
  const a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
  return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
};
const d = ([p0, p1, p2, p3]: Curve) => `M${p0[0]} ${p0[1]} C${p1[0]} ${p1[1]} ${p2[0]} ${p2[1]} ${p3[0]} ${p3[1]}`;

/** Node positions for both aspect ratios. Landscape flows left→right, vertical flows top→down. */
function geometry(vertical: boolean) {
  if (!vertical) {
    const ys = [75, 225, 375, 525];
    return {
      W: 1560, H: 600,
      engine: { cx: 170, cy: 300, w: 300, h: 132 },
      senders: ys.map((y) => ({ cx: 790, cy: y, w: 320, h: 108 })),
      target: { cx: 1390, cy: 300, w: 320, h: 104 },
      legA: ys.map((y): Curve => [[320, 300], [475, 300], [475, y], [630, y]]),
      legB: ys.map((y): Curve => [[950, y], [1090, y], [1090, 300], [1230, 300]]),
    };
  }
  const xs = [117, 351, 585, 819];
  return {
    W: 936, H: 860,
    engine: { cx: 468, cy: 76, w: 470, h: 132 },
    senders: xs.map((x) => ({ cx: x, cy: 430, w: 214, h: 150 })),
    target: { cx: 468, cy: 796, w: 470, h: 104 },
    legA: xs.map((x): Curve => [[468, 142], [468, 250], [x, 250], [x, 355]]),
    legB: xs.map((x): Curve => [[x, 505], [x, 625], [468, 625], [468, 744]]),
  };
}

const LEG = 20; // frames per leg
const HOLD = 4; // frames a packet rests in its sender
const SPAWN_EVERY = 6;
const ORDER = [0, 2, 1, 3, 1, 3, 0, 2];

/** Packet timing, shared with the audio layer for delivery blips. */
export function packetPlan(start: number, end: number) {
  const packets: { spawn: number; sender: number; arrive: number }[] = [];
  for (let k = 0; start + k * SPAWN_EVERY < end; k++) {
    const spawn = start + k * SPAWN_EVERY;
    packets.push({ spawn, sender: ORDER[k % ORDER.length], arrive: spawn + LEG * 2 + HOLD });
  }
  return packets;
}
/** Packets start flowing once senders and target are up (scene-local frame). */
export const PACKETS_START = () => 78;
/** Senders come up during "infrastructure you own"; "Isolated" then pulses them. */
export const SENDERS_IN = 38;

const Box: React.FC<{ cx: number; cy: number; w: number; h: number; p: number; children: React.ReactNode; style?: React.CSSProperties }> = ({
  cx, cy, w, h, p, children, style,
}) => (
  <div
    style={{
      position: "absolute",
      left: cx - w / 2,
      top: cy - h / 2,
      width: w,
      height: h,
      background: C.surface,
      border: `1px solid ${C.line}`,
      borderRadius: 12,
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      opacity: p,
      transform: `scale(${0.9 + 0.1 * p})`,
      boxShadow: "0 30px 70px -25px rgba(0,0,0,0.9)",
      ...style,
    }}
  >
    {children}
  </div>
);

/** 1200–1530f. 03 / EXECUTE — the engine fans out to four isolated senders; packets land in the primary inbox. */
export const Scene05_Execute: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical } = useLayout();
  const g = geometry(vertical);

  const sendersAt = SENDERS_IN;
  const isolatedAt = local("execute", CUES.senders);
  const healthAt = local("execute", CUES.health);
  const primaryAt = local("execute", CUES.primary);
  const engineP = enterAt(frame, fps, 16, 16);
  const targetAt = sendersAt + 24;
  const targetP = enterAt(frame, fps, targetAt, 16);
  const packets = packetPlan(PACKETS_START(), 330 - LEG * 2 - HOLD);
  const landed = packets.filter((pk) => frame >= pk.arrive).length;
  const flash = lerp(frame, [primaryAt, primaryAt + 6, primaryAt + 40], [0, 1, 0.35]);
  const telemetry = enterAt(frame, fps, healthAt + 18, 16);
  const tilt = lerp(frame, [0, 330], [12, 5], EASE);
  const fs = vertical ? 1.12 : 1;

  return (
    <ChapterFrame index="03" label="EXECUTE" headline="Owned infrastructure. Built to land.">
      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: vertical ? 30 : 26 }}>
        <div style={{ perspective: 2400 }}>
          <div style={{ position: "relative", width: g.W, height: g.H, transform: `rotateX(${tilt}deg)` }}>
            <svg width={g.W} height={g.H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
              {g.legA.map((c, i) => {
                const p = lerp(frame, [sendersAt - 8 + i * 4, sendersAt + 14 + i * 4], [0, 1], EASE_IN_OUT);
                return <path key={`a${i}`} d={d(c)} stroke={C.lineStrong} strokeWidth={1.5} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />;
              })}
              {g.legB.map((c, i) => {
                const p = lerp(frame, [targetAt - 6 + i * 4, targetAt + 16 + i * 4], [0, 1], EASE_IN_OUT);
                return <path key={`b${i}`} d={d(c)} stroke={C.lineStrong} strokeWidth={1.5} fill="none" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - p} />;
              })}
              {packets.map((pk, k) => {
                const age = frame - pk.spawn;
                if (age < 0 || age > LEG * 2 + HOLD) return null;
                const pos = (a: number): Pt =>
                  a <= LEG ? bez(g.legA[pk.sender], EASE_IN_OUT(a / LEG)) : a <= LEG + HOLD ? g.legA[pk.sender][3] : bez(g.legB[pk.sender], EASE_IN_OUT((a - LEG - HOLD) / LEG));
                const trail = [0, 2, 4].map((lag) => pos(Math.max(0, age - lag)));
                const inside = age > LEG - 1 && age < LEG + HOLD + 1; // hidden behind the sender box
                return (
                  <g key={k} opacity={inside ? 0 : 1}>
                    {trail.map(([x, y], j) => (
                      <circle key={j} cx={x} cy={y} r={5 - j * 1.4} fill={C.accent} opacity={1 - j * 0.35} />
                    ))}
                    <circle cx={trail[0][0]} cy={trail[0][1]} r={12} fill={alpha(C.accent, 0.18)} />
                  </g>
                );
              })}
            </svg>

            <Box {...g.engine} p={engineP}>
              <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
                <FoxMark height={30 * fs} strokeWidth={6} />
                <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22 * fs, letterSpacing: "0.12em", color: C.fg }}>REDFOX ENGINE</span>
              </div>
              <span style={{ fontFamily: MONO, fontSize: 14 * fs, letterSpacing: "0.16em", color: C.dim }}>ROUTING · 4 SENDERS</span>
            </Box>

            {g.senders.map((s, i) => {
              const p = enterAt(frame, fps, sendersAt + i * 5, 14);
              const hp = enterAt(frame, fps, healthAt + i * 4, 10);
              const ping = lerp(frame, [isolatedAt + i * 4, isolatedAt + i * 4 + 4, isolatedAt + i * 4 + 26], [0, 1, 0]);
              return (
                <Box key={i} {...s} p={p} style={{ gap: vertical ? 14 : 10, borderColor: `rgba(${34 + 90 * ping}, ${34 + 90 * ping}, ${38 + 90 * ping}, 1)` }}>
                  <span style={{ fontFamily: MONO, fontSize: 24 * fs, fontWeight: 500, color: C.fg }}>{`inbox-0${i + 1}`}</span>
                  {frame >= healthAt + i * 4 ? (
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 8,
                        fontFamily: MONO,
                        fontSize: 14 * fs,
                        letterSpacing: "0.08em",
                        color: C.ok,
                        background: alpha(C.ok, 0.1),
                        border: `1px solid ${alpha(C.ok, 0.35)}`,
                        borderRadius: 999,
                        padding: "4px 10px",
                        opacity: hp,
                        transform: `scale(${0.85 + 0.15 * hp})`,
                        whiteSpace: "nowrap",
                      }}
                    >
                      <PulseDot size={7} color={C.ok} offset={i * 9} />
                      99.2% HEALTH
                    </span>
                  ) : (
                    <span style={{ fontFamily: MONO, fontSize: 14 * fs, letterSpacing: "0.14em", color: C.dim }}>ISOLATED</span>
                  )}
                </Box>
              );
            })}

            <Box
              {...g.target}
              p={targetP}
              style={{
                borderRadius: 999,
                borderColor: alpha(C.accent, 0.3 + 0.6 * flash),
                boxShadow: `0 0 ${50 * flash}px ${alpha(C.accent, 0.35 * flash)}, 0 30px 70px -25px rgba(0,0,0,0.9)`,
                gap: 6,
              }}
            >
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: 22 * fs, letterSpacing: "0.14em", color: C.fg }}>PRIMARY INBOX</span>
              <span style={{ fontFamily: MONO, fontSize: 14 * fs, letterSpacing: "0.14em", color: C.muted }}>
                LANDED <span style={{ color: C.fg }}>{landed}</span> · SPAM <span style={{ color: C.fg }}>0</span>
              </span>
            </Box>
          </div>
        </div>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            justifyContent: "center",
            gap: vertical ? "14px 30px" : 40,
            fontFamily: MONO,
            fontSize: 18 * fs,
            letterSpacing: "0.14em",
            color: C.muted,
            opacity: telemetry,
            transform: `translateY(${(1 - telemetry) * 10}px)`,
          }}
        >
          {["SPF", "DKIM", "DMARC"].map((k) => (
            <span key={k}>
              {k} <span style={{ color: C.ok }}>✓</span>
            </span>
          ))}
          <span>WARMUP <span style={{ color: C.fg }}>21D</span></span>
          <span>BOUNCE <span style={{ color: C.fg }}>0.4%</span></span>
        </div>
      </div>
    </ChapterFrame>
  );
};
