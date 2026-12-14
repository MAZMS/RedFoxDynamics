import type { Figure } from "@/lib/content";
import { Count, ri } from "./Reveal";

/**
 * A row of rules, each with its own number shown large above it and counting up once as the row
 * scrolls into view. Used on the home page for the boss's controls and for the sending limits.
 */
export function Figures({ items }: { items: readonly Figure[] }) {
  return (
    <ul data-reveal="stagger" className="grid gap-12 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
      {items.map((r, i) => (
        <li key={r.title} className="relative pt-7">
          <span aria-hidden="true" className="rule-draw absolute inset-x-0 top-0 h-px bg-line-strong" style={ri(i)} />
          {/* The number from the rule's own sentence, counting up once. */}
          <p className="text-[52px] font-semibold leading-none tracking-[-0.04em] text-fg sm:text-[60px]">
            {r.figure.before}
            <Count from={r.figure.from} to={r.figure.to} />
            {r.figure.after}
          </p>
          <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">{r.figure.unit}</p>
          <p className="mt-6 text-[17px] font-medium text-fg">{r.title}</p>
          <p className="mt-2 text-[15px] leading-7 text-muted">{r.body}</p>
        </li>
      ))}
    </ul>
  );
}
