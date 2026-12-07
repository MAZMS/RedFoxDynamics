import React from "react";
import { random, useCurrentFrame } from "remotion";
import { MONO, SANS } from "../../fonts";
import { alpha } from "../../theme";
import { EASE, lerp } from "../../components/anim";
import { Plate } from "../components/Plate";
import { Icon, type IconName } from "../icons";
import { Art, Card, Copy, Ground, Mono, Pop, Shot, Slam } from "../kit";
import { S } from "../theme";
import { SCENES, at } from "../timeline";

const D = SCENES.lockdown.duration;

const B = {
  pandemic: at("l1", "pandemic"),
  shut: at("l1", "shut"),
  laptop: at("l1", "laptop"),
  before: at("l2", "before"),
  nobody: at("l2", "Nobody"),
  just: at("l2", "Just"),
  code: at("l3", "code"),
  games: at("l3", "games"),
  youtube: at("l3", "YouTube"),
  threeD: at("l3", "3D"),
  music: at("l3", "Music"),
  rich: at("l4", "rich"),
  allowance: at("l4", "allowance"),
  gift: at("l4", "gift"),
  crypto: at("l4", "crypto"),
  scam: at("l5", "scam"),
  lesson: at("l5", "lesson"),
  school: at("l6", "school"),
  honor: at("l6", "honor"),
  night: at("l6", "night"),
  failing: at("l6", "failing"),
};

const COLS = 9;
const ROWS = 5;
const KEEP = 2 * COLS + 4; // the one window that stays lit

const ERRORS = [
  "SyntaxError: invalid syntax",
  "NameError: name 'player' is not defined",
  "TypeError: 'NoneType' object is not callable",
  "IndexError: list index out of range",
  "RecursionError: maximum recursion depth exceeded",
];

const SKILLS: { icon: IconName; label: string; at: number; x: number; y: number }[] = [
  { icon: "code", label: "Code", at: B.code, x: 45, y: 60 },
  { icon: "pad", label: "Games", at: B.games, x: 325, y: 60 },
  { icon: "play", label: "YouTube", at: B.youtube, x: 605, y: 60 },
  { icon: "cube", label: "3D", at: B.threeD, x: 185, y: 370 },
  { icon: "note", label: "Music", at: B.music, x: 465, y: 370 },
];

/** 03. Lockdown: a laptop, no one to ask, everything tried at once. And the first expensive lesson. */
export const S3_Lockdown: React.FC = () => {
  const f = useCurrentFrame();
  const scammed = f >= B.scam;
  const climb = lerp(f, [B.rich - 6, B.crypto + 10], [0, 1], EASE);
  const crash = lerp(f, [B.scam, B.scam + 5], [0, 1]);
  const jitter = scammed && f < B.scam + 10 ? (random(`j${f}`) - 0.5) * 22 : 0;
  // The chart: a promise that climbs, then falls through the floor.
  const pts: [number, number][] = [[70, 400], [200, 372], [320, 330], [440, 268], [560, 190], [680, 96]];
  const shown = pts.map(([x, y]) => [x, y + (430 - y) * crash] as [number, number]);
  const line = shown.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("");
  const tone = scammed ? S.bad : S.gold;

  return (
    <Ground duration={D} tint={scammed && f < B.school - 10 ? S.bad : S.cold} strength={0.09}>
      <Plate name="laptop" from={B.laptop - 10} to={B.code - 10} opacity={0.38} rate={0.5} />
      <Copy
        end={D}
        pages={[
          { label: "2020", lines: [{ t: "The world", at: B.pandemic }, { t: "shut down.", at: B.shut, color: S.cold }, { t: "I got a laptop.", at: B.laptop - 4, color: S.gold }] },
          { lines: [{ t: "Before ChatGPT.", at: B.before }, { t: "Nobody to ask.", at: B.nobody, color: S.cold }] },
          { label: "So I taught myself", lines: [{ t: "Code. Games.", at: B.code }, { t: "YouTube. 3D.", at: B.youtube }, { t: "Music.", at: B.music, color: S.gold }] },
          { lines: [{ t: "Get rich", at: B.rich - 4 }, { t: "fast.", at: B.rich + 6, color: S.gold }] },
          { lines: [{ t: "It was a scam.", at: B.scam, color: S.bad }, { t: "Lesson: paid.", at: B.lesson }] },
          { lines: [{ t: "Honor student", at: B.honor - 6 }, { t: "by day.", at: B.honor + 6 }, { t: "Failing by night.", at: B.night, color: S.cold }], size: 74 },
        ]}
      />

      <Art>
        {/* the lights go out, one stays on */}
        <Shot from={0} to={B.before - 8}>
          {Array.from({ length: COLS * ROWS }, (_, i) => {
            const c = i % COLS;
            const r = Math.floor(i / COLS);
            const off = i === KEEP ? Infinity : B.shut + random(`w${i}`) * 24;
            const on = f < off ? 1 : lerp(f, [off, off + 4], [1, 0.06]);
            const grow = i === KEEP ? lerp(f, [B.laptop - 10, B.laptop + 6], [0, 1], EASE) : 0;
            return (
              <div
                key={i}
                style={{
                  position: "absolute",
                  left: 71 + c * 86,
                  top: 90 + r * 100,
                  width: 70,
                  height: 84,
                  borderRadius: 6,
                  background: alpha("#F0CF8E", 0.85 * on),
                  border: `1px solid ${alpha("#F0CF8E", 0.25)}`,
                  boxShadow: on > 0.5 ? `0 0 ${18 + grow * 40}px ${alpha("#F0CF8E", 0.35)}` : undefined,
                  opacity: i === KEEP ? 1 - grow : 1,
                }}
              />
            );
          })}
          <Pop at={B.laptop - 8} from={0.3} dur={18} style={{ position: "absolute", left: 250, top: 130 }}>
            <Icon name="laptop" size={400} color={S.gold} stroke={1.1} style={{ filter: `drop-shadow(0 0 30px ${alpha(S.gold, 0.6)})` }} />
          </Pop>
        </Shot>

        {/* just me and the error messages */}
        <Shot from={B.before - 8} to={B.code - 10}>
          <Card style={{ position: "absolute", left: 30, top: 70, width: 840, height: 540, overflow: "hidden" }}>
            <div style={{ height: 56, borderBottom: `1.5px solid ${S.line}`, display: "flex", alignItems: "center", gap: 10, padding: "0 22px" }}>
              {[0, 1, 2].map((i) => (
                <span key={i} style={{ width: 13, height: 13, borderRadius: "50%", background: S.lineStrong }} />
              ))}
              <Mono size={18} style={{ marginLeft: 14 }}>my_first_game.py</Mono>
            </div>
            <div style={{ padding: "26px 30px", fontFamily: MONO, fontSize: 26, lineHeight: 1.75 }}>
              <div style={{ color: S.fg }}>$ python my_first_game.py</div>
              {ERRORS.map((e, i) => {
                const a = B.before + 4 + i * 13;
                return f >= a ? (
                  <div key={i} style={{ color: S.bad, opacity: lerp(f, [a, a + 3], [0, 1]), whiteSpace: "nowrap" }}>
                    {e}
                  </div>
                ) : null;
              })}
              {f >= B.nobody && (
                <div style={{ color: S.muted, marginTop: 14 }}>
                  $ help<span style={{ opacity: Math.floor(f / 8) % 2 }}>_</span>
                </div>
              )}
            </div>
          </Card>
          <Pop at={B.before + 2} style={{ position: "absolute", right: 10, top: 34 }}>
            <Mono size={20} color={S.cold} style={{ padding: "10px 16px", border: `1.5px solid ${alpha(S.cold, 0.5)}`, borderRadius: 10, background: S.bg }}>ChatGPT · not released yet</Mono>
          </Pop>
        </Shot>

        {/* everything, at once */}
        <Shot from={B.code - 10} to={B.rich - 10}>
          {SKILLS.map((k) => {
            const lit = lerp(f, [k.at - 2, k.at + 8], [0, 1], EASE);
            return (
              <Pop key={k.label} at={B.code - 8} style={{ position: "absolute", left: k.x, top: k.y }}>
                <Card
                  tone={lit > 0.5 ? S.gold : S.line}
                  style={{ width: 250, height: 270, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22, transform: `scale(${1 + 0.07 * lerp(f, [k.at - 2, k.at + 4, k.at + 12], [0, 1, 0])})`, boxShadow: lit > 0.5 ? `0 0 34px ${alpha(S.gold, 0.25)}` : undefined, background: lit > 0.5 ? alpha(S.gold, 0.07) : S.surface }}
                >
                  <Icon name={k.icon} size={110} color={lit > 0.5 ? S.gold : S.dim} stroke={1.3} />
                  <Mono size={24} color={lit > 0.5 ? S.fg : S.dim}>{k.label}</Mono>
                </Card>
              </Pop>
            );
          })}
        </Shot>

        {/* get rich fast */}
        <Shot from={B.rich - 10} to={B.school - 10}>
          <Card tone={scammed ? S.bad : S.line} style={{ position: "absolute", left: 30 + jitter, top: 60, width: 760, height: 480 }}>
            <Mono size={20} style={{ position: "absolute", left: 28, top: 22 }} color={tone}>{scammed ? "Crypto · gone" : "Crypto · “guaranteed returns”"}</Mono>
            <svg width={760} height={480} style={{ position: "absolute", inset: 0 }} fill="none">
              {[110, 190, 270, 350, 430].map((y) => (
                <line key={y} x1={50} x2={720} y1={y} y2={y} stroke={S.line} strokeWidth={1} />
              ))}
              <path d={line} stroke={tone} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - climb} style={{ filter: `drop-shadow(0 0 10px ${alpha(tone, 0.7)})` }} />
            </svg>
          </Card>
          {[{ t: "Allowance", a: B.allowance, y: 150 }, { t: "Gift money", a: B.gift, y: 250 }].map((c) => {
            const fall = lerp(f, [c.a, c.a + 12], [0, 1], EASE);
            return f >= c.a ? (
              <div key={c.t} style={{ position: "absolute", left: 650 + (1 - fall) * 200, top: c.y, opacity: fall * (scammed ? lerp(f, [B.scam, B.scam + 8], [1, 0.3]) : 1) }}>
                <Mono size={22} color={scammed ? S.bad : S.fg} style={{ padding: "12px 18px", border: `1.5px solid ${scammed ? S.bad : S.gold}`, borderRadius: 10, background: S.bg, textDecoration: scammed ? "line-through" : undefined }}>{c.t}</Mono>
              </div>
            ) : null;
          })}
          <Slam at={B.scam} x={410} y={300} text="SCAM" color={S.bad} size={120} />
          <Pop at={B.lesson} style={{ position: "absolute", left: 30, top: 570, width: 760 }}>
            <Card style={{ padding: "22px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Mono size={22} color={S.fg}>Lesson learned</Mono>
              <Mono size={22} color={S.gold}>Paid in full</Mono>
            </Card>
          </Pop>
        </Shot>

        {/* two lives */}
        <Shot from={B.school - 10} to={D}>
          <Pop at={B.school - 8} style={{ position: "absolute", left: 30, top: 50 }}>
            <Card tone={alpha(S.gold, 0.5)} style={{ width: 400, height: 600, padding: 32, background: alpha(S.gold, 0.06) }}>
              <Mono size={22} color={S.gold}>School · day</Mono>
              <Icon name="medal" size={120} color={S.gold} stroke={1.2} style={{ margin: "30px 0 20px" }} />
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: "-0.03em", lineHeight: 1.05 }}>Honor student</div>
              <div style={{ marginTop: 26 }}>
                {[0, 1, 2, 3].map((i) => {
                  const a = B.honor + i * 6;
                  return (
                    <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 0", borderTop: `1px solid ${alpha(S.gold, 0.18)}`, opacity: f >= a ? 1 : 0.15 }}>
                      <Mono size={19} color={S.fg}>With honors</Mono>
                      <Icon name="check" size={26} color={S.gold} stroke={2.4} />
                    </div>
                  );
                })}
              </div>
            </Card>
          </Pop>
          <Pop at={B.night - 6} style={{ position: "absolute", left: 470, top: 50 }}>
            <Card style={{ width: 400, height: 600, padding: 32, background: "#090A10" }}>
              <Mono size={22} color={S.cold}>Home · night</Mono>
              <Icon name="moon" size={120} color={S.cold} stroke={1.2} style={{ margin: "30px 0 20px" }} />
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: "-0.03em", lineHeight: 1.05, color: S.muted }}>Nobody knew</div>
              <div style={{ marginTop: 26 }}>
                {[0, 1, 2, 3].map((i) => {
                  const a = B.failing + i * 6;
                  return (
                    <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 0", borderTop: `1px solid ${S.line}`, opacity: f >= a ? 1 : 0.12 }}>
                      <Mono size={19} color={S.muted}>{`Attempt 0${i + 1}`}</Mono>
                      <Icon name="x" size={26} color={S.bad} stroke={2.4} />
                    </div>
                  );
                })}
              </div>
            </Card>
          </Pop>
        </Shot>
      </Art>
    </Ground>
  );
};
