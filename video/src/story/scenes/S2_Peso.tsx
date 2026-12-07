import React from "react";
import { random, useCurrentFrame } from "remotion";
import { SANS } from "../../fonts";
import { alpha } from "../../theme";
import { EASE, EASE_IN_OUT, lerp } from "../../components/anim";
import { Plate } from "../components/Plate";
import { Coin, Icon, type IconName } from "../icons";
import { Art, Card, Copy, Ground, Mono, Pop, Shot, Slam } from "../kit";
import { S } from "../theme";
import { SCENES, at } from "../timeline";

const D = SCENES.peso.duration;

const B = {
  father: at("p1", "father"),
  engineer: at("p1", "engineer"),
  mother: at("p1", "mother"),
  nurse: at("p1", "nurse"),
  abroad: at("p1", "abroad"),
  built: at("p1", "built"),
  jolo: at("p1", "Jolo"),
  copied: at("p2", "copied"),
  candy: at("p3", "candy"),
  toys: at("p3", "toys"),
  more: at("p3", "More"),
  money: at("p4", "money"),
  nobody: at("p4", "nobody"),
  earned: at("p4", "earned"),
  chasing: at("p5", "chasing"),
  ever: at("p5", "ever"),
};

const Parent: React.FC<{ x: number; at: number; icon: IconName; who: string; job: string; jobAt: number }> = ({ x, at: a, icon, who, job, jobAt }) => {
  const f = useCurrentFrame();
  const lit = lerp(f, [jobAt - 2, jobAt + 8], [0, 1]);
  return (
    <Pop at={a - 4} style={{ position: "absolute", left: x, top: 40 }}>
      <Card style={{ width: 400, height: 230, padding: "30px 34px", display: "flex", flexDirection: "column", justifyContent: "space-between" }} tone={lit > 0.5 ? alpha(S.gold, 0.6) : S.line}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <Mono size={22}>{who}</Mono>
          <Icon name={icon} size={64} color={lit > 0.5 ? S.gold : S.muted} />
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 64, letterSpacing: "-0.03em", color: S.fg, opacity: 0.25 + 0.75 * lit }}>{job}</div>
      </Card>
    </Pop>
  );
};

/** 02. Where the wiring came from: two parents who built something, and a kid who copied them. */
export const S2_Peso: React.FC = () => {
  const f = useCurrentFrame();
  const away = lerp(f, [B.abroad - 4, B.abroad + 18], [0, 1], EASE_IN_OUT) - lerp(f, [B.built - 8, B.built + 10], [0, 1], EASE_IN_OUT);
  const planeX = 130 + away * 640;

  // What a kid sells: candy first, then toys, then more toys.
  const items: { icon: IconName; at: number }[] = [
    ...[0, 1, 2, 3, 4].map((i) => ({ icon: "candy" as const, at: B.candy - 2 + i * 3 })),
    ...[0, 1, 2, 3].map((i) => ({ icon: "robot" as const, at: B.toys - 2 + i * 3 })),
    ...[0, 1, 2, 3, 4].map((i) => ({ icon: "robot" as const, at: B.more + i * 3 })),
  ];
  const sold = items.filter((it) => f >= it.at + 12).length;
  const big = lerp(f, [B.chasing - 6, B.chasing + 14], [1, 0], EASE_IN_OUT);
  const run = lerp(f, [B.chasing + 6, D - 4], [0, 1], EASE);

  return (
    <Ground duration={D} tint={S.gold} strength={0.08}>
      <Plate name="candy" from={B.candy - 8} to={B.money - 8} opacity={0.34} rate={0.5} />
      <Copy
        end={D}
        pages={[
          { label: "My parents", lines: [{ t: "Engineer.", at: B.engineer }, { t: "Nurse.", at: B.nurse }] },
          { label: "My parents", lines: [{ t: "Years abroad.", at: B.abroad }, { t: "Then they built.", at: B.built, color: S.gold }] },
          { lines: [{ t: "So I copied them.", at: B.copied - 4 }] },
          { label: "My first business", lines: [{ t: "Candy.", at: B.candy }, { t: "Toys.", at: B.toys }, { t: "More toys.", at: B.more, color: S.gold }] },
          { lines: [{ t: "Money nobody gave me.", at: B.money - 4 }, { t: "I earned it.", at: B.earned - 2, color: S.gold }], size: 74 },
          { lines: [{ t: "Still chasing", at: B.chasing }, { t: "that feeling.", at: B.chasing + 6, color: S.gold }] },
        ]}
      />

      <Art>
        {/* parents → abroad → the family business */}
        <Shot from={0} to={B.copied - 8}>
          <Parent x={30} at={B.father} icon="setSquare" who="Father" job="Engineer" jobAt={B.engineer} />
          <Parent x={470} at={B.mother} icon="cross" who="Mother" job="Nurse" jobAt={B.nurse} />
          {f >= B.abroad - 6 && (
            <>
              <div style={{ position: "absolute", left: 130, top: 372, width: 640, height: 0, borderTop: `2px dashed ${S.lineStrong}`, opacity: lerp(f, [B.abroad - 6, B.abroad + 4], [0, 1]) }} />
              <Mono size={20} style={{ position: "absolute", left: 96, top: 396 }} color={away < 0.5 && f > B.built ? S.gold : S.muted}>Home · Jolo</Mono>
              <Mono size={20} style={{ position: "absolute", right: 96, top: 396 }} color={away > 0.5 ? S.fg : S.muted}>Abroad</Mono>
              <div style={{ position: "absolute", left: planeX - 26, top: 346, transform: `scaleX(${f > B.built - 8 ? -1 : 1})` }}>
                <Icon name="plane" size={52} color={S.fg} />
              </div>
            </>
          )}
          <Pop at={B.built + 6} style={{ position: "absolute", left: 60, top: 450, display: "flex", alignItems: "center", gap: 30 }}>
            <Icon name="store" size={210} color={S.gold} stroke={1.3} style={{ filter: `drop-shadow(0 0 18px ${alpha(S.gold, 0.4)})` }} />
            <div>
              <Mono size={22} color={S.gold}>Family business</Mono>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 60, letterSpacing: "-0.03em", marginTop: 8 }}>Jolo, Sulu</div>
            </div>
          </Pop>
        </Shot>

        {/* the copy */}
        <Shot from={B.copied - 8} to={B.candy - 8}>
          <div style={{ position: "absolute", left: 40, top: 150 }}>
            <Icon name="store" size={380} color={S.muted} stroke={1.1} />
            <Mono size={22} style={{ textAlign: "center", marginTop: 8 }}>Theirs</Mono>
          </div>
          <Pop at={B.copied - 2} style={{ position: "absolute", left: 452, top: 372 }}>
            <Icon name="arrow" size={74} color={S.dim} />
          </Pop>
          <Pop at={B.copied + 6} from={0.6} style={{ position: "absolute", left: 590, top: 300 }}>
            <Icon name="store" size={230} color={S.gold} stroke={1.5} style={{ filter: `drop-shadow(0 0 18px ${alpha(S.gold, 0.5)})` }} />
            <Mono size={22} color={S.gold} style={{ textAlign: "center", marginTop: 8 }}>Mine</Mono>
          </Pop>
        </Shot>

        {/* candy, toys, coins */}
        <Shot from={B.candy - 8} to={B.money - 8}>
          <Mono size={22} style={{ position: "absolute", left: 40, top: 46 }} color={f >= B.more ? S.gold : S.muted}>
            {f >= B.more ? "High school" : "Grade school"}
          </Mono>
          {items.map((it, i) => {
            const col = i % 5;
            const row = i < 5 ? 0 : i < 9 ? 1 : 2;
            const c = i < 9 ? i - (row === 1 ? 5 : 0) : i - 9;
            const gone = lerp(f, [it.at + 8, it.at + 14], [1, 0.55]);
            return (
              <Pop key={i} at={it.at} from={0.5} style={{ position: "absolute", left: 40 + (row === 0 ? col : c) * 112, top: 110 + row * 170, opacity: 1 }}>
                <Card style={{ width: 96, height: 140, display: "flex", alignItems: "center", justifyContent: "center", opacity: gone }}>
                  <Icon name={it.icon} size={62} color={it.icon === "candy" ? S.fg : S.cold} />
                </Card>
              </Pop>
            );
          })}
          {/* the takings */}
          <div style={{ position: "absolute", left: 660, top: 90, width: 200, height: 540, borderLeft: `1.5px dashed ${S.line}` }}>
            <Mono size={20} style={{ position: "absolute", left: 40, top: -44 }}>Earned</Mono>
            {Array.from({ length: sold }, (_, i) => {
              const born = items[i].at + 12;
              const p = lerp(f, [born, born + 7], [0, 1], EASE);
              return (
                <div key={i} style={{ position: "absolute", left: 40 + (random(`cx${i}`) - 0.5) * 16, bottom: i * 34 - (1 - p) * -60, opacity: p }}>
                  <div style={{ width: 150, height: 30, borderRadius: 15, border: `2.5px solid ${S.gold}`, background: alpha(S.gold, 0.16), boxShadow: `0 0 14px ${alpha(S.gold, 0.25)}` }} />
                </div>
              );
            })}
          </div>
        </Shot>

        {/* earned */}
        <Shot from={B.money - 8} to={D}>
          <div style={{ position: "absolute", left: 450, top: 330, transform: `translate(-50%, -50%) translate(${(1 - big) * (-330 + run * 760)}px, ${(1 - big) * (150 - run * 250)}px) scale(${0.09 + 0.91 * big})` }}>
            <Coin size={330} glow={40 + 20 * Math.sin(f * 0.12)} />
          </div>
          {big < 0.05 && (
            <svg width={900} height={700} style={{ position: "absolute", inset: 0 }} fill="none">
              <path d="M120 480 L880 230" stroke={S.gold} strokeWidth={3} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - run} opacity={0.75} style={{ filter: `drop-shadow(0 0 8px ${alpha(S.gold, 0.7)})` }} />
            </svg>
          )}
          <Pop at={B.nobody - 2} out={B.earned + 2} style={{ position: "absolute", left: 590, top: 96 }}>
            <Mono size={22} style={{ padding: "10px 16px", border: `1.5px solid ${S.lineStrong}`, borderRadius: 10, background: S.surface }}>Not a gift</Mono>
          </Pop>
          <Slam at={B.earned} out={B.chasing - 4} x={450} y={540} text="EARNED" size={76} />
        </Shot>
      </Art>
    </Ground>
  );
};
