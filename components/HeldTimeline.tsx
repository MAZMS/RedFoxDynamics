"use client";

import { useEffect, useRef, useState } from "react";
import { bookingLife } from "@/lib/melbourne";
import { cx } from "./ui";

// The life of one booking, from "yes" to Friday's invoice. The same clock runs in redfox-app
// (lib/appointment-rules.ts): held 30 minutes after the start unless a no-show is flagged, billable
// 24 hours later unless disputed. Click a stop or use the arrow keys; on screen and untouched, it
// plays through by itself (not with reduced motion).

const when = ["3 days before", "The day before", "The start", "+30 minutes", "+24 hours", "Friday"];

export function HeldTimeline() {
  const [at, setAt] = useState(0);
  const touched = useRef(false);
  const box = useRef<HTMLDivElement>(null);
  const last = bookingLife.length - 1;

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
            setAt((s) => (s >= last ? 0 : s + 1));
          }, 2600);
        }
      },
      { threshold: 0.4 },
    );
    seen.observe(el);
    return () => {
      window.clearInterval(timer);
      seen.disconnect();
    };
  }, [last]);

  const go = (i: number) => {
    touched.current = true;
    setAt(Math.max(0, Math.min(last, i)));
  };
  const stop = bookingLife[at];

  return (
    <div ref={box} className="rounded-xl border border-line bg-surface p-5 sm:p-8">
      <div
        role="slider"
        tabIndex={0}
        aria-label="Where the booking is"
        aria-valuemin={0}
        aria-valuemax={last}
        aria-valuenow={at}
        aria-valuetext={`${when[at]}: ${stop.label}`}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight" || e.key === "ArrowUp") go(at + 1);
          if (e.key === "ArrowLeft" || e.key === "ArrowDown") go(at - 1);
        }}
        className="relative rounded-md px-1 pt-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
      >
        {/* The track, and how far along it the booking is. */}
        <div className="absolute left-[calc(100%/12)] right-[calc(100%/12)] top-[17px] h-px bg-line-strong" aria-hidden="true">
          <div className="h-px origin-left bg-accent transition-transform duration-500 ease-out" style={{ transform: `scaleX(${at / last})` }} />
        </div>
        <ol className="relative grid grid-cols-6">
          {bookingLife.map((s, i) => {
            const done = i <= at;
            return (
              <li key={s.label} className="flex flex-col items-center">
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={() => go(i)}
                  aria-label={`${when[i]}: ${s.label}`}
                  className="group flex flex-col items-center gap-3 px-1"
                >
                  <span
                    className={cx(
                      "relative z-10 h-[18px] w-[18px] rounded-full border-2 transition-colors duration-300",
                      i === at ? "border-accent bg-accent" : done ? "border-accent bg-bg" : "border-line-strong bg-bg group-hover:border-muted",
                    )}
                  />
                  <span className={cx("text-center text-[12px] leading-4 sm:text-[13.5px]", done ? "text-fg" : "text-muted group-hover:text-fg")}>{s.label}</span>
                  <span className="hidden text-center font-mono text-[10.5px] text-muted sm:block">{when[i]}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div key={at} className="patch-in mt-8 grid gap-4 border-t border-line pt-6 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-8">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{when[at]}</p>
          <p className="mt-2 text-[22px] font-semibold tracking-[-0.02em] text-fg">{stop.label}</p>
        </div>
        <p className="text-[15.5px] leading-7 text-muted">{stop.body}</p>
      </div>
    </div>
  );
}
