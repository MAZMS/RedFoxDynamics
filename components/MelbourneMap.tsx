"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ABS_SOURCE, CBD, patches } from "@/lib/melbourne";
import { cx } from "./ui";

// Melbourne's four patches on a radar, one per agent. Every suburb sits at its real bearing and
// distance from the CBD (a flat projection, close enough at this size), so it is a map, not a
// drawing of one. The sweep is the hero radar's (.radar-sweep in globals.css); each suburb in the
// chosen patch pings as the sweep crosses it. Choose a patch from the list or by its dots; while
// nobody touches it, the map walks through the four patches by itself (not with reduced motion).

const C = 320; // centre of the 640x640 viewBox: the CBD
const R = 290; // outer ring
const KM = 40; // kilometres to the outer ring
const S = R / KM; // pixels per kilometre
const PERIOD = 6; // seconds per sweep, the same as --radar-t
const RAD = Math.PI / 180;
const KX = Math.cos(CBD[1] * RAD) * 111.32; // km per degree of longitude here
const KY = 110.57; // km per degree of latitude

const round = (n: number) => Math.round(n * 10) / 10;
function place(at: readonly [number, number]) {
  const dx = (at[0] - CBD[0]) * KX;
  const dy = (at[1] - CBD[1]) * KY;
  const bearing = (Math.atan2(dx, dy) / RAD + 360) % 360;
  return { x: round(C + dx * S), y: round(C - dy * S), bearing };
}
function polar(deg: number, radius: number) {
  return { x: round(C + radius * Math.sin(deg * RAD)), y: round(C - radius * Math.cos(deg * RAD)) };
}
function wedge(from: number, to: number) {
  const a = polar(from, R);
  const b = polar(to, R);
  return `M${C} ${C}L${a.x} ${a.y}A${R} ${R} 0 0 1 ${b.x} ${b.y}Z`;
}

// Which side of its dot each suburb's name goes, so close neighbours don't overlap.
const LEFT = new Set(["Moorabbin", "Braeside", "Scoresby", "Coolaroo", "Campbellfield", "Tullamarine", "Keilor Park"]);
// Where each patch's name sits, next to its cluster.
const TAG: Record<string, { x: number; y: number; anchor: "start" | "middle" | "end" }> = {
  dandenong: { x: 486, y: 516, anchor: "middle" },
  bayside: { x: 404, y: 500, anchor: "end" },
  east: { x: 548, y: 310, anchor: "middle" },
  north: { x: 300, y: 166, anchor: "middle" },
};

const drawn = patches.map((p) => ({ ...p, dots: p.places.map((pl) => ({ ...pl, ...place(pl.at) })) }));
const bay = place([144.88, -37.985]);
const TRAIL = 14;
const trail = Array.from({ length: TRAIL }, (_, k) => ({ d: wedge(-(k + 1) * 3.5, -k * 3.5), o: round(0.18 * Math.pow(1 - k / TRAIL, 1.6) * 100) / 100 }));
const ticks = Array.from({ length: 72 }, (_, i) => {
  const major = i % 9 === 0;
  const a = polar(i * 5, R);
  const b = polar(i * 5, R - (major ? 10 : 5));
  return { key: i, major, d: `M${a.x} ${a.y}L${b.x} ${b.y}` };
});
const total = patches.reduce((n, p) => n + p.firms, 0);

export function MelbourneMap() {
  const [sel, setSel] = useState(0);
  const [hover, setHover] = useState<string | null>(null);
  const touched = useRef(false);
  const box = useRef<HTMLDivElement>(null);

  // Walk through the patches while the map is on screen and nobody has chosen one.
  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const seen = new IntersectionObserver(([e]) => {
      window.clearInterval(timer);
      if (e.isIntersecting && !touched.current) {
        timer = window.setInterval(() => {
          if (touched.current) return window.clearInterval(timer);
          setSel((s) => (s + 1) % patches.length);
        }, 5200);
      }
    });
    seen.observe(el);
    return () => {
      window.clearInterval(timer);
      seen.disconnect();
    };
  }, []);

  const choose = (i: number) => {
    touched.current = true;
    setSel(i);
  };
  const p = drawn[sel];

  return (
    <div ref={box} className="grid gap-6 lg:grid-cols-[1.12fr_0.88fr] lg:gap-10">
      <div className="rounded-xl border border-line bg-surface p-3 sm:p-5">
        <svg
          viewBox="0 0 640 640"
          data-loop
          role="img"
          aria-label={`Map of Melbourne's four patches around the CBD: ${patches.map((x) => `${x.name} (${x.agent}): ${x.places.map((pl) => pl.name).join(", ")}`).join("; ")}.`}
          className="block h-auto w-full select-none"
        >
          {[10, 20, 30, 40].map((km) => (
            <circle key={km} cx={C} cy={C} r={km * S} fill="none" className={km === KM ? "stroke-line-strong" : "stroke-line"} strokeWidth="1" />
          ))}
          <path d={`M${C} ${C - R}V${C + R}M${C - R} ${C}H${C + R}`} className="stroke-line" strokeWidth="1" />
          {ticks.map((t) => (
            <path key={t.key} d={t.d} className={t.major ? "stroke-muted/60" : "stroke-line-strong"} strokeWidth="1" />
          ))}
          {[10, 20, 30].map((km) => (
            <text key={km} x={C - km * S + 5} y={C - 6} className="fill-muted/70 font-mono" fontSize="10.5" letterSpacing="1">
              {km} KM
            </text>
          ))}
          {[
            { t: "N", ...polar(0, R + 14) },
            { t: "E", ...polar(90, R + 14) },
            { t: "S", ...polar(180, R + 16) },
            { t: "W", ...polar(270, R + 14) },
          ].map((b) => (
            <text key={b.t} x={b.x} y={b.y + 3} textAnchor="middle" className="fill-muted font-mono" fontSize="10">
              {b.t}
            </text>
          ))}
          <text x={bay.x} y={bay.y} textAnchor="middle" className="fill-muted/50" fontSize="12.5" fontStyle="italic">
            Port Phillip Bay
          </text>

          <g className="radar-sweep" aria-hidden="true">
            {trail.map((w) => (
              <path key={w.d} d={w.d} className="fill-accent" fillOpacity={w.o} />
            ))}
            <path d={`M${C} ${C}V${C - R}`} className="stroke-accent" strokeWidth="1.5" />
          </g>

          {/* The CBD */}
          <rect x={C - 3.5} y={C - 3.5} width="7" height="7" className="fill-fg" />
          <text x={C + 9} y={C + 17} className="fill-fg font-mono" fontSize="12" letterSpacing="1">
            MELBOURNE CBD
          </text>

          {drawn.map((patch, i) => {
            const on = i === sel;
            const tag = TAG[patch.id];
            return (
              <g key={patch.id} onClick={() => choose(i)} className="cursor-pointer">
                {patch.dots.map((d) => {
                  const named = on || hover === d.name;
                  const left = LEFT.has(d.name);
                  return (
                    <g key={d.name} onMouseEnter={() => setHover(d.name)} onMouseLeave={() => setHover(null)}>
                      <circle cx={d.x} cy={d.y} r="14" fill="transparent" />
                      {on ? (
                        <circle
                          cx={d.x}
                          cy={d.y}
                          r="5"
                          fill="none"
                          className="radar-echo stroke-accent"
                          vectorEffect="non-scaling-stroke"
                          style={{ "--d": `${round((d.bearing / 360) * PERIOD - PERIOD)}s` } as CSSProperties}
                        />
                      ) : null}
                      <circle cx={d.x} cy={d.y} r={on ? 6 : 4.5} className={cx("transition-colors duration-300", on ? "fill-accent" : "fill-muted")} />
                      {named ? (
                        <text
                          x={left ? d.x - 10 : d.x + 10}
                          y={d.y + 4}
                          textAnchor={left ? "end" : "start"}
                          className="fill-fg font-mono"
                          fontSize="12"
                          letterSpacing="0.3"
                          paintOrder="stroke"
                          stroke="#0d0d0d"
                          strokeWidth="4"
                        >
                          {d.name.toUpperCase()} {d.postcode}
                        </text>
                      ) : null}
                    </g>
                  );
                })}
                {!on ? (
                  <text x={tag.x} y={tag.y} textAnchor={tag.anchor} className="fill-muted font-mono" fontSize="11" letterSpacing="1">
                    {patch.name.toUpperCase()} · {patch.agent.toUpperCase()}
                  </text>
                ) : null}
              </g>
            );
          })}
        </svg>
        <p className="mt-2 px-1 font-mono text-[11px] leading-5 text-muted">
          Each dot is a suburb at its real distance and bearing from the CBD · Rings every 10 km · Tap a patch
        </p>
      </div>

      <div className="flex flex-col">
        <ul className="grid grid-cols-2 gap-2" aria-label="The four patches">
          {patches.map((x, i) => {
            const on = i === sel;
            return (
              <li key={x.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => choose(i)}
                  className={cx(
                    "group flex w-full items-center gap-3 rounded-lg border p-3 text-left transition-colors duration-200",
                    on ? "border-line-strong bg-surface-2" : "border-line hover:border-line-strong hover:bg-surface",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.face} alt="" width={36} height={36} loading="lazy" className={cx("h-9 w-9 shrink-0 rounded-full border object-cover", on ? "border-accent" : "border-line-strong")} />
                  <span className="min-w-0">
                    <span className={cx("block truncate text-[14px] font-medium", on ? "text-fg" : "text-muted group-hover:text-fg")}>{x.name}</span>
                    <span className="block font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">{x.agent}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        <div key={p.id} aria-live="polite" className="patch-in mt-4 flex-1 rounded-xl border border-line bg-surface p-5 sm:p-6">
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
            {p.agent}&apos;s patch
          </p>
          <p className="mt-3 text-[26px] font-semibold tracking-[-0.02em] text-fg">{p.name}</p>
          <ul className="mt-4 flex flex-wrap gap-1.5">
            {p.places.map((pl) => (
              <li key={pl.name} className="rounded-full border border-line-strong px-2.5 py-1 font-mono text-[11px] text-fg/85">
                {pl.name} {pl.postcode}
              </li>
            ))}
          </ul>
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-line pt-5">
            <div>
              <p className="text-[30px] font-semibold tabular-nums tracking-[-0.02em] text-fg">{p.firms.toLocaleString("en-AU")}</p>
              <p className="mt-1 text-[12.5px] leading-5 text-muted">factories, wholesalers and warehouses with 5+ staff</p>
            </div>
            <div>
              <p className="text-[30px] font-semibold tabular-nums tracking-[-0.02em] text-fg">{p.bigFirms.toLocaleString("en-AU")}</p>
              <p className="mt-1 text-[12.5px] leading-5 text-muted">of them with 20+ staff</p>
            </div>
          </div>
          <p className="mt-5 text-[14px] leading-6 text-muted">{p.note}</p>
          <p className="mt-4 text-[14px] leading-6 text-muted">
            {p.agent} runs it end to end: finds the bare roofs, reaches the people who decide, books the meeting and checks it was held.
          </p>
        </div>
        <p className="mt-3 text-[12px] leading-5 text-muted">
          {total.toLocaleString("en-AU")} such businesses across the four patches. Counts are for the industrial areas named, by main location.{" "}
          <a href={ABS_SOURCE.href} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-fg">
            {ABS_SOURCE.label}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
