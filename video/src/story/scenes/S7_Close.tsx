import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MONO, SANS } from "../../fonts";
import { alpha } from "../../theme";
import { EASE, EASE_IN_OUT, lerp } from "../../components/anim";
import { FoxMark } from "../../components/FoxMark";
import { Shockwave } from "../../components/fx";
import { MapCard } from "../components/MapCard";
import { Plate } from "../components/Plate";
import { RouteMap, mix, views } from "../components/RouteMap";
import { Icon } from "../icons";
import { Copy, Ground, Mono, Note, Pop, Shot, useSafe, useStage } from "../kit";
import { S } from "../theme";
import { SCENES, at, endOf } from "../timeline";
import { Figure } from "./S0_Dream";

const D = SCENES.close.duration;

const B = {
  name: at("c1", "Mohammad"),
  al: at("c1", "Al-Ziyad"),
  mid: at("c1", "M", 0),
  samsal: at("c1", "Samsal"),
  initials: at("c1", "initials"),
  letters: [at("c1", "M", 1), at("c1", "A"), at("c1", "Z"), at("c1", "M", 2), at("c1", "S")],
  nicks: at("cn"),
  nick: [at("cn", "Sam"), at("cn", "Mohammad"), at("cn", "Al"), at("cn", "Al-Ziyad"), at("cn", "Ziyad"), at("cn", "Maz"), at("cn", "Yad")],
  sweet: at("cn", "sweet"),
  z: at("c2", "Z"),
  nineteen: at("c3", "nineteen"),
  twenty: at("c3", "twenty"),
  december: at("c3", "December"),
  born: at("c4", "Born"),
  raised: at("c4", "Raised"),
  next: at("c4", "Next"),
  manila: at("c4", "Manila"),
  again: at("c4", "Again"),
  whole: at("c5", "whole"),
  wrong: at("c5", "wrong"),
  wasnt: at("c6", "wasn't"),
  itWas: at("c6", "It", 1),
  mine: at("c6", "mine"),
  vow: at("v1"),
  moment: at("v1", "moment"),
  seen: at("v2", "seen"),
  back: at("v2", "back"),
  wont: at("v3", "won't"),
  calling: at("v3", "This"),
  empire: at("v4"),
  page: at("v4", "page"),
  called: at("v4", "called"),
  just: at("c7", "just"),
  beginning: at("c7", "beginning"),
  of: at("c7", "of"),
  promise: at("c7", "promise"),
  footer: endOf("c7") + 14,
};

/** The full name, word by word, with the five letters that spell MAZMS marked. */
const NAME: { t: string; a: number; init: Record<number, number> }[] = [
  { t: "MOHAMMAD", a: B.name, init: { 0: 0 } },
  { t: "AL-ZIYAD", a: B.al, init: { 0: 1, 3: 2 } },
  { t: "M.", a: B.mid, init: { 0: 3 } },
  { t: "SAMSAL", a: B.samsal, init: { 0: 4 } },
];

/** What people call Z, and the letters of the full name each one comes from: [word, letter]. */
const NICKS: { t: string; from: [number, number][] }[] = [
  { t: "Sam", from: [[3, 0], [3, 1], [3, 2]] },
  { t: "Mohammad", from: [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [0, c] as [number, number]) },
  { t: "Al", from: [[1, 0], [1, 1]] },
  { t: "Al-Ziyad", from: [0, 1, 2, 3, 4, 5, 6, 7].map((c) => [1, c] as [number, number]) },
  { t: "Ziyad", from: [[1, 3], [1, 4], [1, 5], [1, 6], [1, 7]] },
  { t: "Maz", from: [[0, 0], [1, 0], [1, 3]] },
  { t: "Yad", from: [[1, 5], [1, 6], [1, 7]] },
];

/** The steps the climb was built from: every one of them a failure named earlier in the film. */
const STEPS = ["Scammed", "Never launched", "Buried", "Let it go", "Nine restarts"];

/** 07. The name, cut down to one letter. The map, and what it was all along. Then the promise. */
export const S7_Close: React.FC = () => {
  const f = useCurrentFrame();
  const { vertical, width } = useStage();
  const safe = useSafe();
  const cx = width / 2;
  const V = views(vertical);
  const zoom = lerp(f, [B.raised - 2, B.raised + 26], [0, 1], EASE_IN_OUT);
  const cam = mix(V.wide, V.ph, zoom);
  const up = lerp(f, [B.nineteen - 8, B.nineteen + 6], [0, 1], EASE);
  const zY = (vertical ? 760 : 470) - up * (vertical ? 250 : 170);
  const cardY = vertical ? 660 : 440;
  const grow = lerp(f, [B.wasnt - 2, B.mine + 10], [0, 1], EASE);
  const cell = 150;
  const gap = 26;
  const endY = vertical ? 640 : 350;
  const nick = B.nick.filter((x) => f >= x).length - 1;
  const naming = f >= B.nicks - 4;

  // the climb
  const W = vertical ? 176 : 240;
  const H = vertical ? 58 : 62;
  const x0 = cx - 2.5 * W;
  const baseY = vertical ? 900 : 630;
  const noReturn = lerp(f, [B.seen, B.back + 8], [0, 1], EASE);

  return (
    <Ground duration={D} tint={S.gold} strength={0.1}>
      <Plate name="sunrise" from={B.just - 10} to={D} opacity={0.62} rate={0.4} />

      {/* the name → MAZMS → every nickname */}
      <Shot from={0} to={B.z - 2} fade={4}>
        <Mono size={vertical ? 24 : 22} style={{ position: "absolute", left: 0, right: 0, top: vertical ? 400 : 250, textAlign: "center", opacity: lerp(f, [B.name - 14, B.name - 4], [0, 1]) }}>
          {naming ? "What people call me" : "My full name"}
        </Mono>
        <div style={{ position: "absolute", left: vertical ? 60 : 100, right: vertical ? 60 : 100, top: vertical ? 460 : 300, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: "0.32em", rowGap: 0, fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 118 : 86, lineHeight: 1.08, letterSpacing: "-0.03em" }}>
          {NAME.map((w, wi) => (
            <React.Fragment key={wi}>
              <span style={{ display: "inline-block", whiteSpace: "nowrap", opacity: f >= w.a ? lerp(f, [w.a, w.a + 5], [0, 1]) : 0 }}>
                {w.t.split("").map((ch, ci) => {
                  const k = w.init[ci];
                  const isInit = k !== undefined;
                  // While the nicknames are read out, light the letters each one is made of.
                  const inNick = naming && nick >= 0 && NICKS[nick].from.some(([a, b]) => a === wi && b === ci);
                  const hit = naming ? inNick : isInit && f >= B.letters[k];
                  const since = naming ? f - B.nick[Math.max(0, nick)] : isInit ? f - B.letters[k] : 0;
                  const dim = naming ? 0.24 : isInit ? 1 : lerp(f, [B.initials, B.initials + 12], [1, 0.26]);
                  return (
                    <span key={ci} style={{ display: "inline-block", color: hit ? S.gold : S.fg, opacity: hit ? 1 : dim, transform: hit ? `scale(${1 + 0.3 * lerp(since, [0, 4, 12], [0, 1, 0])})` : undefined, textShadow: hit ? `0 0 30px ${alpha(S.gold, 0.6)}` : undefined }}>
                      {ch}
                    </span>
                  );
                })}
              </span>
              {vertical && (wi === 0 || wi === 2) && <span style={{ flexBasis: "100%", height: 0 }} />}
            </React.Fragment>
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: vertical ? 930 : 500, display: "flex", justifyContent: "center", gap: vertical ? 22 : 34, fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 190 : 220, lineHeight: 1, letterSpacing: "-0.03em", color: S.gold, opacity: lerp(f, [B.nicks - 10, B.nicks - 3], [1, 0]) }}>
          {"MAZMS".split("").map((ch, i) => {
            const a = B.letters[i];
            const p = lerp(f, [a, a + 6], [0, 1], EASE);
            return (
              <span key={i} style={{ display: "inline-block", opacity: f >= a ? p : 0, transform: `translateY(${(1 - p) * 40}px)`, textShadow: `0 0 50px ${alpha(S.gold, 0.35)}` }}>
                {ch}
              </span>
            );
          })}
        </div>
        <div style={{ position: "absolute", left: vertical ? 50 : 80, right: vertical ? 50 : 80, top: vertical ? 950 : 540, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: vertical ? 30 : 46, rowGap: 6, alignItems: "center", fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 84 : 90, lineHeight: 1.12, letterSpacing: "-0.035em" }}>
          {NICKS.map((n, i) => {
            const a = B.nick[i];
            const p = lerp(f, [a, a + 6], [0, 1], EASE);
            return (
              <span key={n.t} style={{ display: "inline-block", color: i === nick ? S.gold : S.fg, opacity: f >= a ? p * (i === nick ? 1 : 0.38) : 0, transform: `translateY(${(1 - p) * 30}px)`, textShadow: i === nick ? `0 0 40px ${alpha(S.gold, 0.4)}` : undefined }}>
                {n.t}
              </span>
            );
          })}
          {/* the one Z is not telling */}
          {f >= B.sweet - 4 && (
            <span style={{ display: "inline-flex", alignItems: "center", gap: 14, padding: "6px 22px", borderRadius: 999, border: `2px dashed ${S.gold}`, opacity: lerp(f, [B.sweet - 4, B.sweet + 4], [0, 1]), transform: `scale(${1 + 0.12 * lerp(f, [B.sweet, B.sweet + 5, B.sweet + 14], [0, 1, 0])})` }}>
              <Icon name="heart" size={vertical ? 54 : 58} color={S.gold} stroke={2} />
              <span style={{ filter: "blur(13px)", color: S.gold }}>secret</span>
            </span>
          )}
        </div>
      </Shot>

      {/* Z */}
      <Shot from={B.z - 2} to={B.born - 10} fade={5}>
        <Shockwave at={B.z} x={cx} y={zY} size={vertical ? 1500 : 1700} color={S.gold} dur={30} />
        <div style={{ position: "absolute", left: cx, top: zY, transform: `translate(-50%, -50%) scale(${lerp(f, [B.z - 2, B.z + 8], [1.5, 1], EASE) * (1 - up * 0.48)})`, fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 620 : 560, lineHeight: 0.9, letterSpacing: "-0.05em", color: S.gold, textShadow: `0 0 100px ${alpha(S.gold, 0.5)}` }}>
          Z
        </div>
        <Mono size={vertical ? 30 : 28} color={S.fg} spacing="0.5em" style={{ position: "absolute", left: 0, right: 0, top: zY + (vertical ? 310 : 280), textAlign: "center", paddingLeft: "0.5em", opacity: lerp(f, [B.z + 8, B.z + 16], [0, 1]) * (1 - up) }}>Call me Z</Mono>
        <div style={{ position: "absolute", left: 0, right: 0, top: vertical ? 800 : 500, display: "flex", justifyContent: "center", alignItems: "center", gap: vertical ? 30 : 44, fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 230 : 240, lineHeight: 1, letterSpacing: "-0.05em", fontVariantNumeric: "tabular-nums" }}>
          <Pop at={B.nineteen}>19</Pop>
          <Pop at={B.twenty - 3}>
            <Icon name="arrow" size={vertical ? 120 : 130} color={S.dim} stroke={1.6} />
          </Pop>
          <Pop at={B.twenty} style={{ color: S.gold, textShadow: `0 0 60px ${alpha(S.gold, 0.4)}` }}>20</Pop>
        </div>
        <Pop at={B.december - 2} style={{ position: "absolute", left: 0, right: 0, top: vertical ? 1070 : 770, display: "flex", justifyContent: "center" }}>
          <Mono size={vertical ? 30 : 28} color={S.gold} spacing="0.3em">December 20</Mono>
        </Pop>
      </Shot>

      {/* the route, and the next leg */}
      <Shot from={B.born - 10} to={B.whole - 12} fade={8}>
        <RouteMap
          cam={cam}
          legs={[1, 1, 1]}
          pins={{ saudi: 1, manila: 1, jolo: 1, zamboanga: 1 }}
          next={lerp(f, [B.next, B.manila + 12], [0, 1], EASE)}
          notes={{ saudi: "Born · 2006", manila: f >= B.manila ? "Next stop" : undefined }}
          band={vertical ? [330 - zoom * 420, 960 + zoom * 1100] : undefined}
        />
      </Shot>
      <Copy end={B.whole - 12} pages={[{ label: "What's next", lines: [{ t: "Next stop:", at: B.next }, { t: "Manila.", at: B.manila, color: S.gold }, { t: "Again.", at: B.again }] }]} />

      {/* the wrong map */}
      <Shot from={B.whole - 12} to={B.vow - 12} fade={8}>
        <div style={{ position: "absolute", left: cx, top: cardY, width: 0, height: 0 }}>
          {Array.from({ length: 15 }, (_, i) => {
            const c = (i % 5) - 2;
            const r = Math.floor(i / 5) - 1;
            if (i === 7 || (vertical && Math.abs(c) > 1)) return null;
            return (
              <div key={i} style={{ position: "absolute", left: c * (cell + gap) - cell / 2, top: r * (cell + gap) - cell / 2, opacity: lerp(f, [B.wasnt - 2, B.wasnt + 12], [0.85, 0]) }}>
                <MapCard size={cell} />
              </div>
            );
          })}
          <div style={{ position: "absolute", left: -cell / 2, top: -cell / 2, transform: `rotate(${-7 * (1 - lerp(f, [B.wasnt - 2, B.wasnt + 10], [0, 1], EASE))}deg) scale(${1.15 + grow * (vertical ? 1.5 : 1.25)})` }}>
            <MapCard mine size={cell} glow={20 + grow * 60} />
          </div>
        </div>
        <Pop at={B.wrong - 6} out={B.wasnt} style={{ position: "absolute", left: 0, right: 0, top: cardY - (vertical ? 340 : 300), display: "flex", justifyContent: "center" }}>
          <Mono size={vertical ? 28 : 26} color={S.cold} spacing="0.3em">The wrong map?</Mono>
        </Pop>
        <div style={{ position: "absolute", left: 0, right: 0, top: cardY + (vertical ? 290 : 226), textAlign: "center", fontFamily: SANS, fontWeight: 800, letterSpacing: "-0.04em", lineHeight: 1.02 }}>
          <div style={{ fontSize: vertical ? 70 : 62, color: S.fg, opacity: lerp(f, [B.wasnt, B.wasnt + 6], [0, 1]) }}>It wasn't wrong.</div>
          <div style={{ fontSize: vertical ? 140 : 128, color: S.gold, textTransform: "uppercase", opacity: f >= B.itWas ? lerp(f, [B.itWas, B.itWas + 6], [0, 1]) : 0, transform: `scale(${1 + 0.06 * lerp(f, [B.mine, B.mine + 5, B.mine + 16], [0, 1, 0])})`, textShadow: `0 0 60px ${alpha(S.gold, 0.45)}`, marginTop: 6 }}>It was mine.</div>
        </div>
      </Shot>

      {/* the promise: every failure is a step, and there is no going back down */}
      <Shot from={B.vow - 12} to={B.empire - 12} fade={8}>
        {STEPS.map((label, i) => {
          const a = B.vow - 4 + i * 8;
          const lit = lerp(f, [a, a + 8], [0, 1], EASE);
          const gone = i < 4 ? noReturn : 0;
          return (
            <div key={label} style={{ position: "absolute", left: x0 + i * W, top: baseY - (i + 1) * H * lit, width: W, height: (i + 1) * H * lit, background: alpha(S.gold, 0.06 + 0.08 * (1 - gone)), borderTop: `3px solid ${S.gold}`, borderLeft: `1.5px solid ${alpha(S.gold, 0.5)}`, opacity: f >= a ? 1 - gone * 0.8 : 0, overflow: "hidden" }}>
              <div style={{ fontFamily: MONO, fontSize: vertical ? 14 : 17, letterSpacing: "0.1em", color: S.fg, padding: vertical ? "10px 8px" : "12px 14px", textTransform: "uppercase", lineHeight: 1.25 }}>{label}</div>
            </div>
          );
        })}
        <div style={{ position: "absolute", left: x0 - 4, right: width - (x0 + 5 * W) - 4, top: baseY, height: 2, background: S.lineStrong }} />
        {/* the kid at the bottom, and the best version at the top: the two figures from the dream */}
        <div style={{ position: "absolute", left: x0 - (vertical ? 50 : 70), top: baseY - (vertical ? 80 : 90), transform: "translateX(-50%)", opacity: lerp(f, [B.vow - 8, B.vow + 2], [0, 0.85]) * (1 - noReturn) }}>
          <Figure h={vertical ? 80 : 90} color="#B9B2D9" />
        </div>
        <div style={{ position: "absolute", left: x0 + 4.5 * W, top: baseY - 5 * H - (vertical ? 190 : 170), transform: "translateX(-50%)", opacity: lerp(f, [B.moment - 6, B.moment + 10], [0, 1], EASE) }}>
          <Figure h={vertical ? 190 : 170} color={S.gold} glow={22 + 10 * Math.sin(f * 0.1)} fill={0.18} />
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: baseY + (vertical ? 60 : 36), textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 92 : 88, lineHeight: 1.04, letterSpacing: "-0.04em", textTransform: "uppercase" }}>
          <div style={{ color: S.fg, opacity: f >= B.wont ? lerp(f, [B.wont, B.wont + 6], [0, 1]) : 0 }}>I won't give up.</div>
          <div style={{ color: S.gold, opacity: f >= B.calling ? lerp(f, [B.calling, B.calling + 6], [0, 1]) : 0, textShadow: `0 0 50px ${alpha(S.gold, 0.4)}` }}>This is my calling.</div>
        </div>
      </Shot>

      {/* the page Z made at seventeen */}
      <Shot from={B.empire - 12} to={B.just - 10} fade={8}>
        <div style={{ position: "absolute", left: 0, right: 0, top: vertical ? 470 : 230, display: "flex", justifyContent: "center" }}>
          <Pop at={B.empire - 8} from={0.9}>
            <Note title="Notion · Empire Building Plan" meta="April 2024 · age 17" width={vertical ? 940 : 1180} size={vertical ? 34 : 34} style={{ padding: vertical ? "30px 36px 36px" : "30px 40px 36px" }}>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 112 : 132, lineHeight: 1, letterSpacing: "-0.04em", color: S.gold, margin: "10px 0 26px", opacity: lerp(f, [B.page - 4, B.page + 6], [0.2, 1]), textShadow: `0 0 50px ${alpha(S.gold, 0.35)}` }}>MAZMS EMPIRE</div>
              <div style={{ opacity: lerp(f, [B.called - 4, B.called + 8], [0.15, 1]) }}>
                10. Remember that conquering a region is <span style={{ color: S.gold, fontWeight: 800 }}>just the beginning</span>, and that building a lasting empire will require dedication, perseverance, and a willingness to adapt to changing circumstances.
              </div>
            </Note>
          </Pop>
        </div>
      </Shot>

      {/* just the beginning */}
      <Shot from={B.just - 10} to={D} fade={8}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 45% 40% at 50% ${vertical ? 36 : 36}%, ${alpha(S.gold, 0.16)} 0%, transparent 70%)` }} />
        <div style={{ position: "absolute", left: cx, top: endY, transform: `translate(-50%, -50%) scale(${1 + (f - B.just) * 0.0004})`, fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 400 : 320, lineHeight: 0.9, letterSpacing: "-0.05em", color: S.gold, textShadow: `0 0 90px ${alpha(S.gold, 0.5)}` }}>Z</div>
        <div style={{ position: "absolute", left: 40, right: 40, top: endY + (vertical ? 250 : 186), textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 74 : 70, letterSpacing: "-0.035em", lineHeight: 1.1 }}>
          {[
            { t: "This is just the beginning", a: B.just - 8, c: S.fg as string },
            { t: "of my little empire.", a: B.of - 2, c: S.gold as string },
          ].map((w) => (
            <div key={w.t} style={{ color: w.c, opacity: lerp(f, [w.a, w.a + 6], [0, 1]), transform: `translateY(${(1 - lerp(f, [w.a, w.a + 8], [0, 1], EASE)) * 18}px)` }}>{w.t}</div>
          ))}
          <div style={{ marginTop: vertical ? 34 : 22, fontSize: vertical ? 60 : 54, color: S.fg, opacity: f >= B.promise - 4 ? lerp(f, [B.promise - 4, B.promise + 4], [0, 1]) : 0 }}>
            <span style={{ borderBottom: `4px solid ${S.gold}`, paddingBottom: 6 }}>I promise.</span>
          </div>
        </div>
        <Pop at={B.footer} style={{ position: "absolute", left: 0, right: 0, top: vertical ? 1250 : 892, display: "flex", flexDirection: "column", alignItems: "center", gap: vertical ? 14 : 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <FoxMark height={38} strokeWidth={7} />
            <div style={{ fontFamily: MONO, fontSize: vertical ? 34 : 28, letterSpacing: "0.08em", color: S.fg }}>redfoxdynamics.tech</div>
          </div>
          {!safe && <Mono size={vertical ? 21 : 18} spacing="0.14em" style={{ textTransform: "none" }}>github.com/MAZMS · linkedin.com/in/mazms</Mono>}
        </Pop>
        <AbsoluteFill style={{ background: "#000", opacity: lerp(f, [D - 26, D - 2], [0, 1]) }} />
      </Shot>
    </Ground>
  );
};
