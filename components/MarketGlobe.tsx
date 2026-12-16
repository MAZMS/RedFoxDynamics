"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { cx } from "./ui";

// Redfox's markets on a globe you can turn. One market at a time: Melbourne commercial solar is the
// only live one, and the next is not chosen until it works. It is a drawing made in the page, not a screenshot
// and not product data: land is a field of dots (public/globe/land.json, made by
// scripts/make-globe-dots.mjs), each market is a live marker, and the bright side of the globe is
// where it is day right now, worked out from the visitor's own clock.
//
// The company's own location is deliberately not on it: only the markets it sells into.
//
// No library: one canvas and a little trigonometry. The globe turns slowly by itself, follows a
// drag (with a little momentum), and swings to a market when its marker or its row is chosen.
// It rests while off screen, and with prefers-reduced-motion it neither turns by itself nor pulses.
// On touch screens a sideways drag turns it and an up-or-down drag scrolls the page as usual.

/** Each live market: the city, the niche, its page, and where its marker sits as [longitude, latitude]. */
const markets = [{ market: "Melbourne", niche: "Commercial solar installers", href: "/MelbourneSolar/", at: [144.96, -37.81] as [number, number] }];

const RAD = Math.PI / 180;
/** The view the globe opens on: Australia, with Melbourne in sight. */
const START = { lon: 128, lat: -24 };
/** Degrees a second the globe turns by itself. */
const DRIFT = 3;
/** Seconds it holds still after someone touched it, before drifting again. */
const REST = 9;
const LAT_LIMIT = { min: -58, max: 72 };

/** Where the sun is overhead right now, close enough for a day-and-night line (a few degrees). */
function subsolar(now: Date): [number, number] {
  const start = Date.UTC(now.getUTCFullYear(), 0, 0);
  const day = (now.getTime() - start) / 86_400_000;
  const lat = -23.44 * Math.cos((2 * Math.PI * (day + 10)) / 365);
  const hours = now.getUTCHours() + now.getUTCMinutes() / 60 + now.getUTCSeconds() / 3600;
  return [(12 - hours) * 15, lat];
}

type Land = { n: number; sinLat: Float32Array; cosLat: Float32Array; sinLon: Float32Array; cosLon: Float32Array; light: Uint8Array };

function buildLand(dots: number[]): Land {
  const n = dots.length >> 1;
  const land: Land = { n, sinLat: new Float32Array(n), cosLat: new Float32Array(n), sinLon: new Float32Array(n), cosLon: new Float32Array(n), light: new Uint8Array(n) };
  for (let i = 0; i < n; i++) {
    const lon = (dots[2 * i] / 10) * RAD;
    const lat = (dots[2 * i + 1] / 10) * RAD;
    land.sinLat[i] = Math.sin(lat);
    land.cosLat[i] = Math.cos(lat);
    land.sinLon[i] = Math.sin(lon);
    land.cosLon[i] = Math.cos(lon);
  }
  return land;
}

/** Marks each dot as day (2), dusk or dawn (1) or night (0) for where the sun is now. */
function lightLand(land: Land, now: Date) {
  const [sunLon, sunLat] = subsolar(now);
  const sx = Math.cos(sunLat * RAD) * Math.cos(sunLon * RAD);
  const sy = Math.cos(sunLat * RAD) * Math.sin(sunLon * RAD);
  const sz = Math.sin(sunLat * RAD);
  for (let i = 0; i < land.n; i++) {
    const d = land.cosLat[i] * land.cosLon[i] * sx + land.cosLat[i] * land.sinLon[i] * sy + land.sinLat[i] * sz;
    land.light[i] = d > 0.1 ? 2 : d > -0.1 ? 1 : 0;
  }
}

/** The shortest way round from one longitude to another, in degrees (-180 to 180). */
const turn = (from: number, to: number) => ((((to - from) % 360) + 540) % 360) - 180;
const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export function MarketGlobe() {
  const [selected, setSelected] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  // What the drawing loop reads. Kept out of React state so that turning the globe never re-renders.
  const view = useRef({
    lon: START.lon,
    lat: START.lat,
    spin: 0, // degrees a second left over from a drag
    target: null as { lon: number; lat: number } | null,
    touchedAt: -Infinity, // seconds; when someone last dragged or chose a market
    selected: 0,
  });

  /** Swings the globe to a market and marks it as the chosen one. */
  const choose = (i: number) => {
    const [lon, lat] = markets[i].at;
    view.current.target = { lon, lat: clamp(lat, LAT_LIMIT.min, LAT_LIMIT.max) };
    view.current.spin = 0;
    view.current.touchedAt = performance.now() / 1000;
    view.current.selected = i;
    setSelected(i);
  };

  useEffect(() => {
    const box = wrap.current;
    const el = canvas.current;
    const ctx = el?.getContext("2d");
    if (!box || !el || !ctx) return;

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const css = getComputedStyle(document.documentElement);
    const color = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
    const ink = { fg: color("--color-fg", "#f5f5f5"), muted: color("--color-muted", "#8a8a8a"), accent: color("--color-accent", "#e84c1e"), line: color("--color-line-strong", "#2c2c2c"), bg: color("--color-bg", "#050505") };
    const mono = `${css.getPropertyValue("--font-geist-mono").trim() || "ui-monospace"}, ui-monospace, monospace`;

    let land: Land | null = null;
    let size = 0; // the canvas's side in CSS pixels
    let ratio = 1;
    let frame = 0;
    let visible = false;
    let last = 0;
    let litAt = 0;
    // Where each market's marker was drawn last, for hit-testing the pointer.
    const spots = markets.map(() => ({ x: 0, y: 0, shown: false }));
    const v = view.current;

    const resize = () => {
      size = box.clientWidth;
      ratio = Math.min(2, window.devicePixelRatio || 1);
      el.width = Math.round(size * ratio);
      el.height = Math.round(size * ratio);
      draw(performance.now());
    };

    function draw(now: number) {
      if (!ctx || !size) return;
      const t = now / 1000;
      const cx0 = size / 2;
      const cy0 = size / 2;
      const R = size / 2 - 14;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      ctx.clearRect(0, 0, size, size);

      // The sphere: a flat disc and a hairline, the same as every other frame on the site.
      ctx.beginPath();
      ctx.arc(cx0, cy0, R, 0, Math.PI * 2);
      ctx.fillStyle = ink.bg;
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = ink.line;
      ctx.stroke();

      const sinLat0 = Math.sin(v.lat * RAD);
      const cosLat0 = Math.cos(v.lat * RAD);
      const sinLon0 = Math.sin(v.lon * RAD);
      const cosLon0 = Math.cos(v.lon * RAD);

      if (land) {
        // Day, dusk and night are three passes, so each is one path and one fill.
        const dot = Math.max(1.1, R * 0.0085);
        const passes = [
          { light: 0, style: ink.muted, alpha: 0.42 },
          { light: 1, style: ink.fg, alpha: 0.5 },
          { light: 2, style: ink.fg, alpha: 0.9 },
        ];
        for (const pass of passes) {
          ctx.beginPath();
          for (let i = 0; i < land.n; i++) {
            if (land.light[i] !== pass.light) continue;
            const cosD = land.cosLon[i] * cosLon0 + land.sinLon[i] * sinLon0;
            const z = sinLat0 * land.sinLat[i] + cosLat0 * land.cosLat[i] * cosD;
            if (z <= 0) continue;
            const sinD = land.sinLon[i] * cosLon0 - land.cosLon[i] * sinLon0;
            const x = cx0 + R * land.cosLat[i] * sinD;
            const y = cy0 - R * (cosLat0 * land.sinLat[i] - sinLat0 * land.cosLat[i] * cosD);
            // Dots thin out towards the edge, where the surface turns away.
            const s = dot * (0.5 + 0.5 * Math.min(1, z * 3));
            ctx.rect(x - s / 2, y - s / 2, s, s);
          }
          ctx.globalAlpha = pass.alpha;
          ctx.fillStyle = pass.style;
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }

      // The markets: a live dot with a ring that pulses outward, and the market's name.
      ctx.font = `500 10.5px ${mono}`;
      ctx.textBaseline = "middle";
      markets.forEach((m, i) => {
        const lon = m.at[0] * RAD;
        const lat = m.at[1] * RAD;
        const cosD = Math.cos(lon) * cosLon0 + Math.sin(lon) * sinLon0;
        const sinD = Math.sin(lon) * cosLon0 - Math.cos(lon) * sinLon0;
        const z = sinLat0 * Math.sin(lat) + cosLat0 * Math.cos(lat) * cosD;
        const x = cx0 + R * Math.cos(lat) * sinD;
        const y = cy0 - R * (cosLat0 * Math.sin(lat) - sinLat0 * Math.cos(lat) * cosD);
        spots[i] = { x, y, shown: z > 0.08 };
        if (z <= 0.08) return;
        const fade = Math.min(1, (z - 0.08) * 5);
        const chosen = i === v.selected;

        const beat = still ? 0.45 : (t * 0.42 + i * 0.27) % 1;
        ctx.beginPath();
        ctx.arc(x, y, 5 + beat * 15, 0, Math.PI * 2);
        ctx.strokeStyle = ink.accent;
        ctx.globalAlpha = fade * (1 - beat) * 0.7;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.globalAlpha = fade;
        ctx.beginPath();
        ctx.arc(x, y, chosen ? 4 : 3, 0, Math.PI * 2);
        ctx.fillStyle = ink.accent;
        ctx.fill();

        if (chosen) {
          // Corner brackets around the chosen market, like the locked blips on the hero's radar.
          const b = 11;
          const c = 4;
          ctx.strokeStyle = ink.fg;
          ctx.lineWidth = 1;
          ctx.beginPath();
          for (const [dx, dy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) {
            ctx.moveTo(x + dx * b, y + dy * (b - c));
            ctx.lineTo(x + dx * b, y + dy * b);
            ctx.lineTo(x + dx * (b - c), y + dy * b);
          }
          ctx.stroke();
        }

        // On a small globe the names would sit on top of each other, so only the chosen market is named.
        if (!chosen && size < 400) {
          ctx.globalAlpha = 1;
          return;
        }
        const label = m.market.toUpperCase();
        const width = ctx.measureText(label).width;
        const right = x + 18 + width < size - 4;
        // A dark plate behind the name, so it reads over the dots.
        ctx.globalAlpha = fade * 0.82;
        ctx.fillStyle = ink.bg;
        ctx.fillRect(right ? x + 14 : x - 22 - width, y - 8, width + 8, 16);
        ctx.globalAlpha = fade;
        ctx.textAlign = right ? "left" : "right";
        ctx.fillStyle = chosen ? ink.fg : ink.muted;
        ctx.fillText(label, right ? x + 18 : x - 18, y + 0.5);
        ctx.globalAlpha = 1;
      });
    }

    const tick = (now: number) => {
      frame = 0;
      if (!visible) return;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      const t = now / 1000;
      if (land && now - litAt > 60_000) {
        lightLand(land, new Date());
        litAt = now;
      }
      if (!dragging) {
        if (v.target) {
          // Ease towards the chosen market, the short way round.
          const k = still ? 1 : 1 - Math.exp(-dt * 3.2);
          const dLon = turn(v.lon, v.target.lon);
          const dLat = v.target.lat - v.lat;
          v.lon += dLon * k;
          v.lat += dLat * k;
          if (Math.abs(dLon) < 0.15 && Math.abs(dLat) < 0.15) v.target = null;
        } else if (Math.abs(v.spin) > 0.5) {
          v.lon += v.spin * dt;
          v.spin *= Math.exp(-dt * 2.4);
        } else if (!still && t - v.touchedAt > REST) {
          v.lon += DRIFT * dt;
        }
      }
      draw(now);
      frame = requestAnimationFrame(tick);
    };
    const run = () => {
      if (visible && !frame) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    };

    // ---- Turning it by hand ----
    let dragging = false;
    let moved = 0;
    let px = 0;
    let py = 0;
    let pt = 0;
    const at = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const hit = (e: PointerEvent) => {
      const p = at(e);
      return spots.findIndex((s) => s.shown && Math.hypot(s.x - p.x, s.y - p.y) < 20);
    };
    const down = (e: PointerEvent) => {
      dragging = true;
      moved = 0;
      px = e.clientX;
      py = e.clientY;
      pt = performance.now();
      v.target = null;
      v.spin = 0;
      v.touchedAt = pt / 1000;
      el.setPointerCapture(e.pointerId);
      el.style.cursor = "grabbing";
    };
    const move = (e: PointerEvent) => {
      if (!dragging) {
        el.style.cursor = hit(e) >= 0 ? "pointer" : "grab";
        return;
      }
      const R = size / 2 - 14;
      const dx = e.clientX - px;
      const dy = e.clientY - py;
      const now = performance.now();
      const dLon = (-dx / R) / RAD;
      v.lon += dLon;
      v.lat = clamp(v.lat + (dy / R) / RAD, LAT_LIMIT.min, LAT_LIMIT.max);
      // What the globe keeps turning at when it is let go.
      const dt = Math.max(1, now - pt) / 1000;
      v.spin = clamp(0.7 * v.spin + 0.3 * (dLon / dt), -150, 150);
      moved += Math.abs(dx) + Math.abs(dy);
      px = e.clientX;
      py = e.clientY;
      pt = now;
      v.touchedAt = now / 1000;
    };
    const up = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      el.style.cursor = "grab";
      v.touchedAt = performance.now() / 1000;
      // A press that barely moved is a click: on a marker, it chooses that market.
      if (moved < 6) {
        const i = hit(e);
        if (i >= 0) choose(i);
        v.spin = 0;
      } else if (still || performance.now() - pt > 120) {
        v.spin = 0; // held still before letting go: no momentum
      }
    };
    const cancel = () => {
      dragging = false;
      v.spin = 0;
      el.style.cursor = "grab";
    };
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerup", up);
    el.addEventListener("pointercancel", cancel);

    // ---- Sizing, and resting while off screen ----
    const sized = new ResizeObserver(resize);
    sized.observe(box);
    let asked = false;
    const seen = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
        // The land is fetched the first time the globe comes near the screen, not with the page.
        if (visible && !asked) {
          asked = true;
          fetch("/globe/land.json")
            .then((r) => (r.ok ? r.json() : null))
            .then((data: { dots?: number[] } | null) => {
              if (!data?.dots?.length) return;
              land = buildLand(data.dots);
              lightLand(land, new Date());
              litAt = performance.now();
              draw(performance.now());
            })
            .catch(() => {}); // Without the land it is still a sphere with four markers.
        }
        run();
      },
      { rootMargin: "200px 0px" },
    );
    seen.observe(box);
    const shown = () => {
      if (!document.hidden) run();
    };
    document.addEventListener("visibilitychange", shown);

    return () => {
      cancelAnimationFrame(frame);
      sized.disconnect();
      seen.disconnect();
      document.removeEventListener("visibilitychange", shown);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerup", up);
      el.removeEventListener("pointercancel", cancel);
    };
    // Set up once: the loop reads everything it needs from refs, and `choose` only writes to them.
  }, []);

  return (
    <div className="grid items-center gap-10 rounded-xl border border-line bg-surface p-4 sm:p-6 lg:grid-cols-[1.1fr_0.9fr] lg:gap-14 lg:p-10">
      <div>
        <div ref={wrap} className="relative mx-auto aspect-square w-full max-w-[520px]">
          <canvas
            ref={canvas}
            role="img"
            aria-label={`A globe you can turn, with a marker on each live market: ${markets.map((m) => m.market).join(", ")}.`}
            className="absolute inset-0 h-full w-full cursor-grab touch-pan-y select-none"
          />
        </div>
        <p className="mt-3 text-center font-mono text-[11px] text-muted">
          A drawing, not a screenshot · Drag to turn it · The bright side is where it is day right now
        </p>
      </div>

      <div>
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Markets</p>
        <ul className="mt-4 space-y-2">
          {markets.map((m, i) => {
            const on = i === selected;
            return (
              <li key={m.market}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => choose(i)}
                  className={cx(
                    "group w-full rounded-lg border px-4 py-3.5 text-left transition-colors duration-200",
                    on ? "border-line-strong bg-bg" : "border-transparent hover:border-line hover:bg-bg/60",
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <span aria-hidden="true" className="relative flex h-1.5 w-1.5">
                      <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
                      <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
                    </span>
                    <span className="text-[17px] font-medium text-fg">{m.market}</span>
                    <span className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-muted">Live</span>
                  </span>
                  <span className="mt-1.5 block pl-4 text-[14px] leading-6 text-fg/80">{m.niche} · four agents · one installer</span>
                </button>
                <Link href={m.href} className="mt-1 inline-flex items-center gap-1.5 pl-8 text-[13px] text-muted underline decoration-line-strong underline-offset-4 hover:text-fg">
                  Open the {m.market} page
                </Link>
              </li>
            );
          })}
          <li className="rounded-lg border border-dashed border-line px-4 py-3.5">
            <span className="flex items-center gap-2.5">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-line-strong" />
              <span className="text-[17px] font-medium text-muted">Next market</span>
            </span>
            <span className="mt-1.5 block pl-4 text-[14px] leading-6 text-muted">Not chosen yet. We open it once {markets[0].market} works, not before.</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
