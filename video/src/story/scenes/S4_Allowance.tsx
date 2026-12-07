import React from "react";
import { useCurrentFrame } from "remotion";
import { SANS } from "../../fonts";
import { alpha } from "../../theme";
import { EASE, lerp } from "../../components/anim";
import { Plate } from "../components/Plate";
import { Coin, Icon, type IconName } from "../icons";
import { Art, Card, Copy, Ground, Mono, Pop, Shot, Slam } from "../kit";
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
  tool: at("a6", "Tool"),
  after: at("a6", "after"),
  names: at("a6", "Names"),
  for: at("a6", "for"),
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

const STONES: { label: string; a: number }[] = [
  { label: "PureMonoWear", a: B.clothing },
  { label: "Tool", a: B.tool },
  { label: "Tool", a: B.after + 4 },
  { label: ".com", a: B.names },
  { label: ".ai", a: B.for },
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
          { lines: [{ t: "A clothing brand.", at: B.clothing - 2 }, { t: "Tool after tool.", at: B.tool - 2 }, { t: "Buried.", at: B.buried, color: S.cold }], size: 74 },
          { lines: [{ t: "Big idea.", at: B.big }, { t: "Late nights.", at: B.late, color: S.muted }, { t: "Nothing to show.", at: B.nothing, color: S.cold }], size: 78 },
        ]}
      />

      <Art>
        {/* lunch money → receipts */}
        <Shot from={0} to={B.never - 12}>
          <Pop at={B.software - 6} out={B.skipped - 2} style={{ position: "absolute", left: 470, top: 70 }}>
            <div style={{ width: 400, height: 250, borderRadius: 18, border: `2px dashed ${S.lineStrong}`, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
              <Icon name="code" size={90} color={S.muted} stroke={1.3} />
              <Mono size={22}>My software company</Mono>
            </div>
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

        {/* the graveyard */}
        <Shot from={B.clothing - 10} to={B.big - 1} fade={5}>
          <div style={{ position: "absolute", left: 20, right: 20, top: 540, height: 2, background: S.lineStrong }} />
          {/* a back row appears when it sinks in how many there were */}
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} style={{ position: "absolute", left: 90 + i * 130, top: 250, opacity: sunk * 0.3 }}>
              <Icon name="tomb" size={110} color={S.dim} stroke={1.2} />
            </div>
          ))}
          {STONES.map((st, i) => (
            <Pop key={i} at={st.a - 2} from={0.7} y={40} style={{ position: "absolute", left: 20 + i * 172, top: 360 + sunk * 16 }}>
              <div style={{ width: 170, display: "flex", flexDirection: "column", alignItems: "center", opacity: 1 - sunk * 0.4 }}>
                <Icon name="tomb" size={180} color={i === 0 ? S.fg : S.muted} stroke={1.1} />
                <Mono size={i === 0 ? 17 : 20} spacing="0.08em" color={i === 0 ? S.fg : S.muted} style={{ marginTop: 14, textTransform: "none" }}>{st.label}</Mono>
              </div>
            </Pop>
          ))}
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
