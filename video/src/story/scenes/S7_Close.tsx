import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { MONO, SANS } from "../../fonts";
import { alpha } from "../../theme";
import { EASE, EASE_IN_OUT, lerp } from "../../components/anim";
import { FoxMark } from "../../components/FoxMark";
import { Shockwave } from "../../components/fx";
import { MapCard } from "../components/MapCard";
import { RouteMap, mix, views } from "../components/RouteMap";
import { Icon } from "../icons";
import { Copy, Ground, Mono, Pop, Shot, useStage } from "../kit";
import { S } from "../theme";
import { SCENES, at, endOf } from "../timeline";

const D = SCENES.close.duration;

const B = {
  name: at("c1", "Mohammad"),
  al: at("c1", "Al-Ziyad"),
  mid: at("c1", "M", 0),
  samsal: at("c1", "Samsal"),
  initials: at("c1", "initials"),
  letters: [at("c1", "M", 1), at("c1", "A"), at("c1", "Z"), at("c1", "M", 2), at("c1", "S")],
  maz: at("c1", "Maz"),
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
  just: at("c7", "just"),
  beginning: at("c7", "beginning"),
  footer: endOf("c7") + 14,
};

/** The full name, word by word, with the five letters that spell MAZMS marked. */
const NAME: { t: string; a: number; init: Record<number, number> }[] = [
  { t: "MOHAMMAD", a: B.name, init: { 0: 0 } },
  { t: "AL-ZIYAD", a: B.al, init: { 0: 1, 3: 2 } },
  { t: "M.", a: B.mid, init: { 0: 3 } },
  { t: "SAMSAL", a: B.samsal, init: { 0: 4 } },
];

/** 07. The name, cut down to one letter. Then the map again, and what it was all along. */
export const S7_Close: React.FC = () => {
  const f = useCurrentFrame();
  const { vertical, width } = useStage();
  const cx = width / 2;
  const V = views(vertical);
  const cam = mix(V.wide, V.ph, lerp(f, [B.raised - 2, B.raised + 26], [0, 1], EASE_IN_OUT));
  const zoom = lerp(f, [B.raised - 2, B.raised + 26], [0, 1], EASE_IN_OUT);
  const up = lerp(f, [B.nineteen - 8, B.nineteen + 6], [0, 1], EASE);
  const zY = (vertical ? 760 : 470) - up * (vertical ? 250 : 170);
  const cardY = vertical ? 660 : 440;
  const grow = lerp(f, [B.wasnt - 2, B.mine + 10], [0, 1], EASE);
  const cell = 150;
  const gap = 26;
  const endY = vertical ? 700 : 400;

  return (
    <Ground duration={D} tint={S.gold} strength={0.1}>
      {/* the name → MAZMS → Maz */}
      <Shot from={0} to={B.z - 2} fade={4}>
        <Mono size={vertical ? 24 : 22} style={{ position: "absolute", left: 0, right: 0, top: vertical ? 400 : 250, textAlign: "center", opacity: lerp(f, [B.name - 14, B.name - 4], [0, 1]) }}>My full name</Mono>
        <div style={{ position: "absolute", left: vertical ? 60 : 100, right: vertical ? 60 : 100, top: vertical ? 460 : 300, display: "flex", flexWrap: "wrap", justifyContent: "center", columnGap: "0.32em", rowGap: 0, fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 118 : 86, lineHeight: 1.08, letterSpacing: "-0.03em" }}>
          {NAME.map((w, wi) => (
            <React.Fragment key={wi}>
              <span style={{ display: "inline-block", whiteSpace: "nowrap", opacity: f >= w.a ? lerp(f, [w.a, w.a + 5], [0, 1]) : 0 }}>
                {w.t.split("").map((ch, ci) => {
                  const k = w.init[ci];
                  const isInit = k !== undefined;
                  const hit = isInit && f >= B.letters[k];
                  return (
                    <span key={ci} style={{ display: "inline-block", color: hit ? S.gold : S.fg, opacity: isInit ? 1 : lerp(f, [B.initials, B.initials + 12], [1, 0.26]), transform: hit ? `scale(${1 + 0.4 * lerp(f, [B.letters[k], B.letters[k] + 4, B.letters[k] + 12], [0, 1, 0])})` : undefined, textShadow: hit ? `0 0 30px ${alpha(S.gold, 0.6)}` : undefined }}>
                      {ch}
                    </span>
                  );
                })}
              </span>
              {vertical && wi === 0 && <span style={{ flexBasis: "100%", height: 0 }} />}
              {vertical && wi === 2 && <span style={{ flexBasis: "100%", height: 0 }} />}
            </React.Fragment>
          ))}
        </div>
        <div style={{ position: "absolute", left: 0, right: 0, top: vertical ? 930 : 500, display: "flex", justifyContent: "center", gap: vertical ? 22 : 34, fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 190 : 220, lineHeight: 1, letterSpacing: "-0.03em", color: S.gold }}>
          {"MAZMS".split("").map((ch, i) => {
            const a = B.letters[i];
            const p = lerp(f, [a, a + 6], [0, 1], EASE);
            return (
              <span key={i} style={{ display: "inline-block", opacity: (f >= a ? p : 0) * (i > 2 ? lerp(f, [B.maz - 2, B.maz + 8], [1, 0.14]) : 1), transform: `translateY(${(1 - p) * 40}px)`, textShadow: `0 0 50px ${alpha(S.gold, 0.35)}` }}>
                {ch}
              </span>
            );
          })}
        </div>
      </Shot>

      {/* Z */}
      <Shot from={B.z - 2} to={B.born - 10} fade={5}>
        <Shockwave at={B.z} x={cx} y={zY} size={vertical ? 1500 : 1700} color={S.gold} dur={30} />
        <div style={{ position: "absolute", left: cx, top: zY, transform: `translate(-50%, -50%) scale(${(lerp(f, [B.z - 2, B.z + 8], [1.5, 1], EASE)) * (1 - up * 0.48)})`, fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 620 : 560, lineHeight: 0.9, letterSpacing: "-0.05em", color: S.gold, textShadow: `0 0 100px ${alpha(S.gold, 0.5)}` }}>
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
          legs={[1, 1, 1, 1]}
          pins={{ saudi: 1, manila: 1, davao: 1, jolo: 1, zamboanga: 1 }}
          next={lerp(f, [B.next, B.manila + 12], [0, 1], EASE)}
          notes={{ saudi: "Born · 2006", manila: f >= B.manila ? "Next stop" : undefined }}
          band={vertical ? [330 - zoom * 420, 960 + zoom * 1100] : undefined}
        />
      </Shot>
      <Copy
        end={B.whole - 12}
        pages={[
          { label: "What's next", lines: [{ t: "Next stop:", at: B.next }, { t: "Manila.", at: B.manila, color: S.gold }, { t: "Again.", at: B.again }] },
        ]}
      />

      {/* the wrong map */}
      <Shot from={B.whole - 12} to={B.just - 10} fade={8}>
        <div style={{ position: "absolute", left: cx, top: cardY, width: 0, height: 0 }}>
          {Array.from({ length: 15 }, (_, i) => {
            const c = (i % 5) - 2;
            const r = Math.floor(i / 5) - 1;
            const mine = i === 7;
            if (mine) return null;
            if (vertical && Math.abs(c) > 1) return null;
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

      {/* just the beginning */}
      <Shot from={B.just - 10} to={D} fade={8}>
        <AbsoluteFill style={{ background: `radial-gradient(ellipse 45% 40% at 50% ${vertical ? 38 : 40}%, ${alpha(S.gold, 0.16)} 0%, transparent 70%)` }} />
        <div style={{ position: "absolute", left: cx, top: endY, transform: `translate(-50%, -50%) scale(${1 + (f - B.just) * 0.0005})`, fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 420 : 360, lineHeight: 0.9, letterSpacing: "-0.05em", color: S.gold, textShadow: `0 0 90px ${alpha(S.gold, 0.5)}` }}>Z</div>
        <div style={{ position: "absolute", left: 40, right: 40, top: endY + (vertical ? 260 : 210), textAlign: "center", fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 74 : 72, letterSpacing: "-0.035em", lineHeight: 1.08 }}>
          {[
            { t: "This is just", a: B.just - 8, c: S.fg as string },
            { t: "the beginning.", a: B.beginning - 4, c: S.gold as string },
          ].map((w) => (
            <span key={w.t} style={{ display: "inline-block", margin: "0 0.14em", color: w.c, opacity: lerp(f, [w.a, w.a + 6], [0, 1]), transform: `translateY(${(1 - lerp(f, [w.a, w.a + 8], [0, 1], EASE)) * 18}px)` }}>{w.t}</span>
          ))}
        </div>
        <Pop at={B.footer} style={{ position: "absolute", left: 0, right: 0, top: vertical ? 1260 : 880, display: "flex", flexDirection: vertical ? "column" : "row", justifyContent: "center", alignItems: "center", gap: vertical ? 16 : 22 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <FoxMark height={40} strokeWidth={7} />
            <div style={{ fontFamily: MONO, fontSize: vertical ? 34 : 30, letterSpacing: "0.08em", color: S.fg }}>redfoxdynamics.tech</div>
          </div>
          {!vertical && <span style={{ width: 1, height: 22, background: S.lineStrong }} />}
          <Mono size={vertical ? 24 : 22} spacing="0.16em">Mohammad Al-Ziyad M. Samsal</Mono>
        </Pop>
        <AbsoluteFill style={{ background: "#000", opacity: lerp(f, [D - 26, D - 2], [0, 1]) }} />
      </Shot>
    </Ground>
  );
};
