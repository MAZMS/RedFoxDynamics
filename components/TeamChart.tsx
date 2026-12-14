import { team } from "@/lib/content";
import { site } from "@/lib/site";

// The chain of command of Redfox Dynamics's own sales team (lib/content.ts `team`, read from the
// live Team screen). Orders go down it and reports come back up it. One person at the top; every
// other box is an agent, and the caption says so.
//
// On wide screens the four markets sit side by side under one rail. On phones they stack, and the
// rail is left out.

function Person({ name, role }: { name: string; role: string }) {
  return (
    <div className="rounded-lg border border-line bg-bg px-4 py-3 text-left">
      <p className="text-[15px] font-medium text-fg">{name}</p>
      <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">{role}</p>
    </div>
  );
}

/** The short vertical line between two levels. */
function Stem() {
  return <span aria-hidden="true" className="mx-auto block h-6 w-px bg-line-strong" />;
}

export function TeamChart() {
  const { assistant, lead, markets, asOf } = team;
  return (
    <figure className="rounded-xl border border-line bg-surface p-4 sm:p-6">
      <ol className="mx-auto max-w-xs">
        <li>
          <Person name={site.founder.name} role="Founder" />
          <Stem />
        </li>
        <li>
          <Person name={assistant.name} role={assistant.role} />
          <Stem />
        </li>
        <li>
          <Person name={lead.name} role={lead.role} />
          <Stem />
        </li>
      </ol>

      {/* The rail runs from the middle of the first market to the middle of the last (four columns, gap-4). */}
      <span aria-hidden="true" className="mx-[calc((100%-3rem)/8)] hidden h-px bg-line-strong lg:block" />

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {markets.map((m) => (
          <li key={m.market}>
            <span aria-hidden="true" className="mx-auto hidden h-6 w-px bg-line-strong lg:block" />
            <div className="rounded-lg border border-line p-3">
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
          </li>
        ))}
      </ul>

      <figcaption className="mt-5 text-[12px] leading-5 text-muted">
        The sales team&apos;s chain of command on {asOf}. One founder. Every other name on this chart is an agent.
      </figcaption>
    </figure>
  );
}
