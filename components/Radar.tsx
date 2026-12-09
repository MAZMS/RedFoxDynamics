import type { CSSProperties } from "react";
import { cx } from "./ui";

// Decorative hero visual for the Find stage: a sweep that lights up companies as it passes and
// locks onto the ones that fit. Pure SVG + CSS (see .radar-* in globals.css), no client JS.
// It shows no numbers or names on purpose: it illustrates the idea, it is not product data.

const C = 210; // centre of the 420x420 viewBox
const R = 170; // outer ring radius
const PERIOD = 6; // seconds per sweep; must match --radar-t in globals.css

// Bearing in degrees clockwise from north, distance as a fraction of R.
const blips: { a: number; r: number; lock?: boolean }[] = [
  { a: 14, r: 0.63 },
  { a: 38, r: 0.36, lock: true },
  { a: 63, r: 0.82 },
  { a: 92, r: 0.5 },
  { a: 121, r: 0.71, lock: true },
  { a: 148, r: 0.3 },
  { a: 172, r: 0.86 },
  { a: 199, r: 0.46, lock: true },
  { a: 226, r: 0.67 },
  { a: 254, r: 0.39 },
  { a: 281, r: 0.78, lock: true },
  { a: 306, r: 0.56 },
  { a: 329, r: 0.24 },
  { a: 346, r: 0.74 },
];

const round = (n: number) => Math.round(n * 100) / 100;

function polar(deg: number, radius: number) {
  const t = (deg * Math.PI) / 180;
  return { x: round(C + radius * Math.sin(t)), y: round(C - radius * Math.cos(t)) };
}

function wedge(from: number, to: number) {
  const a = polar(from, R);
  const b = polar(to, R);
  return `M${C} ${C}L${a.x} ${a.y}A${R} ${R} 0 0 1 ${b.x} ${b.y}Z`;
}

/** Four corner brackets around a point: the "locked" reticle. */
function reticle(x: number, y: number, s = 9, l = 4) {
  return [
    `M${x - s} ${y - s + l}V${y - s}H${x - s + l}`,
    `M${x + s - l} ${y - s}H${x + s}V${y - s + l}`,
    `M${x + s} ${y + s - l}V${y + s}H${x + s - l}`,
    `M${x - s + l} ${y + s}H${x - s}V${y + s - l}`,
  ].join("");
}

// Trail behind the sweep line: thin slices that fade out, so no gradient is needed.
const TRAIL = 14;
const trail = Array.from({ length: TRAIL }, (_, k) => ({
  d: wedge(-(k + 1) * 3.5, -k * 3.5),
  o: round(0.2 * Math.pow(1 - k / TRAIL, 1.6)),
}));

const ticks = Array.from({ length: 72 }, (_, i) => {
  const major = i % 9 === 0;
  const p1 = polar(i * 5, R);
  const p2 = polar(i * 5, R - (major ? 10 : 5));
  return { key: i, major, d: `M${p1.x} ${p1.y}L${p2.x} ${p2.y}` };
});

const bearings = [
  { label: "000", x: C, y: C - R - 12 },
  { label: "090", x: C + R + 16, y: C + 3 },
  { label: "180", x: C, y: C + R + 18 },
  { label: "270", x: C - R - 16, y: C + 3 },
];

export function Radar({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 420 420" className={cx("radar block h-auto w-full", className)} aria-hidden="true">
      {/* Range rings and crosshair */}
      {[0.25, 0.5, 0.75].map((f) => (
        <circle key={f} cx={C} cy={C} r={R * f} fill="none" className="stroke-line" strokeWidth="1" />
      ))}
      <circle cx={C} cy={C} r={R} fill="none" className="stroke-line-strong" strokeWidth="1" />
      <path d={`M${C} ${C - R}V${C + R}M${C - R} ${C}H${C + R}`} className="stroke-line" strokeWidth="1" />
      {ticks.map((t) => (
        <path key={t.key} d={t.d} className={t.major ? "stroke-muted/60" : "stroke-line-strong"} strokeWidth="1" />
      ))}
      {bearings.map((b) => (
        <text
          key={b.label}
          x={b.x}
          y={b.y}
          textAnchor="middle"
          className="fill-muted font-mono"
          fontSize="9"
          letterSpacing="1"
        >
          {b.label}
        </text>
      ))}

      {/* Sweep */}
      <g className="radar-sweep">
        {trail.map((w) => (
          <path key={w.d} d={w.d} className="fill-accent" fillOpacity={w.o} />
        ))}
        <path d={`M${C} ${C}V${C - R}`} className="stroke-accent" strokeWidth="1.5" />
      </g>

      {/* Contacts. Each one flashes when the sweep crosses its bearing. */}
      {blips.map((b) => {
        const p = polar(b.a, R * b.r);
        // Negative delay puts every blip in phase with the sweep from the first frame.
        const style = { "--d": `${round((b.a / 360) * PERIOD - PERIOD)}s` } as CSSProperties;
        return (
          <g key={b.a} style={style}>
            {b.lock ? (
              <circle
                cx={p.x}
                cy={p.y}
                r="4"
                fill="none"
                className="radar-echo stroke-accent"
                vectorEffect="non-scaling-stroke"
              />
            ) : null}
            <circle cx={p.x} cy={p.y} r="3" className={b.lock ? "radar-blip-lock fill-accent" : "radar-blip fill-fg"} />
            {b.lock ? (
              <path d={reticle(p.x, p.y)} fill="none" className="radar-lock stroke-accent" strokeWidth="1.25" />
            ) : null}
          </g>
        );
      })}

      {/* The mark at the centre */}
      <g transform={`translate(${C - 12.75} ${C - 14.25}) scale(0.375)`}>
        <path
          d="M4 4L34 26.5L64 4L34 70Z"
          fill="none"
          className="stroke-accent"
          strokeWidth="6"
          strokeLinejoin="miter"
          strokeMiterlimit="10"
        />
      </g>
    </svg>
  );
}
