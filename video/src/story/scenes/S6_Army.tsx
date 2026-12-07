import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { MONO, SANS } from "../../fonts";
import { alpha } from "../../theme";
import { EASE, EASE_IN_OUT, lerp } from "../../components/anim";
import { FoxMark } from "../../components/FoxMark";
import { Icon } from "../icons";
import { Ground, Mono, Pop, useStage } from "../kit";
import { S } from "../theme";
import { SCENES, at } from "../timeline";
import { StarMark } from "./S0_Dream";

const D = SCENES.army.duration;

const B = {
  agents: at("r1", "agents"),
  recognized: at("r1", "recognized"),
  general: at("r2", "general"),
  army: at("r2", "army"),
  every: at("r2", "Every"),
  purpose: at("r2", "purpose"),
  agent: at("r3", "agent"),
  unit: at("r3", "unit"),
  order: at("r3", "order"),
  carries: at("r3", "carries"),
  out: at("r3", "out"),
  redfox: at("r4", "Redfox"),
  finds: at("r4", "finds"),
  studies: at("r4", "studies"),
  writes: at("r4", "writes"),
  flags: at("r4", "flags"),
  mark: at("r5", "mark"),
  logo: at("r5", "logo"),
  first: at("r6", "first"),
  theArmy: at("r6", "the", 1),
  is: at("r6", "is"),
  real: at("r6", "real"),
};

/** The four steps of the real Redfox pipeline, one squad each. */
const SQUADS = [
  { label: "Find", at: B.finds },
  { label: "Research", at: B.studies },
  { label: "Send", at: B.writes },
  { label: "Sort", at: B.flags },
];
const OX = [0.14, 0.38, 0.62, 0.86];
const OY = 0.15;
const CMD: [number, number] = [0.5, 0.93];
const FOCUS = 4; // the unit the camera pushes in on

const mixP = (a: [number, number], b: [number, number], t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

/**
 * 06. The payoff. Agents are scattered dots until Z recognizes the shape: a general's map. One unit
 * takes an order; the four squads become Redfox's pipeline; the mark from the dream lands as the logo.
 */
export const S6_Army: React.FC = () => {
  const f = useCurrentFrame();
  const { vertical, width, height } = useStage();
  const R = vertical ? { x: 70, y: 300, w: 940, h: 1040 } : { x: 160, y: 130, w: 1600, h: 740 };
  const px = ([nx, ny]: [number, number]): [number, number] => [R.x + nx * R.w, R.y + ny * R.h];
  const du = vertical ? 0.058 : 0.045;
  const uw = vertical ? 30 : 40; // unit marker width beyond the 12px dot

  const form = lerp(f, [B.recognized, B.recognized + 16], [0, 1], EASE);
  const move = lerp(f, [B.every, B.purpose + 14], [0, 1], EASE_IN_OUT);
  const zoom = lerp(f, [B.agent - 8, B.unit], [0, 1], EASE) - lerp(f, [B.redfox - 20, B.redfox - 4], [0, 1], EASE);
  const finale = f >= B.first - 4;

  const units = Array.from({ length: 12 }, (_, i) => {
    const j = Math.floor(i / 3);
    const u = i % 3;
    const scatter: [number, number] = [0.08 + random(`ax${i}`) * 0.84, 0.1 + random(`ay${i}`) * 0.62];
    const start: [number, number] = [0.2 + j * 0.2 + (u - 1) * du, 0.72 - (u === 1 ? 0.035 : 0)];
    const end: [number, number] = [OX[j] + (u - 1) * (du + 0.01), OY + 0.19 + (u === 1 ? 0 : 0.035)];
    const p = mixP(mixP(scatter, start, form), end, move);
    return { i, j, u, start, end, p: px(p), fox: f >= SQUADS[j].at };
  });
  const cmd = px(CMD);
  const focus = px(units[FOCUS].end);
  const orderP = lerp(f, [B.order - 2, B.order + 12], [0, 1], EASE);
  const status = f >= B.out ? "Done" : f >= B.carries ? "Executing" : f >= B.order + 12 ? "Order received" : "";
  const lock = px([0.5, 0.6]);
  const markH = vertical ? 150 : 130;
  const drawFox = lerp(f, [B.redfox - 2, B.redfox + 18], [0, 1], EASE);
  const dream = lerp(f, [B.mark - 2, B.logo], [0, 1], EASE);
  const landed = f >= B.logo;
  const lockupO = lerp(f, [B.first - 6, B.first + 2], [1, 0]);

  return (
    <Ground duration={D} tint={f >= B.redfox ? S.fox : S.gold} strength={finale ? 0.16 : 0.09}>
      <AbsoluteFill style={{ transform: `scale(${1 + zoom * 1.15})`, transformOrigin: `${focus[0]}px ${focus[1]}px` }}>
        {/* terrain: contour lines, only once the map is recognized */}
        <svg width={width} height={height} style={{ position: "absolute", inset: 0, opacity: form * 0.9 }} fill="none">
          {[0, 1, 2, 3, 4].map((i) => {
            const [cx, cy] = px([0.2 + random(`tx${i}`) * 0.6, 0.25 + random(`ty${i}`) * 0.45]);
            return [1, 2, 3].map((k) => (
              <ellipse key={`${i}-${k}`} cx={cx} cy={cy} rx={k * (50 + random(`tr${i}`) * 50)} ry={k * (30 + random(`ts${i}`) * 34)} transform={`rotate(${random(`ta${i}`) * 180} ${cx} ${cy})`} stroke={alpha(S.fg, 0.05)} strokeWidth={1.2} />
            ));
          })}
          {/* links between agents before they have a shape */}
          {units.slice(0, -1).map((a, i) => {
            const b = units[(i * 5 + 3) % 12];
            const o = (1 - form) * lerp(f, [B.agents + i * 2, B.agents + 8 + i * 2], [0, 1]) * (0.25 + 0.3 * Math.abs(Math.sin(f * 0.15 + i)));
            return <line key={i} x1={a.p[0]} y1={a.p[1]} x2={b.p[0]} y2={b.p[1]} stroke={S.muted} strokeWidth={1.2} opacity={o} />;
          })}
          {/* planned moves */}
          {units.map((un) => {
            const a = px(un.start);
            const b = px(un.end);
            const d = lerp(f, [B.every - 4, B.every + 14], [0, 1]);
            return d > 0 ? <line key={un.i} x1={a[0]} y1={a[1]} x2={a[0] + (b[0] - a[0]) * d} y2={a[1] + (b[1] - a[1]) * d} stroke={alpha(un.fox ? S.fox : S.gold, 0.35)} strokeWidth={1.5} strokeDasharray="5 9" /> : null;
          })}
          {/* chain of command, lit for the finale */}
          {finale &&
            units.map((un) => {
              const d = lerp(f, [B.theArmy + un.i, B.theArmy + 12 + un.i], [0, 1], EASE);
              return <line key={`c${un.i}`} x1={cmd[0]} y1={cmd[1]} x2={cmd[0] + (un.p[0] - cmd[0]) * d} y2={cmd[1] + (un.p[1] - cmd[1]) * d} stroke={S.fox} strokeWidth={2} opacity={0.5} style={{ filter: `drop-shadow(0 0 6px ${S.fox})` }} />;
            })}
          {/* the order */}
          {orderP > 0 && orderP < 1 && <line x1={cmd[0]} y1={cmd[1]} x2={cmd[0] + (focus[0] - cmd[0]) * orderP} y2={cmd[1] + (focus[1] - cmd[1]) * orderP} stroke={S.gold} strokeWidth={2} style={{ filter: `drop-shadow(0 0 6px ${S.gold})` }} />}
        </svg>

        {/* objectives */}
        {SQUADS.map((sq, j) => {
          const [x, y] = px([OX[j], OY]);
          const done = f >= sq.at;
          return (
            <Pop key={sq.label} at={B.every - 2 + j * 3} from={0.5} style={{ position: "absolute", left: x, top: y, transform: "translate(-50%, -50%)" }}>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 14 }}>
                <Mono size={vertical ? 21 : 22} color={done ? S.fg : "transparent"} style={{ height: 24 }}>{sq.label}</Mono>
                <div style={{ width: 38, height: 38, transform: `rotate(45deg) scale(${1 + 0.35 * lerp(f, [sq.at, sq.at + 4, sq.at + 12], [0, 1, 0])})`, border: `2.5px solid ${done ? S.fox : S.muted}`, background: done ? S.fox : "transparent", boxShadow: done ? `0 0 26px ${alpha(S.fox, 0.7)}` : undefined }} />
              </div>
            </Pop>
          );
        })}

        {/* agents → units */}
        {units.map((un) => {
          const born = B.agents - 14 + un.i * 2;
          if (f < born) return null;
          const col = un.fox ? S.fox : form > 0.5 ? S.gold : S.fg;
          const w = 12 + form * uw;
          const h = 12 + form * uw * 0.55;
          const pulse = lerp(f, [B.army + un.i, B.army + 4 + un.i, B.army + 12 + un.i], [0, 1, 0]) + (un.fox ? lerp(f, [SQUADS[un.j].at, SQUADS[un.j].at + 4, SQUADS[un.j].at + 12], [0, 1, 0]) : 0);
          return (
            <div key={un.i} style={{ position: "absolute", left: un.p[0], top: un.p[1], width: w, height: h, transform: `translate(-50%, -50%) scale(${1 + 0.3 * pulse})`, borderRadius: 6 + (1 - form) * 10, border: `2px solid ${col}`, background: alpha(col, form > 0.5 ? 0.14 : 0.9), opacity: lerp(f, [born, born + 6], [0, 1]), boxShadow: `0 0 ${10 + pulse * 20}px ${alpha(col, 0.5)}`, overflow: "hidden" }}>
              {form > 0.6 && (
                <svg viewBox="0 0 52 34" width="100%" height="100%" preserveAspectRatio="none" style={{ display: "block", opacity: (form - 0.6) / 0.4 }}>
                  <path d="M0 0L52 34M52 0L0 34" stroke={col} strokeWidth={1.6} />
                </svg>
              )}
            </div>
          );
        })}

        {/* one unit, one order */}
        {zoom > 0.4 && (
          <div style={{ position: "absolute", left: focus[0], top: focus[1], opacity: (zoom - 0.4) / 0.6 }}>
            <div style={{ position: "absolute", left: 0, top: 24, transform: "translateX(-50%)", fontFamily: MONO, fontSize: 10, letterSpacing: "0.2em", color: S.muted, whiteSpace: "nowrap" }}>AGENT</div>
            {status && (
              <div style={{ position: "absolute", left: 0, top: -44, transform: "translateX(-50%)", padding: "5px 9px", borderRadius: 6, border: `1px solid ${status === "Done" ? S.ok : S.gold}`, background: S.bg, fontFamily: MONO, fontSize: 10.5, letterSpacing: "0.14em", color: status === "Done" ? S.ok : S.gold, whiteSpace: "nowrap", textTransform: "uppercase" }}>
                {status}
              </div>
            )}
          </div>
        )}

        {/* the general */}
        <Pop at={B.recognized + 10} from={0.5} style={{ position: "absolute", left: cmd[0], top: cmd[1], transform: "translate(-50%, -50%)" }}>
          <div style={{ width: 84, height: 84, borderRadius: "50%", border: `2.5px solid ${f >= B.redfox ? S.fox : S.gold}`, background: S.bg, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 ${24 + 30 * lerp(f, [B.general, B.general + 5, B.general + 16], [0, 1, 0])}px ${alpha(f >= B.redfox ? S.fox : S.gold, 0.6)}`, transform: `scale(${1 + 0.25 * lerp(f, [B.general, B.general + 5, B.general + 16], [0, 1, 0])})` }}>
            {finale ? <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: S.gold, lineHeight: 1 }}>Z</div> : <Icon name="star" size={44} color={S.gold} stroke={1.8} />}
          </div>
        </Pop>
        {f >= B.general && f < B.agent - 8 && (
          <Mono size={20} color={S.gold} style={{ position: "absolute", left: cmd[0] + 62, top: cmd[1] - 12, opacity: lerp(f, [B.general, B.general + 6], [0, 1]) }}>One general</Mono>
        )}
      </AbsoluteFill>

      {/* Redfox Dynamics, and the mark from the dream */}
      {f >= B.redfox - 4 && lockupO > 0 && (
        <div style={{ position: "absolute", left: lock[0], top: lock[1], transform: "translate(-50%, -50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 22, opacity: lockupO }}>
          <div style={{ position: "relative", height: markH }}>
            <FoxMark height={markH} progress={drawFox} strokeWidth={5.5} glow={landed ? 46 : 16} />
            {f >= B.mark - 2 && (
              <div style={{ position: "absolute", left: "50%", top: "50%", transform: `translate(-50%, -50%) scale(${2.4 - 1.4 * dream})`, opacity: landed ? lerp(f, [B.logo, B.logo + 8], [1, 0]) : lerp(f, [B.mark - 2, B.mark + 8], [0, 1]) }}>
                <StarMark height={markH} draw={1} glow={22} />
              </div>
            )}
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 70 : 76, letterSpacing: "-0.04em", lineHeight: 1, opacity: lerp(f, [B.redfox + 6, B.redfox + 16], [0, 1]), whiteSpace: "nowrap" }}>Redfox Dynamics</div>
          <Mono size={vertical ? 20 : 20} color={S.muted} style={{ opacity: lerp(f, [B.finds - 8, B.finds], [0, 1]) }}>redfoxdynamics.tech</Mono>
        </div>
      )}

      {/* the line the whole film was heading for */}
      {finale && (
        <div style={{ position: "absolute", left: 0, right: 0, top: lock[1], transform: "translateY(-50%)", textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 170 : 190, lineHeight: 0.95, letterSpacing: "-0.05em", textTransform: "uppercase" }}>
          {[
            { t: "The army", a: B.theArmy, c: S.fg as string, br: vertical },
            { t: "is", a: B.is, c: S.fg as string, br: false },
            { t: "real.", a: B.real, c: S.fox as string, br: false },
          ].map((w) => {
            const p = lerp(f, [w.a, w.a + 6], [0, 1], EASE);
            return (
              <React.Fragment key={w.t}>
                <span style={{ display: "inline-block", color: w.c, opacity: f >= w.a ? p : 0, transform: `scale(${1.5 - 0.5 * p})`, margin: "0 0.12em", textShadow: w.c === S.fox ? `0 0 70px ${alpha(S.fox, 0.6)}` : undefined }}>{w.t}</span>
                {w.br && <br />}
              </React.Fragment>
            );
          })}
        </div>
      )}
    </Ground>
  );
};
