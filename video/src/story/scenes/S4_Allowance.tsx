import React from "react";
import { useCurrentFrame } from "remotion";
import { SANS } from "../../fonts";
import { alpha } from "../../theme";
import { EASE, lerp } from "../../components/anim";
import { Plate } from "../components/Plate";
import { Coin, Icon, type IconName } from "../icons";
import { Art, Card, Copy, Ground, Mono, Note, Pop, Shot, Slam } from "../kit";
import { S } from "../theme";
import { SCENES, at } from "../timeline";

const D = SCENES.allowance.duration;

const B = {
  software: at("a1", "software"),
  all: at("a1", "All"),
  lunch: at("a1", "lunch"),
  skipped: at("a2", "skipped"),
  domains: at("a2", "domains"),
  tools: at("a2", "Tools"),
  subs: at("a2", "Subscriptions"),
  never: at("a3", "never"),
  ai: at("a4", "AI"),
  chatgpt: at("a4", "ChatGPT"),
  gemini: at("a4", "Gemini"),
  claude: at("a4", "Claude"),
  fast: at("a4", "fast"),
  think: at("a4", "think"),
  failed: at("a5", "failed"),
  clothing: at("a6", "clothing"),
  ebook: at("a6", "ebook"),
  youtube: at("a6", "YouTube"),
  games: at("a6", "Games"),
  app: at("a6", "App"),
  twenty: at("a6", "twenty"),
  buried: at("a6", "buried"),
  big: at("a7", "Big"),
  late: at("a7", "Late"),
  nothing: at("a7", "Nothing"),
};

const RECEIPTS = [
  { t: "Domains", a: B.domains },
  { t: "Tools", a: B.tools },
  { t: "Subscriptions", a: B.subs },
];

/**
 * Z's real projects, as named in Z's own Notion and GitHub (read 2026-12-08). "live" marks the ones whose
 * page carries a public shop, store or app link. The library, Keph and Redfox are left out: they are
 * the next chapters.
 */
const PROJECTS: { name: string; a: number; live?: boolean }[] = [
  { name: "PureMonoWear", a: B.clothing, live: true },
  { name: "SecretLibraryVault", a: B.ebook, live: true },
  ...["GoldCoinSprint", "AI Will Take Over The World", "mazms short story", "AI Mastermind", "ReviveHealthJourney", "Maz Learn & Play", "MoneyMatrixHacks", "Epic Soul Studios"].map((name, i) => ({ name, a: B.youtube + i * 3 })),
  ...["PLAY ME OR ELSE", "Orb Games"].map((name, i) => ({ name, a: B.games + i * 3 })),
  { name: "AI-NIZER", a: B.app, live: true },
  ...["AutomousAppBuilder", "ToolsThatMakeTools", "AI eBook Generator", "BuzzSpot AI", "Stix Savvy", "Sticker Maker", "PinkPixelPurr", "Roastinator 3000", "Whiteboard", "Voice SaaS", "ProductivitySleep"].map((name, i) => ({ name, a: B.app + 3 + i * 3 })),
];

const LOOP: { icon: IconName; label: string; a: number; x: number; y: number }[] = [
  { icon: "bulb", label: "Big idea", a: B.big, x: 450, y: 150 },
  { icon: "moon", label: "Late nights", a: B.late, x: 720, y: 520 },
  { icon: "x", label: "Nothing to show", a: B.nothing, x: 180, y: 520 },
];

/** 04. The low stretch: lunch money spent on domains, years of building, almost nothing shipped. */
export const S4_Allowance: React.FC = () => {
  const f = useCurrentFrame();
  const skipped = f >= B.skipped;
  const dead = lerp(f, [B.never - 6, B.never + 6], [0, 1]);
  const speed = lerp(f, [B.fast - 14, B.think + 4], [0, 1], EASE);
  const failing = f >= B.failed;
  const sunk = lerp(f, [B.buried, B.buried + 14], [0, 1], EASE);
  // A dot that goes round the loop, faster each lap.
  const t = Math.max(0, f - B.nothing - 6);
  const lap = (t * 0.022 + t * t * 0.00035) % 1;
  const seg = Math.floor(lap * 3);
  const k = lap * 3 - seg;
  const from = LOOP[seg];
  const to = LOOP[(seg + 1) % 3];

  return (
    <Ground duration={D} tint={S.cold} strength={0.1}>
      <Plate name="coins" from={0} to={B.never - 12} opacity={0.3} rate={0.5} />
      <Copy
        end={D}
        pages={[
          { label: "Senior high", lines: [{ t: "All I had:", at: B.all }, { t: "lunch money.", at: B.lunch, color: S.gold }] },
          { lines: [{ t: "I skipped lunch.", at: B.skipped - 2, color: S.cold }, { t: "Bought domains.", at: B.domains - 2 }] },
          { lines: [{ t: "Most never", at: B.never - 8, color: S.muted }, { t: "launched.", at: B.never, color: S.cold }] },
          { label: "College", lines: [{ t: "Then AI", at: B.ai - 2 }, { t: "showed up.", at: B.ai + 8, color: S.gold }] },
          { lines: [{ t: "So I failed", at: B.failed - 6 }, { t: "faster.", at: B.failed + 6, color: S.bad }] },
          { label: "From my notes and my GitHub", lines: [{ t: "A brand. A store.", at: B.clothing - 2 }, { t: "Channels. Games. Apps.", at: B.youtube - 2 }, { t: "20+ projects.", at: B.twenty - 4, color: S.gold }, { t: "Most, buried.", at: B.buried - 6, color: S.cold }], size: 64 },
          { lines: [{ t: "Big idea.", at: B.big }, { t: "Late nights.", at: B.late, color: S.muted }, { t: "Nothing to show.", at: B.nothing, color: S.cold }], size: 78 },
        ]}
      />

      <Art>
        {/* lunch money → receipts */}
        <Shot from={0} to={B.never - 12}>
          <Pop at={B.software - 6} out={B.skipped - 2} style={{ position: "absolute", left: 440, top: 60 }}>
            <Note title="Vision in my teen years" meta="Notion · early teens" width={440} size={30}>
              <div style={{ color: S.muted }}>16 · Learn high income skill</div>
              <div style={{ color: S.gold, fontWeight: 800 }}>18 · START EARNING MONEY</div>
              <div style={{ color: S.muted }}>from the digital world</div>
            </Note>
          </Pop>
          <Pop at={B.all - 4} style={{ position: "absolute", left: 30, top: 150 }}>
            <Card tone={skipped ? S.cold : S.line} style={{ width: 380, height: 400, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 22 }}>
              <div style={{ position: "relative" }}>
                <Icon name="bowl" size={190} color={skipped ? S.dim : S.fg} stroke={1.2} />
                {skipped && <Icon name="x" size={190} color={S.cold} stroke={1.4} style={{ position: "absolute", inset: 0, opacity: lerp(f, [B.skipped, B.skipped + 4], [0, 1]) }} />}
              </div>
              <Mono size={22} color={skipped ? S.cold : S.muted}>{skipped ? "Lunch · skipped" : "Lunch money"}</Mono>
              <div style={{ display: "flex", gap: 12, opacity: f >= B.lunch ? lerp(f, [B.skipped + 2, B.skipped + 12], [1, 0.15]) : 0 }}>
                {[0, 1, 2].map((i) => (
                  <Coin key={i} size={52} />
                ))}
              </div>
            </Card>
          </Pop>
          {RECEIPTS.map((r, i) => (
            <Pop key={r.t} at={r.a - 2} style={{ position: "absolute", left: 470, top: 110 + i * 150 }}>
              <Card tone={alpha(S.gold, 0.5)} style={{ width: 400, height: 122, padding: "0 28px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 40, letterSpacing: "-0.03em" }}>{r.t}</div>
                <Mono size={20} color={S.gold}>Paid</Mono>
              </Card>
            </Pop>
          ))}
        </Shot>

        {/* never launched */}
        <Shot from={B.never - 12} to={B.ai - 12}>
          {RECEIPTS.map((r, i) => (
            <Card key={r.t} tone={dead > 0.5 ? S.line : alpha(S.gold, 0.5)} style={{ position: "absolute", left: 150, top: 110 + i * 160, width: 600, height: 130, padding: "0 36px", display: "flex", alignItems: "center", justifyContent: "space-between", opacity: 1 - dead * 0.55 }}>
              <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 48, letterSpacing: "-0.03em", color: dead > 0.5 ? S.dim : S.fg }}>{r.t}</div>
              <Mono size={22} color={dead > 0.5 ? S.dim : S.gold}>Paid</Mono>
            </Card>
          ))}
          <Slam at={B.never} x={450} y={335} text="NEVER LAUNCHED" color={S.cold} size={70} rotate={-6} />
        </Shot>

        {/* AI shows up: faster builds, faster failures */}
        <Shot from={B.ai - 12} to={B.clothing - 10}>
          {[{ t: "ChatGPT", a: B.chatgpt }, { t: "Gemini", a: B.gemini }, { t: "Claude", a: B.claude }].map((m, i) => (
            <Pop key={m.t} at={m.a - 2} from={0.7} style={{ position: "absolute", left: 30 + i * 290, top: 90 }}>
              <Card tone={alpha(S.gold, 0.55)} style={{ width: 260, height: 150, display: "flex", alignItems: "center", justifyContent: "center", background: alpha(S.gold, 0.06) }}>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 46, letterSpacing: "-0.03em" }}>{m.t}</div>
              </Card>
            </Pop>
          ))}
          <Pop at={B.fast - 16} style={{ position: "absolute", left: 30, top: 330, width: 840 }}>
            <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 14 }}>
              <Mono size={22} color={failing ? S.bad : S.fg}>{failing ? "Failure rate" : "Build speed"}</Mono>
              <Mono size={22} color={failing ? S.bad : S.gold}>{failing ? "Also faster" : "Speed of thought"}</Mono>
            </div>
            <div style={{ height: 34, borderRadius: 17, background: S.surface2, border: `1.5px solid ${S.line}`, overflow: "hidden" }}>
              <div style={{ width: `${speed * 100}%`, height: "100%", borderRadius: 17, background: failing ? S.bad : S.gold, boxShadow: `0 0 26px ${alpha(failing ? S.bad : S.gold, 0.6)}` }} />
            </div>
          </Pop>
          {/* a tally that fills too quickly to count */}
          <div style={{ position: "absolute", left: 30, top: 470, width: 840, display: "flex", flexWrap: "wrap", gap: 12 }}>
            {Array.from({ length: 28 }, (_, i) => {
              const a = B.failed + i * 1.6;
              return f >= a ? <Icon key={i} name="x" size={46} color={S.bad} stroke={2.2} style={{ opacity: lerp(f, [a, a + 3], [0, 0.9]) }} /> : null;
            })}
          </div>
        </Shot>

        {/* the wall: every project by its real name */}
        <Shot from={B.clothing - 10} to={B.big - 1} fade={5}>
          <div style={{ position: "absolute", left: 6, top: 30, width: 888, display: "grid", gridTemplateColumns: "repeat(4, 210px)", gap: 16 }}>
            {PROJECTS.map((pr) => (
              <Pop key={pr.name} at={pr.a - 2} from={0.7} dur={9}>
                <div style={{ height: 98, padding: "10px 14px", borderRadius: 12, border: `1.5px solid ${pr.live ? alpha(S.gold, 0.7) : S.lineStrong}`, background: pr.live ? alpha(S.gold, 0.08) : S.surface, display: "flex", flexDirection: "column", justifyContent: "space-between", opacity: 1 - sunk * (pr.live ? 0.45 : 0.72) }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <span style={{ width: 9, height: 9, borderRadius: "50%", background: pr.live ? S.gold : S.dim }} />
                    <Mono size={12} color={pr.live ? S.gold : S.dim} spacing="0.14em">{pr.live ? "Launched" : "Built or tried"}</Mono>
                  </div>
                  <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: pr.name.length > 20 ? 17 : pr.name.length > 15 ? 20 : 24, letterSpacing: "-0.02em", lineHeight: 1.1, color: S.fg }}>{pr.name}</div>
                </div>
              </Pop>
            ))}
          </div>
          <Slam at={B.buried} x={450} y={350} text="BURIED" color={S.cold} size={96} rotate={-6} />
        </Shot>

        {/* the loop */}
        <Shot from={B.big - 1} to={D} fade={5}>
          <svg width={900} height={700} style={{ position: "absolute", inset: 0 }} fill="none">
            {LOOP.map((n, i) => {
              const m = LOOP[(i + 1) % 3];
              return <line key={i} x1={n.x} y1={n.y} x2={m.x} y2={m.y} stroke={S.lineStrong} strokeWidth={2} strokeDasharray="6 10" opacity={f >= m.a ? 1 : 0.2} />;
            })}
            {f >= B.nothing + 6 && <circle cx={from.x + (to.x - from.x) * k} cy={from.y + (to.y - from.y) * k} r={11} fill={S.cold} style={{ filter: `drop-shadow(0 0 12px ${S.cold})` }} />}
          </svg>
          <Pop at={B.late - 4} style={{ position: "absolute", left: 290, top: 318 }}>
            <Note title="Achievement" meta="Notion · Jun 2024" width={320} size={22}>
              {["Work 110 hours a week", "Do handstand moves"].map((t) => (
                <div key={t} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ width: 18, height: 18, border: `2px solid ${S.muted}`, borderRadius: 4, flexShrink: 0 }} />
                  {t}
                </div>
              ))}
            </Note>
          </Pop>
          {LOOP.map((n) => {
            const lit = f >= n.a;
            return (
              <div key={n.label} style={{ position: "absolute", left: n.x, top: n.y, transform: "translate(-50%, -50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 12, opacity: lit ? 1 : 0.2 }}>
                <div style={{ width: 150, height: 150, borderRadius: "50%", background: S.surface, border: `2px solid ${lit ? S.cold : S.line}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: lit ? `0 0 30px ${alpha(S.cold, 0.25)}` : undefined }}>
                  <Icon name={n.icon} size={76} color={lit ? S.fg : S.dim} stroke={1.4} />
                </div>
                <Mono size={20} color={lit ? S.fg : S.dim}>{n.label}</Mono>
              </div>
            );
          })}
        </Shot>
      </Art>
    </Ground>
  );
};
