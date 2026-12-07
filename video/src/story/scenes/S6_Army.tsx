import React from "react";
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { MONO, SANS } from "../../fonts";
import { alpha } from "../../theme";
import { EASE, EASE_IN_OUT, lerp } from "../../components/anim";
import { FoxMark } from "../../components/FoxMark";
import { Plate } from "../components/Plate";
import { Icon, type IconName } from "../icons";
import { Ground, Mono, Note, Pop, useStage } from "../kit";
import { S } from "../theme";
import { SCENES, at } from "../timeline";
import { StarMark } from "./S0_Dream";

const D = SCENES.army.duration;

const B = {
  agents: at("r1", "agents"),
  recognized: at("r1", "recognized"),
  strategy: at("r2", "strategy"),
  company: at("r2", "Company"),
  many: at("r2", "many"),
  build: at("r2", "build"),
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
  fox: at("rf", "fox"),
  laws: [at("rf", "guess"), at("rf", "listens"), at("rf", "calculates"), at("rf", "dives")],
  mark: at("r5", "mark"),
  logo: at("r5", "logo"),
  first: at("r6", "first"),
  theArmy: at("r6", "the", 1),
  is: at("r6", "is"),
  real: at("r6", "real"),
  next: at("r7"),
  sales: at("r7", "sales"),
  big: at("r7", "big"),
  iot: at("r7", "Internet"),
  drones: at("r7", "drones"),
  robots: at("r7", "robots"),
  deep: at("r7", "deep"),
  limitless: at("r7", "limitless"),
  bio: at("rb"),
  biology: at("rb", "biology"),
  code: at("rb", "code"),
  domain: at("rb", "domain"),
  bigger: at("rb", "bigger"),
};

/** Other strategy games Z names: Advance Wars from Z's own LinkedIn post, the rest from Z's profile. */
const GAMES = ["Advance Wars", "Civilization VI", "Beyond All Reason", "and many more"];

/** The four laws from Z's Redfox Dynamics manifesto (Notion, May 2026). */
const LAWS = ["The Redfox Leap", "The Lone Hunter", "Biological Architecture", "Continuous Kinematics"];

/**
 * What Redfox could become. Only the first is a product today. The middle three are things Z says they
 * have tinkered with; deep tech is a maybe. Each card is labelled as what it is.
 */
const NEXT: { title: string; tag: string; icon: IconName; at: number; live?: boolean }[] = [
  { title: "AI sales rep", tag: "Mission 01", icon: "mail", at: B.sales, live: true },
  { title: "Internet of Things", tag: "Tinkered", icon: "chip", at: B.iot },
  { title: "Drones", tag: "Tinkered", icon: "drone", at: B.drones },
  { title: "Robots", tag: "Tinkered", icon: "robot", at: B.robots },
  { title: "Deep tech", tag: "Next?", icon: "atom", at: B.deep },
];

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
 * 06. The payoff. Agents are scattered dots until Z recognizes the shape: a general's map, from the
 * strategy games Z grew up on. One unit takes an order; the four squads become Redfox's pipeline; the
 * mark from the dream lands as the logo. Then what it could become.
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
  const armed = f >= B.first - 4;
  const finale = armed && f < B.next - 4;
  const shelf = lerp(f, [B.strategy - 8, B.strategy + 2], [0, 1]) - lerp(f, [B.general - 12, B.general - 2], [0, 1]);
  const board = lerp(f, [B.next - 12, B.next + 2], [0, 1]);
  const boardOut = lerp(f, [B.bio - 14, B.bio - 4], [1, 0]);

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
      <Plate name="wartable" from={B.recognized} to={B.agent - 8} opacity={0.4} rate={0.5} />
      <Plate name="hangar" from={B.iot - 14} to={B.bio - 4} opacity={0.42} rate={0.5} />
      <AbsoluteFill style={{ transform: `scale(${1 + zoom * 1.15})`, transformOrigin: `${focus[0]}px ${focus[1]}px`, opacity: (1 - 0.8 * shelf) * (1 - 0.8 * board) }}>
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
          {armed &&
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
            {armed ? <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, color: S.gold, lineHeight: 1 }}>Z</div> : <Icon name="star" size={44} color={S.gold} stroke={1.8} />}
          </div>
        </Pop>
        {f >= B.general && f < B.agent - 8 && (
          <Mono size={20} color={S.gold} style={{ position: "absolute", left: cmd[0] + 62, top: cmd[1] - 12, opacity: lerp(f, [B.general, B.general + 6], [0, 1]) }}>One general</Mono>
        )}
      </AbsoluteFill>

      {/* the games */}
      {shelf > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: R.y + R.h * 0.1, display: "flex", flexDirection: "column", alignItems: "center", gap: 26, opacity: shelf }}>
          <Mono size={vertical ? 24 : 22}>The games I grew up on</Mono>
          <Pop at={B.company - 6} from={0.8}>
            {/* Company of Heroes logo: property of its publisher, shown to name the game Z plays. */}
            <div style={{ position: "relative", width: 620, height: 190, overflow: "hidden" }}>
              <Img src={staticFile("story/coh-logo.png")} style={{ position: "absolute", left: 0, top: -76, width: 620, filter: "invert(1) brightness(1.35) contrast(1.05)" }} />
            </div>
          </Pop>
          <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 14, maxWidth: vertical ? 920 : 1300 }}>
            {GAMES.map((game, i) => (
              <Pop key={game} at={B.many - 6 + i * 4}>
                <Mono size={vertical ? 24 : 22} color={i === GAMES.length - 1 ? S.gold : S.fg} style={{ padding: "12px 18px", border: `1.5px solid ${i === GAMES.length - 1 ? alpha(S.gold, 0.6) : S.lineStrong}`, borderRadius: 10, background: alpha(S.bg, 0.7) }}>{game}</Mono>
              </Pop>
            ))}
          </div>
          <Pop at={B.build - 8}>
            <Note title="COH" meta="Notion · build order · Jul 2024" width={vertical ? 760 : 820} size={vertical ? 30 : 30}>
              3 Pioneer · 3 Motor · 3 MG · 3 Bazo · 3 Mortar
            </Note>
          </Pop>
        </div>
      )}

      {/* why a fox: the four laws of the manifesto */}
      {f >= B.fox - 6 && f < B.mark && (
        <div style={{ position: "absolute", left: 0, right: 0, top: lock[1] + (vertical ? 160 : 148), display: "flex", flexWrap: "wrap", justifyContent: "center", gap: 12, padding: "0 40px", opacity: lerp(f, [B.fox - 6, B.fox + 2, B.mark - 8, B.mark - 1], [0, 1, 1, 0]) }}>
          <Mono size={vertical ? 19 : 18} color={S.dim} style={{ padding: "10px 4px" }}>Manifesto · May 2026</Mono>
          {LAWS.map((law, i) => {
            const lit = f >= B.laws[i];
            return (
              <Mono key={law} size={vertical ? 20 : 19} color={lit ? S.fg : S.dim} style={{ padding: "10px 14px", border: `1.5px solid ${lit ? S.fox : S.lineStrong}`, borderRadius: 10, background: alpha(S.bg, 0.75), boxShadow: lit ? `0 0 18px ${alpha(S.fox, 0.3)}` : undefined }}>{`0${i + 1} ${law}`}</Mono>
            );
          })}
        </div>
      )}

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
        <div style={{ position: "absolute", left: 0, right: 0, top: lock[1], transform: "translateY(-50%)", textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 170 : 190, lineHeight: 0.95, letterSpacing: "-0.05em", textTransform: "uppercase", opacity: lerp(f, [B.next - 14, B.next - 5], [1, 0]) }}>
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

      {/* what it could become */}
      {f >= B.next - 10 && boardOut > 0 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: lock[1] - (vertical ? 400 : 250), display: "flex", flexDirection: "column", alignItems: "center", opacity: board * boardOut }}>
          <div style={{ display: "flex", gap: 18, marginBottom: 26, maskImage: "linear-gradient(90deg, transparent, black 30%, black 70%, transparent)", WebkitMaskImage: "linear-gradient(90deg, transparent, black 30%, black 70%, transparent)" }}>
            {Array.from({ length: vertical ? 9 : 15 }, (_, i) => (
              <div key={i} style={{ width: 84, height: 84, borderRadius: 14, border: `2px dashed ${f >= B.limitless ? alpha(S.gold, 0.8) : S.lineStrong}`, opacity: lerp(f, [B.big - 4 + i, B.big + 8 + i], [0, 0.55]) + 0.45 * lerp(f, [B.limitless, B.limitless + 10], [0, 1]), transform: `scale(${1 + 0.08 * lerp(f, [B.limitless, B.limitless + 6, B.limitless + 18], [0, 1, 0])})` }} />
            ))}
          </div>
          <Mono size={vertical ? 24 : 22} color={S.fg} style={{ marginBottom: 12 }}>What this could become</Mono>
          <div style={{ fontFamily: SANS, fontWeight: 500, fontStyle: "italic", fontSize: vertical ? 24 : 24, color: S.muted, marginBottom: 20, textAlign: "center", padding: "0 40px", opacity: lerp(f, [B.big - 4, B.big + 8], [0, 1]) }}>“One single mastermind can run a massive software empire.” <span style={{ fontStyle: "normal", color: S.dim }}>Redfox manifesto, May 2026</span></div>
          <div style={{ display: "grid", gridTemplateColumns: vertical ? "repeat(3, 300px)" : "repeat(5, 300px)", gap: vertical ? 16 : 20, justifyContent: "center" }}>
            {NEXT.map((n, i) => {
              const lit = f >= n.at - 2;
              const tone = n.live ? S.fox : S.gold;
              return (
                <Pop key={n.title} at={n.live ? B.next - 4 : n.at - 6} from={0.85}>
                  <div style={{ height: vertical ? 232 : 280, padding: vertical ? 18 : 24, borderRadius: 18, border: n.live ? `2px solid ${S.fox}` : `2px dashed ${lit ? alpha(S.gold, 0.7) : S.lineStrong}`, background: alpha(n.live ? S.fox : S.bg, n.live ? 0.12 : 0.72), boxShadow: n.live && lit ? `0 0 44px ${alpha(S.fox, 0.3)}` : undefined, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <Mono size={vertical ? 15 : 17} color={n.live ? S.fox : S.muted} spacing="0.12em">{n.tag}</Mono>
                      {n.live ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 8, opacity: lit ? 1 : 0 }}>
                          <span style={{ width: 11, height: 11, borderRadius: "50%", background: S.fox, boxShadow: `0 0 10px ${S.fox}` }} />
                          <Mono size={17} color={S.fox}>Live</Mono>
                        </div>
                      ) : (
                        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: lit ? S.gold : S.dim, lineHeight: 1 }}>{n.tag === "Next?" ? "?" : ""}</div>
                      )}
                    </div>
                    <Icon name={n.icon} size={vertical ? 70 : 88} color={lit ? tone : S.dim} stroke={1.3} style={{ transform: `scale(${1 + 0.12 * lerp(f, [n.at - 2, n.at + 4, n.at + 12], [0, 1, 0])})` }} />
                    <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 27 : 32, letterSpacing: "-0.03em", lineHeight: 1.05, color: lit ? S.fg : S.muted }}>{n.title}</div>
                  </div>
                </Pop>
              );
            })}
          </div>
        </div>
      )}

      {/* why biology: code was self-taught, the degree is the next domain, and both serve the plan */}
      {f >= B.bio - 6 && (
        <div style={{ position: "absolute", left: 0, right: 0, top: lock[1] - (vertical ? 470 : 250), display: "flex", flexDirection: "column", alignItems: "center", gap: vertical ? 22 : 30, opacity: lerp(f, [B.bio - 6, B.bio + 4], [0, 1]) }}>
          <Mono size={vertical ? 24 : 22} color={S.fg}>Why biology, not computer science</Mono>
          <div style={{ display: "flex", flexDirection: vertical ? "column" : "row", alignItems: "center", gap: vertical ? 14 : 24 }}>
            {[
              { icon: "code" as IconName, tag: "Self-taught · since 2020", title: "Code", at: B.code - 14, tone: S.gold as string },
              { icon: "dna" as IconName, tag: "BS Biology · AdZU", title: "Biology", at: B.domain - 22, tone: S.ok as string },
            ].map((c, i) => (
              <React.Fragment key={c.title}>
                {i === 1 && <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 50 : 70, color: S.dim, lineHeight: 0.8, opacity: f >= c.at ? 1 : 0 }}>+</div>}
                <Pop at={c.at} from={0.85}>
                  <div style={{ width: vertical ? 760 : 350, height: vertical ? 150 : 300, padding: vertical ? "20px 30px" : 28, borderRadius: 18, border: `2px solid ${alpha(c.tone, 0.7)}`, background: alpha(c.tone, 0.07), display: "flex", flexDirection: vertical ? "row" : "column", alignItems: vertical ? "center" : "flex-start", justifyContent: vertical ? "flex-start" : "space-between", gap: vertical ? 30 : 20 }}>
                    <Icon name={c.icon} size={vertical ? 96 : 96} color={c.tone} stroke={1.3} />
                    <div>
                      <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 54, letterSpacing: "-0.03em", lineHeight: 1 }}>{c.title}</div>
                      <Mono size={17} spacing="0.12em" style={{ marginTop: 12 }}>{c.tag}</Mono>
                    </div>
                  </div>
                </Pop>
              </React.Fragment>
            ))}
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 50 : 70, color: S.dim, lineHeight: 0.8, opacity: f >= B.bigger - 8 ? 1 : 0 }}>=</div>
            {/* Z's own lifetime plan, written at 17. Two lines are shown; the rest stays Z's to tell. */}
            <Pop at={B.bigger - 8} from={0.85}>
              <Note title="Lifetime plan" meta="Notion · Sep 2024 · age 17" width={vertical ? 760 : 560} size={vertical ? 30 : 28} style={{ border: `2px solid ${S.fox}`, boxShadow: `0 0 50px ${alpha(S.fox, 0.25)}`, minHeight: vertical ? undefined : 300 }}>
                <div style={{ color: S.muted }}>Age 17 · startups</div>
                <div style={{ color: S.fg, fontWeight: 800 }}>Age 30 · <span style={{ color: S.ok }}>major scientific breakthrough</span></div>
                {["Age 35", "Age 50", "Age 60"].map((age, i) => (
                  <div key={age} style={{ display: "flex", alignItems: "center", gap: 12, color: S.dim }}>
                    {age} ·
                    <span style={{ display: "inline-block", width: 150 + i * 46, height: 20, borderRadius: 5, background: S.lineStrong }} />
                  </div>
                ))}
                <Mono size={15} color={S.fox} style={{ marginTop: 10 }}>The rest: classified</Mono>
              </Note>
            </Pop>
          </div>
        </div>
      )}
    </Ground>
  );
};
