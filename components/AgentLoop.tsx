"use client";

import { useEffect, useRef, useState } from "react";
import { cx } from "./ui";

// One agent's loop, end to end: every Redfox agent runs all five stages itself, in its own patch.
// The agent's marker travels the ring from stage to stage (a rotation, so transform only); choose a
// stage to stop it there. Each stage says what the agent does and what the software won't let it
// skip, which is the part that lives in code (redfox-app lib/au-rules.ts, lib/appointments.ts).

const stages = [
  {
    name: "Find",
    does: "Finds the businesses worth a meeting in its patch. In Melbourne: factories and warehouses with no panels on the roof, and the person who decides.",
    rule: "Public business sources only, and every fact links to its page. No bought or scraped lists.",
  },
  {
    name: "Reach",
    does: "Writes to the person who decides, one to one, and answers every reply the same day.",
    rule: "Sending windows, daily caps, opt-outs and bounce limits are in the code. Every message says it's from an AI assistant at Redfox.",
  },
  {
    name: "Qualify",
    does: "Checks the fit before anything is booked: the right person, the right site, a real need and a real yes.",
    rule: "A booking that misses a check is refused by the software, not left to judgement.",
  },
  {
    name: "Book",
    does: "Books the meeting into the client's calendar and confirms it the day before.",
    rule: "Only inside the client's locked territory, and never less than 30 minutes ahead.",
  },
  {
    name: "Check",
    does: "Checks the meeting was held, keeps the proof, and handles disputes and invoices.",
    rule: "The no-show and dispute windows run on the clock: 30 minutes, then 24 hours.",
  },
] as const;

const C = 160;
const R = 104;
const angle = (i: number) => (i * 360) / stages.length;
const at = (i: number) => {
  const t = (angle(i) * Math.PI) / 180;
  return { x: C + R * Math.sin(t), y: C - R * Math.cos(t) };
};

export function AgentLoop() {
  const [stage, setStage] = useState(0);
  // Counts every step taken, so the marker keeps turning forward past "Check" back to "Find".
  const [turns, setTurns] = useState(0);
  const touched = useRef(false);
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = box.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer = 0;
    const seen = new IntersectionObserver(
      ([e]) => {
        window.clearInterval(timer);
        if (e.isIntersecting && !touched.current) {
          timer = window.setInterval(() => {
            if (touched.current) return window.clearInterval(timer);
            setStage((s) => (s + 1) % stages.length);
            setTurns((n) => n + 1);
          }, 3000);
        }
      },
      { threshold: 0.35 },
    );
    seen.observe(el);
    return () => {
      window.clearInterval(timer);
      seen.disconnect();
    };
  }, []);

  const choose = (i: number) => {
    touched.current = true;
    // Turn forward the short way round, never backwards past the start.
    const ahead = (i - stage + stages.length) % stages.length;
    setTurns((n) => n + ahead);
    setStage(i);
  };
  const s = stages[stage];

  return (
    <div ref={box} className="grid items-center gap-8 rounded-xl border border-line bg-surface p-5 sm:p-8 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
      <div className="mx-auto w-full max-w-[360px]">
        <svg viewBox="0 0 320 320" className="block h-auto w-full" role="img" aria-label={`The loop every agent runs: ${stages.map((x) => x.name).join(", ")}, then again.`}>
          <circle cx={C} cy={C} r={R} fill="none" className="stroke-line-strong" strokeWidth="1" />
          <circle cx={C} cy={C} r={R - 22} fill="none" className="stroke-line" strokeWidth="1" strokeDasharray="2 5" />
          {/* The agent's marker: an arc of the ring, turned to the current stage. */}
          <g className="transition-transform duration-700 ease-out" style={{ transform: `rotate(${turns * (360 / stages.length)}deg)`, transformOrigin: `${C}px ${C}px` }}>
            <path d={`M${C} ${C - R} A${R} ${R} 0 0 1 ${at(1).x} ${at(1).y}`} fill="none" className="stroke-accent" strokeWidth="2" strokeOpacity="0.9" transform={`rotate(-${360 / stages.length} ${C} ${C})`} />
          </g>
          {stages.map((x, i) => {
            const p = at(i);
            const on = i === stage;
            return (
              <g key={x.name} onClick={() => choose(i)} className="cursor-pointer">
                <circle cx={p.x} cy={p.y} r="22" fill="transparent" />
                <circle cx={p.x} cy={p.y} r={on ? 7 : 5} className={cx("transition-colors duration-300", on ? "fill-accent" : "fill-bg stroke-muted")} strokeWidth="1.5" />
                <text
                  x={p.x}
                  y={p.y + (p.y < C - 40 ? -16 : p.y > C + 40 ? 24 : 4)}
                  dx={p.y >= C - 40 && p.y <= C + 40 ? (p.x > C ? 14 : -14) : 0}
                  textAnchor={p.y >= C - 40 && p.y <= C + 40 ? (p.x > C ? "start" : "end") : "middle"}
                  className={cx("font-mono transition-colors duration-300", on ? "fill-fg" : "fill-muted")}
                  fontSize="11"
                  letterSpacing="1.2"
                >
                  {x.name.toUpperCase()}
                </text>
              </g>
            );
          })}
          {/* The middle: the agent, and which stage it's on. */}
          <text x={C} y={C - 6} textAnchor="middle" className="fill-muted font-mono" fontSize="9.5" letterSpacing="1.5">
            ONE AGENT
          </text>
          <text x={C} y={C + 14} textAnchor="middle" className="fill-fg" fontSize="15" fontWeight="600">
            {String(stage + 1).padStart(2, "0")} / {String(stages.length).padStart(2, "0")}
          </text>
        </svg>
      </div>

      <div>
        <div role="tablist" aria-label="Stages" className="flex flex-wrap gap-1.5">
          {stages.map((x, i) => (
            <button
              key={x.name}
              type="button"
              role="tab"
              aria-selected={i === stage}
              onClick={() => choose(i)}
              className={cx(
                "rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors duration-150",
                i === stage ? "border-accent text-fg" : "border-line-strong text-muted hover:text-fg",
              )}
            >
              {x.name}
            </button>
          ))}
        </div>
        <div key={stage} role="tabpanel" className="patch-in mt-6">
          <p className="text-[clamp(1.75rem,4vw,2.5rem)] font-semibold leading-tight tracking-[-0.03em] text-fg">{s.name}</p>
          <p className="mt-4 text-[16px] leading-7 text-fg/85">{s.does}</p>
          <div className="mt-6 border-t border-line pt-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Built into the software</p>
            <p className="mt-2 text-[15px] leading-7 text-muted">{s.rule}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
