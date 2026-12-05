import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { C, alpha } from "../theme";
import { MONO } from "../fonts";
import { HUD_RANGES, SCENES } from "../timeline";
import { lerp } from "./anim";
import { useLayout } from "./layout";

const PHASES: [number, string][] = [
  [SCENES.attack.from, "INBOX DEFENSE"],
  [SCENES.recon.from, "RECON"],
  [SCENES.enrich.from, "ENRICH"],
  [SCENES.execute.from, "EXECUTE"],
  [SCENES.handoff.from, "REPLY LINE"],
  [SCENES.vision.from, "DEBRIEF"],
];

const pad = (n: number, w = 2) => String(Math.floor(n)).padStart(w, "0");

/**
 * Tactical heads-up display over the whole film: corner brackets, mission clock, REC light,
 * phase readout and link status. It frames everything like footage from an operations console.
 */
export const HUD: React.FC = () => {
  const frame = useCurrentFrame();
  const { vertical, width, height } = useLayout();
  const range = HUD_RANGES.find(([a, b]) => frame >= a && frame < b);
  if (!range) return null;

  const boot = lerp(frame, [range[0], range[0] + 10], [0, 1]);
  const alert = frame < SCENES.reveal.from;
  const phase = [...PHASES].reverse().find(([f]) => frame >= f)?.[1] ?? "";
  const blink = Math.floor(frame / 15) % 2 === 0;
  const ix = vertical ? 34 : 30;
  const top = vertical ? 112 : 28;
  const bottom = vertical ? 112 : 28;
  const arm = (vertical ? 70 : 56) * boot;
  const fs = vertical ? 17 : 14;
  const line = alpha(C.fg, 0.35);

  const corner = (pos: React.CSSProperties, sides: ("Top" | "Bottom" | "Left" | "Right")[]) => (
    <div
      style={{
        position: "absolute",
        width: arm,
        height: arm,
        ...pos,
        ...Object.fromEntries(sides.map((s) => [`border${s}`, `1.5px solid ${line}`])),
      }}
    />
  );
  const text: React.CSSProperties = { position: "absolute", fontFamily: MONO, fontSize: fs, letterSpacing: "0.16em", color: C.dim, opacity: boot, whiteSpace: "nowrap" };
  const clock = `T+${pad(frame / 1800)}:${pad((frame / 30) % 60)}:${pad(frame % 30)}`;

  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <AbsoluteFill style={{ background: `repeating-linear-gradient(0deg, ${alpha("#FFFFFF", 0.016)} 0px, ${alpha("#FFFFFF", 0.016)} 1px, transparent 1px, transparent 3px)` }} />
      {corner({ left: ix, top }, ["Top", "Left"])}
      {corner({ right: ix, top }, ["Top", "Right"])}
      {corner({ left: ix, bottom }, ["Bottom", "Left"])}
      {corner({ right: ix, bottom }, ["Bottom", "Right"])}

      <div style={{ ...text, left: ix + 22, top: top + 18 }}>
        <div>REDFOX // OPS</div>
        <div style={{ marginTop: 6, display: "flex", alignItems: "center", gap: 8, color: alert ? C.bad : C.muted }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: alert ? C.bad : C.accent, opacity: alert && !blink ? 0.25 : 1 }} />
          {alert ? "ALERT" : "OP: FIRST REPLY"} <span style={{ color: C.dim }}>· {phase}</span>
        </div>
      </div>

      <div style={{ ...text, right: ix + 22, top: top + 18, textAlign: "right" }}>
        <div style={{ color: C.muted }}>{clock}</div>
        <div style={{ marginTop: 6, display: "flex", justifyContent: "flex-end", alignItems: "center", gap: 8 }}>
          <span style={{ width: 8, height: 8, borderRadius: "50%", background: C.bad, opacity: blink ? 1 : 0.2 }} />
          REC
        </div>
      </div>

      <div style={{ ...text, left: ix + 22, bottom: bottom + 18, display: "flex", alignItems: "flex-end", gap: 10 }}>
        <span style={{ display: "flex", alignItems: "flex-end", gap: 3 }}>
          {[0, 1, 2, 3, 4].map((i) => {
            const on = i < 3 + Math.floor(random(`bars-${Math.floor(frame / 6)}`) * 3);
            return <span key={i} style={{ width: 4, height: 4 + i * 3, background: on ? C.muted : C.line }} />;
          })}
        </span>
        LINK SECURE
      </div>
      <div style={{ ...text, right: ix + 22, bottom: bottom + 18 }}>SECTOR 04 · GRID 7G</div>

      {/* Center crosshair ticks, very faint */}
      <div style={{ position: "absolute", left: width / 2 - 8, top: height / 2, width: 16, height: 1, background: alpha(C.fg, 0.08 * boot) }} />
      <div style={{ position: "absolute", left: width / 2, top: height / 2 - 8, width: 1, height: 16, background: alpha(C.fg, 0.08 * boot) }} />
    </AbsoluteFill>
  );
};
