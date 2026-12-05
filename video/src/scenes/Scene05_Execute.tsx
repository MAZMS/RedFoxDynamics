import React from "react";
import { interpolate, random, useCurrentFrame, useVideoConfig } from "remotion";
import { C, alpha } from "../theme";
import { MONO, SANS } from "../fonts";
import { ChapterFrame } from "../components/ChapterFrame";
import { FoxMark } from "../components/FoxMark";
import { PulseDot } from "../components/PulseDot";
import { Shockwave, Stamp } from "../components/fx";
import { EASE, enterAt, lerp } from "../components/anim";
import { useLayout } from "../components/layout";
import { CUES, local } from "../cues";

const L = (cueGlobal: number) => local("execute", cueGlobal);
const LAUNCH = L(CUES.launch);
const SLOW = L(CUES.slowMo);
const LAND = L(CUES.landed);
const CRUISE_END = 120 + (SLOW - LAUNCH - 10) * 18.5;

/** Distance travelled along the flight axis: launch acceleration, cruise, then slow-motion final approach. */
const dist = (f: number) =>
  interpolate(f, [LAUNCH, LAUNCH + 10, SLOW, LAND], [0, 120, CRUISE_END, CRUISE_END + (LAND - SLOW) * 6], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });

// World layout along the axis, derived from the narration so each checkpoint is hit on its word.
const SENDERS_D = dist(L(CUES.senders));
const GATES = [
  { label: "SPF", d: dist(L(CUES.gate1)), at: L(CUES.gate1) },
  { label: "DKIM", d: dist(L(CUES.gate2)), at: L(CUES.gate2) },
  { label: "DMARC", d: dist(L(CUES.gate3)), at: L(CUES.gate3) },
];
const WALL = { d: dist(L(CUES.wall)), at: L(CUES.wall) };
const LAND_D = dist(LAND);
const TARGET_HALF = 180;

/** 1290–1530f. SEND → the email becomes a tracer → chase cam through owned senders, SPF/DKIM/DMARC and the spam wall → slow-mo landing. */
export const Scene05_Execute: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const { vertical, width, safeTop, safeBottom, height } = useLayout();
  const stageH = height - safeTop - (vertical ? 340 : 210) - safeBottom;
  const V = vertical ? stageH : width; // visible length along the axis
  const crossC = vertical ? width / 2 : stageH / 2; // cross-axis center
  const span = vertical ? 330 : 230; // half-length of gates
  const senderOffsets = vertical ? [-330, -110, 110, 330] : [-225, -75, 75, 225];
  const route = senderOffsets[2];

  const d = dist(frame);
  const cross = (dd: number) => route * Math.exp(-(((dd - SENDERS_D) / (vertical ? 160 : 200)) ** 2));
  const settle = lerp(frame, [LAND, LAND + 18], [0, 1], EASE);
  const cam = (1 - settle) * (d - 0.36 * V) + settle * (LAND_D + TARGET_HALF - 0.5 * V);
  const zoom = frame < LAND ? lerp(frame, [SLOW, LAND], [1, 1.22], EASE) : lerp(frame, [LAND, LAND + 16], [1.22, 1], EASE);
  const sendClick = L(CUES.sendClick);
  const shrink = lerp(frame, [sendClick + 2, LAUNCH], [1, 0], EASE);

  // world (axis d, cross c) → screen
  const P = (dd: number, c: number) => (vertical ? { left: crossC + c, top: dd - cam } : { left: dd - cam, top: crossC + c });
  const tracer = P(d, cross(d));
  const landed = frame >= LAND;

  const node = (label: React.ReactNode, dd: number, c: number, w: number, h: number, style?: React.CSSProperties) => {
    const p = P(dd, c);
    return (
      <div
        style={{
          position: "absolute",
          left: p.left - w / 2,
          top: p.top - h / 2,
          width: w,
          height: h,
          background: C.surface,
          border: `1px solid ${C.line}`,
          borderRadius: 12,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          boxShadow: "0 30px 70px -25px rgba(0,0,0,0.9)",
          ...style,
        }}
      >
        {label}
      </div>
    );
  };

  const wall = (() => {
    const passed = frame >= WALL.at;
    const w0 = P(WALL.d, -span - 70);
    const hole = lerp(frame, [WALL.at - 6, WALL.at], [0, 40]);
    const thickness = 36;
    const len = (span + 70) * 2;
    const tone = passed ? C.ok : C.bad;
    const stripes = `repeating-linear-gradient(45deg, ${alpha(tone, 0.55)} 0 10px, ${alpha(tone, 0.15)} 10px 20px)`;
    const seg = (from: number, to: number) => (
      <div
        style={{
          position: "absolute",
          left: vertical ? w0.left + from : w0.left - thickness / 2,
          top: vertical ? w0.top - thickness / 2 : w0.top + from,
          width: vertical ? to - from : thickness,
          height: vertical ? thickness : to - from,
          background: stripes,
          border: `1px solid ${tone}`,
        }}
      />
    );
    const lab = vertical ? P(WALL.d - 56, 0) : P(WALL.d, span + 110);
    return (
      <>
        {seg(0, len / 2 - hole)}
        {seg(len / 2 + hole, len)}
        <div
          style={{
            position: "absolute",
            left: lab.left,
            top: lab.top,
            transform: "translate(-50%, -50%)",
            fontFamily: MONO,
            fontWeight: 700,
            fontSize: vertical ? 24 : 22,
            letterSpacing: "0.16em",
            color: tone,
            whiteSpace: "nowrap",
          }}
        >
          {passed ? "SPAM FILTER · PASS ✓" : "SPAM FILTER"}
        </div>
      </>
    );
  })();

  const target = P(LAND_D + TARGET_HALF, 0);

  return (
    <ChapterFrame index="03" label="EXECUTE" headline="Owned infrastructure. Built to land.">
      <div style={{ position: "relative", width, height: stageH, overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, transform: `scale(${zoom})`, transformOrigin: `${tracer.left}px ${tracer.top}px` }}>
          {/* Speed streaks, fixed in the world so they rush past */}
          {Array.from({ length: 40 }).map((_, i) => {
            const p = P(i * 90 - 200, (random(`st-${i}`) - 0.5) * (vertical ? 900 : 560));
            const len = 40 + random(`sl-${i}`) * 80;
            return (
              <div
                key={i}
                style={{ position: "absolute", left: p.left, top: p.top, width: vertical ? 1 : len, height: vertical ? len : 1, background: alpha(C.fg, 0.07) }}
              />
            );
          })}

          {node(
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <FoxMark height={28} strokeWidth={6} />
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: vertical ? 22 : 20, letterSpacing: "0.12em", color: C.fg }}>REDFOX ENGINE</span>
            </div>,
            0,
            0,
            vertical ? 380 : 300,
            vertical ? 90 : 100,
          )}

          {senderOffsets.map((c, i) => {
            const hot = i === 2 && Math.abs(d - SENDERS_D) < 140;
            return (
              <React.Fragment key={i}>
                {node(
                  <>
                    <span style={{ fontFamily: MONO, fontSize: vertical ? 22 : 20, fontWeight: 500, color: C.fg }}>{`inbox-0${i + 1}`}</span>
                    <span
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: 7,
                        fontFamily: MONO,
                        fontSize: vertical ? 14 : 13,
                        color: C.ok,
                        background: alpha(C.ok, 0.1),
                        border: `1px solid ${alpha(C.ok, 0.35)}`,
                        borderRadius: 999,
                        padding: "3px 9px",
                        whiteSpace: "nowrap",
                      }}
                    >
                      <PulseDot size={6} color={C.ok} offset={i * 9} />
                      99.2% HEALTH
                    </span>
                  </>,
                  SENDERS_D,
                  c,
                  vertical ? 200 : 230,
                  vertical ? 110 : 96,
                  hot ? { borderColor: alpha(C.accent, 0.8), boxShadow: `0 0 40px ${alpha(C.accent, 0.35)}` } : undefined,
                )}
              </React.Fragment>
            );
          })}

          {GATES.map((gt) => {
            const open = lerp(frame, [gt.at - 8, gt.at - 1], [0, 46], EASE);
            const passed = frame >= gt.at;
            const color = passed ? C.ok : C.lineStrong;
            const bar = (from: number, to: number) => {
              const a = P(gt.d, from);
              return (
                <div
                  style={{
                    position: "absolute",
                    left: vertical ? a.left : a.left - 4,
                    top: vertical ? a.top - 4 : a.top,
                    width: vertical ? to - from : 8,
                    height: vertical ? 8 : to - from,
                    background: color,
                    borderRadius: 4,
                    boxShadow: passed ? `0 0 24px ${alpha(C.ok, 0.6)}` : undefined,
                  }}
                />
              );
            };
            const lab = P(gt.d, -span - 40);
            return (
              <React.Fragment key={gt.label}>
                {bar(-span, -open)}
                {bar(open, span)}
                <div
                  style={{
                    position: "absolute",
                    left: lab.left,
                    top: lab.top,
                    transform: vertical ? "translate(-100%, -50%)" : "translate(-50%, -50%)",
                    fontFamily: MONO,
                    fontWeight: 700,
                    fontSize: vertical ? 24 : 22,
                    letterSpacing: "0.12em",
                    color: passed ? C.ok : C.muted,
                    whiteSpace: "nowrap",
                    paddingRight: vertical ? 16 : 0,
                  }}
                >
                  {gt.label} {passed ? "✓" : ""}
                </div>
              </React.Fragment>
            );
          })}

          {wall}

          {node(
            <>
              <span style={{ fontFamily: MONO, fontWeight: 700, fontSize: vertical ? 26 : 24, letterSpacing: "0.14em", color: C.fg }}>PRIMARY INBOX</span>
              <span style={{ fontFamily: MONO, fontSize: vertical ? 16 : 14, letterSpacing: "0.14em", color: landed ? C.ok : C.muted }}>
                {landed ? "LANDED ✓ · SPAM 0" : "elena@kestrel.cloud"}
              </span>
            </>,
            LAND_D + TARGET_HALF,
            0,
            vertical ? 460 : 360,
            vertical ? 120 : 110,
            {
              borderRadius: 999,
              borderColor: landed ? C.ok : C.lineStrong,
              boxShadow: landed ? `0 0 ${lerp(frame, [LAND, LAND + 30], [90, 30])}px ${alpha(C.ok, 0.45)}` : "0 30px 70px -25px rgba(0,0,0,0.9)",
            },
          )}

          {frame >= LAUNCH && !landed && (
            <>
              {[0, 2, 4, 6, 8, 10].map((lag, j) => {
                const dd = dist(frame - lag * (frame > SLOW ? 0.5 : 1));
                const p = P(dd, cross(dd));
                const r = 9 - j * 1.3;
                return <div key={j} style={{ position: "absolute", left: p.left - r, top: p.top - r, width: r * 2, height: r * 2, borderRadius: "50%", background: C.accent, opacity: 1 - j * 0.16 }} />;
              })}
              <div style={{ position: "absolute", left: tracer.left - 26, top: tracer.top - 26, width: 52, height: 52, borderRadius: "50%", background: `radial-gradient(${alpha(C.accent, 0.55)}, transparent 70%)` }} />
              {frame > SLOW && (
                <div
                  style={{
                    position: "absolute",
                    left: tracer.left - 40,
                    top: tracer.top - 40,
                    width: 80,
                    height: 80,
                    borderRadius: "50%",
                    border: `1.5px solid ${alpha(C.accent, 0.7)}`,
                    transform: `scale(${1 + ((frame - SLOW) % 10) / 10})`,
                    opacity: 1 - ((frame - SLOW) % 10) / 10,
                  }}
                />
              )}
            </>
          )}
          <Shockwave at={LAND} x={target.left} y={target.top} size={1100} color={C.ok} />

          {frame < LAUNCH + 1 && (
            <div
              style={{
                position: "absolute",
                left: P(0, 0).left,
                top: P(0, 0).top,
                transform: `translate(-50%, -50%) scale(${0.15 + 0.85 * shrink})`,
                opacity: lerp(shrink, [0, 0.2], [0, 1]),
              }}
            >
              <div
                style={{
                  width: vertical ? 620 : 560,
                  background: C.surface,
                  border: `1px solid ${C.lineStrong}`,
                  borderRadius: 14,
                  padding: "20px 24px",
                  boxShadow: "0 40px 100px -20px rgba(0,0,0,0.95)",
                  opacity: enterAt(frame, fps, 0, 6),
                }}
              >
                <div style={{ fontFamily: MONO, fontSize: 15, color: C.dim, letterSpacing: "0.12em" }}>TO ELENA VANCE · KESTREL CLOUD</div>
                <div style={{ marginTop: 8, fontFamily: SANS, fontWeight: 600, fontSize: 28, color: C.fg }}>4 AEs, one pipeline gap</div>
                <div style={{ marginTop: 18, display: "flex", justifyContent: "flex-end" }}>
                  <span
                    style={{
                      fontFamily: MONO,
                      fontWeight: 700,
                      fontSize: 22,
                      letterSpacing: "0.2em",
                      color: frame >= sendClick ? C.bg : C.accent,
                      background: frame >= sendClick ? C.accent : alpha(C.accent, 0.08),
                      border: `1.5px solid ${C.accent}`,
                      borderRadius: 10,
                      padding: "12px 26px",
                      transform: `scale(${frame >= sendClick && frame < sendClick + 4 ? 0.92 : 1})`,
                      boxShadow: `0 0 ${frame >= sendClick ? 40 : 14}px ${alpha(C.accent, 0.5)}`,
                    }}
                  >
                    SEND ▸
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
        <Stamp at={LAND + 4} text="DELIVERED" color={C.ok} size={vertical ? 72 : 76} rotate={-7} style={{ left: "50%", top: vertical ? "30%" : "24%" }} />
      </div>
    </ChapterFrame>
  );
};
