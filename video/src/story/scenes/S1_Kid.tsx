import React from "react";
import { useCurrentFrame } from "remotion";
import { MONO, SANS } from "../../fonts";
import { EASE, EASE_IN_OUT, lerp } from "../../components/anim";
import { MapCard } from "../components/MapCard";
import { RouteMap, mix, toScreen, views } from "../components/RouteMap";
import { Art, Copy, Ground, Note, Pop, Shot, useStage } from "../kit";
import { S } from "../theme";
import { SCENES, at } from "../timeline";

const D = SCENES.kid.duration;

const B = {
  saudi: at("k1", "Saudi"),
  manila: at("k1", "Manila"),
  jolo: at("k1", "Jolo"),
  zambo: at("k1", "Zamboanga"),
  every: at("k2", "Every"),
  over: at("k2", "over"),
  school: at("k2", "school") - 5,
  faces: at("k2", "faces") - 5,
  rules: at("k2", "rules") - 5,
  alien: at("k3", "alien"),
  like: at("k3", "Like", 1),
  same: at("k3", "same"),
  mine: at("k3", "mine"),
  different: at("k3", "different"),
  mapEnd: at("k3") - 6,
  note: at("k4"),
  friendly: at("k4", "friendly"),
  and: at("k4", "And"),
};

/** 01. Four homes before most kids have had two. Then the feeling it left: the wrong map. */
export const S1_Kid: React.FC = () => {
  const f = useCurrentFrame();
  const { vertical } = useStage();
  const V = views(vertical);
  const zoom = lerp(f, [B.manila - 6, B.jolo - 2], [0, 1], EASE_IN_OUT);
  const cam = mix(V.wide, V.ph, zoom);
  const drawn = (a: number, len: number) => lerp(f, [a, a + len], [0, 1], EASE);
  const legs = [drawn(B.saudi + 16, B.manila - B.saudi - 14), drawn(B.jolo - 6, 16), drawn(B.zambo - 4, 14)];
  const pin = (a: number) => lerp(f, [a, a + 8], [0, 1]);
  const RESTARTS = [B.every, B.every + 9, B.over];
  const restarts = RESTARTS.filter((x) => f >= x).length;
  const [rx, ry] = toScreen(V.ph, 126.2, 17.6);

  // The alien grid: everyone holds the same map. One card is not like the others.
  const cols = 5;
  const rows = 3;
  const cell = 150;
  const gap = 26;
  const gw = cols * cell + (cols - 1) * gap;
  const gh = rows * cell + (rows - 1) * gap;
  const odd = 7;

  return (
    <Ground duration={D} tint={S.cold} strength={0.09}>
      <Shot from={0} to={B.mapEnd} fade={8}>
        <RouteMap
          cam={cam}
          legs={legs}
          pins={{ saudi: pin(B.saudi), manila: pin(B.manila + 2), jolo: pin(B.jolo + 8), zamboanga: pin(B.zambo + 8) }}
          notes={{ saudi: "Born · 2006" }}
          opacity={lerp(f, [B.every - 8, B.every + 6], [1, 0.42])}
          labels={lerp(f, [B.every - 8, B.every + 6], [1, 0.5])}
          band={vertical ? [330 - zoom * 420, 960 + zoom * 1100] : undefined}
        />
        {f >= B.every - 2 && (
          <div style={{ position: "absolute", left: rx, top: ry, transform: "translate(-50%, 0)", textAlign: "center", opacity: lerp(f, [B.every - 2, B.every + 6], [0, 1]) }}>
            <div style={{ fontFamily: MONO, fontSize: vertical ? 20 : 18, letterSpacing: "0.22em", color: S.muted }}>STARTED OVER</div>
            <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: vertical ? 120 : 110, lineHeight: 1, letterSpacing: "-0.04em", color: S.cold, transform: `scale(${1 + 0.18 * lerp(f - RESTARTS[Math.max(0, restarts - 1)], [0, 8], [1, 0], EASE)})` }}>
              ×{restarts}
            </div>
          </div>
        )}
      </Shot>

      <Copy
        end={D}
        pages={[
          {
            label: "Every move",
            lines: [
              { t: "New school.", at: B.school },
              { t: "New faces.", at: B.faces },
              { t: "New rules.", at: B.rules, color: S.cold },
            ],
          },
          {
            label: "How it felt",
            lines: [
              { t: "An alien.", at: B.alien },
              { t: "Same map.", at: B.same, color: S.dim },
              { t: "Mine was different.", at: B.mine, color: S.gold },
            ],
            size: vertical ? 70 : 80,
          },
          {
            label: "What I decided",
            lines: [
              { t: "Friendly with everyone.", at: B.friendly },
              { t: "Work alone.", at: B.and, color: S.cold },
            ],
            size: vertical ? 66 : 72,
          },
        ]}
      />

      <Shot from={B.mapEnd} to={B.note - 10} fade={8}>
        <Art>
          <div style={{ position: "absolute", left: (900 - gw) / 2, top: (700 - gh) / 2, width: gw, height: gh }}>
            {Array.from({ length: cols * rows }, (_, i) => {
              const c = i % cols;
              const r = Math.floor(i / cols);
              const mine = i === odd;
              const born = B.mapEnd + 2 + (c + r) * 2;
              const lift = mine ? lerp(f, [B.mine - 4, B.different + 10], [0, 1], EASE) : 0;
              const others = mine ? 1 : lerp(f, [B.alien, B.alien + 12], [1, 0.8]) * (1 + 0.5 * lerp(f, [B.same, B.same + 6, B.same + 14], [0, 1, 0]));
              return (
                <Pop key={i} at={born} y={10} style={{ position: "absolute", left: c * (cell + gap), top: r * (cell + gap), transform: mine ? `rotate(${lerp(f, [B.alien - 4, B.alien + 10], [0, -7], EASE)}deg) scale(${1 + lift * 0.42})` : undefined, zIndex: mine ? 2 : 1 }}>
                  <MapCard mine={mine} size={cell} dim={others} draw={mine ? lerp(f, [B.alien - 2, B.like + 4], [0.25, 1]) : 1} glow={mine ? 16 + lift * 40 : 0} color={mine && f < B.alien - 2 ? S.dim : undefined} />
                </Pop>
              );
            })}
          </div>
        </Art>
      </Shot>

      {/* the rule Z wrote for themself back then */}
      <Shot from={B.note - 10} to={D} fade={8}>
        <Art>
          <Pop at={B.note - 6} style={{ position: "absolute", left: 60, top: 200 }}>
            <Note title="My strategist" meta="Notion · early teens" width={780} size={46}>
              <div style={{ opacity: lerp(f, [B.friendly - 4, B.friendly + 6], [0.25, 1]) }}>Be friendly when with others.</div>
              <div style={{ opacity: lerp(f, [B.and - 4, B.and + 6], [0.25, 1]), color: S.gold }}>And do your job alone.</div>
            </Note>
          </Pop>
        </Art>
      </Shot>
    </Ground>
  );
};
