import type { CSSProperties } from "react";
import { team } from "@/lib/content";
import { site } from "@/lib/site";
import { ri } from "./Reveal";

// The chain of command of Redfox Dynamics's own sales team (lib/content.ts `team`, read from the
// live Team screen). Orders go down it and reports come back up it. One person at the top; every
// other box is an agent, and the caption says so.
//
// On wide screens the four markets sit side by side under one rail. On phones they stack, and the
// rail is left out.
//
// Motion (app/globals.css, .chain-* and .order-*): when the chart scrolls into view it draws
// itself from the top down, each line growing out of the box above it. After that an order travels
// down it on a loop: a short orange streak down each line in turn, out along the rail to the four
// markets, and a ring around each market as it arrives. `--o` is when in the loop a piece plays
// (0 to 1). The chart is complete and still without scripts or with prefers-reduced-motion.

/** When in the loop (0 to 1) an order passes this piece. */
const at = (o: number) => ({ "--o": o }) as CSSProperties;

function Person({ name, role }: { name: string; role: string }) {
  return (
    <div className="rounded-lg border border-line bg-bg px-4 py-3 text-left">
      <p className="text-[15px] font-medium text-fg">{name}</p>
      <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">{role}</p>
    </div>
  );
}

/** The short vertical line between two levels, with the order that runs down it. `show` is its display classes. */
function Stem({ step, order, show = "block" }: { step: number; order: number; show?: string }) {
  return (
    <span aria-hidden="true" className={`chain-stem relative mx-auto h-8 w-px bg-line-strong ${show}`} style={ri(step)}>
      <span className="order-y" style={at(order)} />
    </span>
  );
}

export function TeamChart() {
  const { assistant, lead, markets, asOf } = team;
  return (
    // overflow-clip: the rail's streaks are moved by a share of the rail's width, which would
    // otherwise reach past the frame and give the page a sideways scrollbar.
    <figure data-loop className="overflow-clip rounded-xl border border-line bg-surface p-4 sm:p-6">
      <ol className="mx-auto max-w-xs">
        <li>
          <div className="rv" style={ri(0)}>
            <Person name={site.founder.name} role="Founder" />
          </div>
          <Stem step={2} order={0} />
        </li>
        <li>
          <div className="rv" style={ri(3)}>
            <Person name={assistant.name} role={assistant.role} />
          </div>
          <Stem step={5} order={0.11} />
        </li>
        <li>
          <div className="rv" style={ri(6)}>
            <Person name={lead.name} role={lead.role} />
          </div>
          <Stem step={8} order={0.22} />
        </li>
      </ol>

      {/* The rail runs from the middle of the first market to the middle of the last (four columns,
          gap-4). The order splits here: one streak out to the middle of each column. */}
      <span aria-hidden="true" className="chain-rail relative mx-[calc((100%-3rem)/8)] hidden h-px bg-line-strong lg:block" style={ri(10)}>
        {["-50%", "-16.667%", "16.667%", "50%"].map((to) => (
          <span key={to} className="order-x" style={{ ...at(0.33), "--to": to } as CSSProperties} />
        ))}
      </span>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {markets.map((m, i) => (
          <li key={m.market}>
            <Stem step={13} order={0.5} show="hidden lg:block" />
            <div className="rv" style={ri(15 + i)}>
              <div className="order-ring relative rounded-lg border border-line p-3" style={at(0.6)}>
                <p className="px-1 pb-3 pt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{m.market}</p>
                <ul className="space-y-2">
                  <li>
                    <Person name={m.ops} role="Operations lead" />
                  </li>
                  <li>
                    <Person name={m.leadGen} role="Lead generator" />
                  </li>
                  <li>
                    <Person name={m.closer} role="Sales closer" />
                  </li>
                </ul>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <figcaption className="rv mt-5 text-[12px] leading-5 text-muted" style={ri(20)}>
        The sales team&apos;s chain of command on {asOf}. One founder. Every other name on this chart is an agent.
      </figcaption>
    </figure>
  );
}
