import type { CSSProperties } from "react";
import { CLIENTS_PER_WEEK, team } from "@/lib/content";
import { site } from "@/lib/site";
import { ri } from "./Reveal";
import { RevealEmail } from "./RevealEmail";
import { SeatsFor } from "./Seats";

// The team (lib/content.ts `team`, read from the live Team screen): the founder, the assistant, and
// one agent per market, each with a picture and an email behind "Show email". Every box except the
// founder is an AI agent, and the caption says so. Each agent shows its live seats (components/Seats.tsx).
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

/** A box on the chart: picture, name, role, and the email behind "Show email". */
function Person({ name, role, face, mail, alt }: { name: string; role: string; face: string; mail: string; alt: string }) {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-line bg-bg px-3 py-3 text-left">
      {/* A static export has no image optimizer, so a plain <img>. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={face} alt={alt} width={48} height={48} loading="lazy" className="h-12 w-12 shrink-0 rounded-full border border-line-strong object-cover" />
      <div className="min-w-0">
        <p className="text-[15px] font-medium text-fg">{name}</p>
        <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">{role}</p>
        <div className="mt-1.5">
          <RevealEmail enc={mail} />
        </div>
      </div>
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
  const { assistant, markets, asOf } = team;
  return (
    // overflow-clip: the rail's streaks are moved by a share of the rail's width, which would
    // otherwise reach past the frame and give the page a sideways scrollbar.
    <figure data-loop className="overflow-clip rounded-xl border border-line bg-surface p-4 sm:p-6">
      <ol className="mx-auto max-w-xs">
        <li>
          <div className="rv" style={ri(0)}>
            <Person name={site.founder.name} role="Founder" face={team.founder.face} mail={team.founder.mail} alt={`${site.founder.name}, the founder: channel picture`} />
          </div>
          <Stem step={2} order={0} />
        </li>
        <li>
          <div className="rv" style={ri(3)}>
            <Person name={assistant.name} role={assistant.role} face={assistant.face} mail={assistant.mail} alt="Sam, the assistant: a drawn portrait" />
          </div>
          <Stem step={5} order={0.14} />
        </li>
      </ol>

      {/* The rail runs from the middle of the first market to the middle of the last (four columns,
          gap-4). The order splits here: one streak out to the middle of each column. */}
      <span aria-hidden="true" className="chain-rail relative mx-[calc((100%-3rem)/8)] hidden h-px bg-line-strong lg:block" style={ri(7)}>
        {["-50%", "-16.667%", "16.667%", "50%"].map((to) => (
          <span key={to} className="order-x" style={{ ...at(0.28), "--to": to } as CSSProperties} />
        ))}
      </span>

      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {markets.map((m, i) => (
          <li key={m.market}>
            <Stem step={10} order={0.45} show="hidden lg:block" />
            <div className="rv" style={ri(12 + i)}>
              <div className="order-ring relative rounded-lg border border-line p-3" style={at(0.55)}>
                <p className="px-1 pb-3 pt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{m.market}</p>
                <div className="flex items-center gap-3 rounded-lg border border-line bg-bg px-3 py-3 text-left">
                  {/* The agent's HQ portrait. A static export has no image optimizer, so a plain <img>. */}
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.face}
                    alt={`${m.agent}, the Redfox agent for ${m.market}: a drawn portrait`}
                    width={48}
                    height={48}
                    loading="lazy"
                    className="h-12 w-12 shrink-0 rounded-full border border-line-strong object-cover"
                  />
                  <div className="min-w-0">
                    <p className="text-[15px] font-medium text-fg">{m.agent}</p>
                    <p className="mt-0.5 font-mono text-[11px] uppercase tracking-[0.1em] text-muted">Agent</p>
                  </div>
                </div>
                <p className="mt-2 flex items-center gap-2 px-1 font-mono text-[11px] text-muted">
                  <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-accent" />
                  <SeatsFor agent={m.agent} />
                </p>
                <div className="mt-2 px-1">
                  <RevealEmail enc={m.mail} />
                </div>
              </div>
            </div>
          </li>
        ))}
      </ul>

      <figcaption className="rv mt-5 text-[12px] leading-5 text-muted" style={ri(17)}>
        The team on {asOf}. One founder. Every other name on this chart is an AI agent, not a person. Each agent takes {CLIENTS_PER_WEEK} new client files a week, and the seat counts are live. Click to show an address.
      </figcaption>
    </figure>
  );
}
