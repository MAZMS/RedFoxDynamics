import React from "react";
import { AbsoluteFill, random, useCurrentFrame } from "remotion";
import { MONO, SANS } from "../../fonts";
import { alpha } from "../../theme";
import { EASE, lerp } from "../../components/anim";
import gh from "../github.json";
import { Icon } from "../icons";
import { Art, Card, Copy, Ground, Mono, Pop, Shot, Slam, useSafe } from "../kit";
import { S } from "../theme";
import { SCENES, at } from "../timeline";

const D = SCENES.turn.duration;

const B = {
  freelance: at("t1", "freelance"),
  clients: at("t1", "clients"),
  deadlines: at("t1", "deadlines"),
  money: at("t1", "Money"),
  one: at("t2", "one"),
  library: at("t2", "library"),
  book: at("t2", "book"),
  nine: at("t3", "nine"),
  four: at("t3", "Four"),
  thirteen: at("t3", "Thirteen"),
  more: at("t3", "More"),
  three: at("t3", "three"),
  april: at("t3", "April"),
  thisMonth: at("t4", "This"),
  let: at("t4", "let"),
  go: at("t4", "go"),
  hidden: at("t5", "hidden"),
  survived: at("t5", "survived"),
  keph: at("t5", "Keph"),
  truth: at("t5", "truth"),
  live: at("t5", "live"),
  people: at("t5", "people"),
  saw: at("t6", "saw"),
};

const SHELVES = 3;
const PER = 15;
const spine = (i: number) => ({ h: 120 + random(`sh${i}`) * 54, w: 34 + random(`sw${i}`) * 18, tone: random(`st${i}`) });

/** The library: three shelves of spines. `lit` is how many are standing; `glow` marks the one idea kept alive. */
const Shelf: React.FC<{ lit: (i: number) => number; glow?: number }> = ({ lit, glow = 0 }) => (
  <>
    {Array.from({ length: SHELVES }, (_, r) => (
      <div key={r} style={{ position: "absolute", left: 40, top: 140 + r * 190, width: 820, height: 180, borderBottom: `3px solid ${S.lineStrong}`, display: "flex", alignItems: "flex-end", gap: 8 }}>
        {Array.from({ length: PER }, (_, c) => {
          const i = r * PER + c;
          const sp = spine(i);
          const o = lit(i);
          const one = i === PER + 7;
          const col = one ? S.gold : sp.tone > 0.66 ? S.cold : sp.tone > 0.33 ? S.muted : S.dim;
          return (
            <div
              key={c}
              style={{
                width: sp.w,
                height: sp.h,
                borderRadius: "4px 4px 0 0",
                border: `1.5px solid ${alpha(col, 0.9)}`,
                background: alpha(col, one ? 0.3 : 0.12),
                opacity: one ? Math.max(o, glow) : o,
                boxShadow: one && glow > 0 ? `0 0 ${30 * glow}px ${alpha(S.gold, 0.7)}` : undefined,
              }}
            />
          );
        })}
      </div>
    ))}
  </>
);

/** Z's real contribution calendar, saved from the GitHub API (github.json). */
const DAYS = gh.days as unknown as [string, number][];
const DOW0 = new Date(`${DAYS[0][0]}T00:00:00Z`).getUTCDay();
const WEEKS = Math.ceil((DAYS.length + DOW0) / 7);
const BUSIEST = DAYS.reduce((m, d) => (d[1] > m[1] ? d : m), DAYS[0]);
const BUSIEST_LABEL = `${["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"][Number(BUSIEST[0].slice(5, 7)) - 1]} ${Number(BUSIEST[0].slice(8, 10))}`;

const STATS: { n: number; label: string; a: number }[] = [
  { n: 9, label: "Beginnings", a: B.nine },
  { n: 4, label: "Names", a: B.four },
  { n: 13, label: "Months", a: B.thirteen },
  { n: 3128, label: "Commits in one April", a: B.three },
];

/** 05. The turn: real paid work, one idea rebuilt nine times, the library let go, and what survived it. */
export const S5_Turn: React.FC = () => {
  const f = useCurrentFrame();
  const safe = useSafe();
  const typed = "A book that does not exist yet".slice(0, Math.max(0, Math.floor((f - (B.book - 26)) * 1.1)));
  const dreamy = lerp(f, [B.saw - 6, B.saw + 12], [0, 1]);

  return (
    <Ground duration={D} tint={f >= B.thisMonth - 10 && f < B.survived ? S.cold : S.gold} strength={0.09}>
      <Copy
        end={D}
        pages={[
          { label: "Freelance", lines: [{ t: "Real clients.", at: B.clients - 2 }, { t: "Real deadlines.", at: B.deadlines - 2 }, { t: "Paid.", at: B.money, color: S.gold }] },
          { lines: [{ t: "One idea,", at: B.one - 4 }, { t: "kept alive.", at: B.one + 6, color: S.gold }] },
          { label: "keph.me/history", lines: [{ t: "One stubborn", at: B.nine - 4 }, { t: "idea.", at: B.nine + 4, color: S.gold }] },
          { label: "December 2026", lines: [{ t: "I let it go.", at: B.let, color: S.cold }] },
          { lines: [{ t: "It survived.", at: B.survived }, { t: "Keph.", at: B.keph, color: S.gold }] },
          { lines: [{ t: "I saw it", at: B.saw }, { t: "before I built it.", at: B.saw + 8, color: S.dream }], size: 74 },
        ]}
      />

      <Art>
        {/* paid work */}
        <Shot from={0} to={B.one - 10}>
          <Pop at={B.freelance - 6} style={{ position: "absolute", left: 160, top: 50 }}>
            <Card style={{ width: 580, height: 600, padding: 40 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 54, letterSpacing: "-0.03em" }}>Invoice</div>
                <Mono size={20}>{safe ? "Client work" : "Client · Australia"}</Mono>
              </div>
              {[{ t: "Full-stack web build", a: B.clients }, { t: safe ? "B2B lead generation" : "1,205 B2B prospects delivered", a: B.deadlines }].map((r) => (
                <div key={r.t} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "30px 0", borderBottom: `1.5px solid ${S.line}`, marginTop: 14, opacity: f >= r.a - 2 ? 1 : 0.2 }}>
                  <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 29, whiteSpace: "nowrap" }}>{r.t}</div>
                  <Icon name="check" size={38} color={S.ok} stroke={2.6} />
                </div>
              ))}
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 46 }}>
                <Mono size={22}>Earned by</Mono>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <Icon name="code" size={44} color={S.gold} stroke={2} />
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 36 }}>Writing code</div>
                </div>
              </div>
            </Card>
          </Pop>
          <Slam at={B.money} x={610} y={585} text="PAID" color={S.ok} size={72} />
        </Shot>

        {/* the library */}
        <Shot from={B.one - 10} to={B.nine - 10}>
          <Shelf lit={(i) => lerp(f, [B.library - 6 + i * 0.9, B.library + i * 0.9], [0, 1])} glow={lerp(f, [B.one - 6, B.one + 6], [0, 1])} />
          <Pop at={B.book - 30} style={{ position: "absolute", left: 40, top: 30, width: 820 }}>
            <div style={{ height: 76, borderRadius: 14, border: `1.5px solid ${alpha(S.gold, 0.5)}`, background: S.surface, display: "flex", alignItems: "center", padding: "0 24px", gap: 16 }}>
              <Icon name="book" size={36} color={S.gold} />
              <div style={{ fontFamily: MONO, fontSize: 26, color: S.fg }}>
                {typed}
                <span style={{ opacity: Math.floor(f / 8) % 2, color: S.gold }}>|</span>
              </div>
            </div>
          </Pop>
        </Shot>

        {/* the numbers, and the real commit calendar behind them */}
        <Shot from={B.nine - 10} to={B.thisMonth - 12}>
          {STATS.map((st, i) => {
            const n = Math.round(st.n * lerp(f, [st.a - 2, st.a + (st.n > 100 ? 22 : 8)], [0, 1], EASE));
            return (
              <Pop key={st.label} at={st.a - 4} from={0.8} style={{ position: "absolute", left: 10 + i * 222, top: 8 }}>
                <Card tone={alpha(S.gold, 0.45)} style={{ width: 205, height: 168, padding: "18px 20px", display: "flex", flexDirection: "column", justifyContent: "space-between", background: alpha(S.gold, 0.05) }}>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: st.n > 100 ? 62 : 92, lineHeight: 0.95, letterSpacing: "-0.05em", color: S.gold, fontVariantNumeric: "tabular-nums" }}>{n.toLocaleString("en-US")}</div>
                  <Mono size={15} color={S.fg} spacing="0.12em" style={{ whiteSpace: "normal", lineHeight: 1.25 }}>{st.label}</Mono>
                </Card>
              </Pop>
            );
          })}
          <Pop at={B.nine - 8} style={{ position: "absolute", left: 10, top: 196 }}>
            <Card style={{ width: 880, height: 484, padding: "24px 26px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Mono size={20} color={S.gold}>{safe ? "GitHub" : "GitHub · MAZMS"}</Mono>
                <Mono size={17}>Dec 2025 – Dec 2026</Mono>
              </div>
              <svg width={WEEKS * 15} height={7 * 15} style={{ display: "block", marginTop: 22 }}>
                {DAYS.map(([date, n], i) => {
                  const k = i + DOW0;
                  const col = Math.floor(k / 7);
                  const on = n > 0 && col <= lerp(f, [B.more - 2, B.more + 28], [0, WEEKS]);
                  const april = date.startsWith("2026-04") ? lerp(f, [B.april - 2, B.april + 8], [0, 1]) : 0;
                  const level = 0.22 + 0.78 * Math.min(1, Math.log(1 + n) / Math.log(400));
                  return <rect key={date} x={col * 15} y={(k % 7) * 15} width={12} height={12} rx={2.5} fill={on ? alpha(S.gold, level + (1 - level) * april) : S.surface2} stroke={april > 0 && on ? S.fg : "none"} strokeWidth={1} />;
                })}
              </svg>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-end", marginTop: 30, opacity: lerp(f, [B.more - 2, B.more + 8], [0, 1]) }}>
                <div>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 124, lineHeight: 0.9, letterSpacing: "-0.05em", color: S.gold, fontVariantNumeric: "tabular-nums" }}>
                    {Math.round(gh.total2026 * lerp(f, [B.more - 2, B.more + 30], [0, 1], EASE)).toLocaleString("en-US")}
                  </div>
                  <Mono size={20} color={S.fg} style={{ marginTop: 14 }}>Contributions in 2026</Mono>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 62, lineHeight: 0.95, letterSpacing: "-0.04em" }}>{BUSIEST[1].toLocaleString("en-US")}</div>
                  <Mono size={17} style={{ marginTop: 10 }}>{`In one day · ${BUSIEST_LABEL}`}</Mono>
                  <Mono size={17} style={{ marginTop: 8 }}>{`${gh.repos} repositories`}</Mono>
                </div>
              </div>
            </Card>
          </Pop>
        </Shot>

        {/* letting it go */}
        <Shot from={B.thisMonth - 12} to={B.hidden - 12}>
          <Shelf lit={(i) => lerp(f, [B.thisMonth + i * 0.9, B.thisMonth + 8 + i * 0.9], [1, 0.07])} />
          <Pop at={B.go} style={{ position: "absolute", left: 0, right: 0, top: 44, display: "flex", justifyContent: "center" }}>
            <Mono size={22} color={S.cold} style={{ padding: "12px 20px", border: `1.5px solid ${alpha(S.cold, 0.5)}`, borderRadius: 10, background: S.bg }}>GreatLibrary.ai · closed Dec 2026</Mono>
          </Pop>
        </Shot>

        {/* what survived */}
        <Shot from={B.hidden - 12} to={D}>
          <div style={{ opacity: lerp(f, [B.keph - 8, B.keph + 6], [1, 0.25]) }}>
            <Shelf lit={() => 0.07} glow={lerp(f, [B.hidden - 6, B.survived], [0.15, 1])} />
          </div>
          <Pop at={B.keph - 2} from={0.7} dur={18} style={{ position: "absolute", left: 100, top: 130 }}>
            <Card tone={alpha(S.gold, 0.6)} style={{ width: 700, height: 420, padding: "44px 50px", background: "#0B0C12", boxShadow: `0 0 80px ${alpha(dreamy > 0 ? S.dream : S.gold, 0.22 + dreamy * 0.25)}` }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 150, lineHeight: 0.9, letterSpacing: "-0.05em", color: S.gold }}>Keph</div>
                {f >= B.live - 2 && (
                  <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 16px", borderRadius: 999, border: `1.5px solid ${alpha(S.ok, 0.6)}`, opacity: lerp(f, [B.live - 2, B.live + 4], [0, 1]) }}>
                    <span style={{ width: 12, height: 12, borderRadius: "50%", background: S.ok, boxShadow: `0 0 10px ${S.ok}`, opacity: 0.6 + 0.4 * Math.sin(f * 0.3) }} />
                    <Mono size={20} color={S.ok}>Live · keph.me</Mono>
                  </div>
                )}
              </div>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 40, letterSpacing: "-0.02em", marginTop: 34, opacity: lerp(f, [B.truth - 14, B.truth - 4], [0, 1]) }}>Keph only speaks the truth.</div>
              <div style={{ display: "flex", gap: 14, marginTop: 44 }}>
                {Array.from({ length: 11 }, (_, i) => {
                  const a = B.people - 4 + i * 2;
                  return (
                    <div key={i} style={{ opacity: f >= a ? lerp(f, [a, a + 4], [0, 1]) : 0 }}>
                      <svg viewBox="0 0 40 50" width={40} height={50} fill={alpha(S.fg, 0.12)} stroke={S.muted} strokeWidth={2}>
                        <circle cx={20} cy={12} r={8} />
                        <path d="M5 50C5 34 10 26 20 26C30 26 35 34 35 50Z" />
                      </svg>
                    </div>
                  );
                })}
              </div>
            </Card>
          </Pop>
          <Pop at={B.people + 10} style={{ position: "absolute", left: 100, top: 576, width: 700, display: "flex", justifyContent: "center" }}>
            <Mono size={19} style={{ padding: "10px 16px", border: `1.5px solid ${S.lineStrong}`, borderRadius: 10, background: S.bg }}>Also shipped · ScreenNote · Microsoft Store</Mono>
          </Pop>
        </Shot>
      </Art>

      {/* the dream, again */}
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 55% at 60% 45%, ${alpha(S.dream, 0.22 * dreamy)} 0%, transparent 72%)`, pointerEvents: "none" }} />
    </Ground>
  );
};
