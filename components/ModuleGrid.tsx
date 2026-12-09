import type { CSSProperties } from "react";
import { modules } from "@/lib/content";

/**
 * Short four-step overview for the home page. On wide screens one line runs under all four
 * steps and a signal travels along it, lighting each step as it passes (.pipe-* in globals.css).
 */
export function StepsOverview() {
  return (
    <div className="relative">
      <div aria-hidden="true" className="pipe-track hidden lg:block">
        <span className="pipe-beam" />
      </div>
      <ol className="reveal-stagger grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
        {modules.map((m, i) => (
          <li
            key={m.step}
            className="pipe-step relative border-t border-line pt-6 lg:border-t-0"
            style={{ "--i": i } as CSSProperties}
          >
            <span aria-hidden="true" className="pipe-node hidden lg:block" />
            <p className="pipe-num font-mono text-[12px] text-muted">{m.step}</p>
            <h3 className="mt-3 text-lg font-medium text-fg">{m.name}</h3>
            <p className="mt-2 text-[15px] leading-7 text-muted">{m.short}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Detailed version for /product: one row per stage. */
export function StepsDetail() {
  return (
    <ol className="border-b border-line">
      {modules.map((m) => (
        <li key={m.step} className="grid gap-4 border-t border-line py-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <p className="font-mono text-[12px] text-muted">
              {m.step} · {m.name}
            </p>
            <h2 className="mt-3 text-xl font-medium tracking-[-0.01em] text-fg">{m.title}</h2>
          </div>
          <div>
            <p className="text-[16px] leading-7 text-fg/90">{m.short}</p>
            <ul className="mt-4 space-y-2">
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
