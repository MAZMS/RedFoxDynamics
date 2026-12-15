import type { CSSProperties } from "react";
import type { Step } from "@/lib/content";

/** A list of numbered steps in detail, for /product: one row per step, each revealed as it scrolls in. */
export function StepsDetail({ steps }: { steps: readonly Step[] }) {
  return (
    <ol className="border-b border-line">
      {steps.map((m) => (
        <li
          key={m.step}
          data-reveal="up"
          className="grid gap-4 border-t border-line py-10 sm:py-14 lg:grid-cols-[1fr_1.4fr] lg:gap-16"
        >
          <div>
            <p aria-hidden="true" className="outline-type text-[64px] sm:text-[88px]">
              {m.step}
            </p>
            <p className="mt-4 font-mono text-[12px] text-muted">
              <span className="sr-only">Step {Number(m.step)}: </span>
              {m.name}
            </p>
            <h3 className="mt-2 text-[22px] font-medium tracking-[-0.01em] text-fg sm:text-[26px]">{m.title}</h3>
          </div>
          <div className="lg:pt-3">
            <p className="text-[16px] leading-7 text-fg/90 sm:text-[17px] sm:leading-8">{m.short}</p>
            <ul className="mt-5 space-y-2">
              {m.points.map((p) => (
                <li key={p} className="flex gap-3 text-[15px] leading-7 text-muted">
                  <span aria-hidden="true" className="mt-[13px] h-px w-3 shrink-0 bg-line-strong" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </div>
        </li>
      ))}
    </ol>
  );
}

/**
 * The same steps, short: four cards in a row (two by two on tablets, stacked on phones). Used on
 * the home page for how renting an agent works.
 */
export function StepsSummary({ steps }: { steps: readonly Step[] }) {
  return (
    // data-loop: once the cards are in, a short orange streak runs along each card's top line in
    // turn, 01 to 04 and round again: the work passing from one step to the next (.order-run in
    // app/globals.css). It rests while the section is off screen.
    <ol data-reveal="stagger" data-loop className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
      {steps.map((m, i) => (
        <li key={m.step} className="relative pt-6">
          <span aria-hidden="true" className="rule-draw absolute inset-x-0 top-0 h-px bg-line-strong" />
          <span aria-hidden="true" className="absolute inset-x-0 -top-px h-[3px] overflow-hidden">
            <span className="order-run" style={{ "--o": i / steps.length } as CSSProperties} />
          </span>
          <p className="font-mono text-[12px] text-muted">
            {m.step} <span aria-hidden="true">/</span> {String(steps.length).padStart(2, "0")}
          </p>
          <h3 className="mt-3 text-[26px] font-semibold leading-none tracking-[-0.03em] text-fg">{m.name}</h3>
          <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{m.title}</p>
          <p className="mt-4 text-[15px] leading-7 text-muted">{m.short}</p>
        </li>
      ))}
    </ol>
  );
}
