"use client";

import { useState } from "react";
import { heldChecks } from "@/lib/melbourne";
import { cx } from "./ui";

// "Does this one count?" Switch the checks on and off and see whether a meeting would be billed.
// The same four checks gate a booking in redfox-app (qualificationGaps in lib/appointment-rules.ts),
// and "turned up" is the no-show window.

type Key = (typeof heldChecks)[number]["id"] | "showed";

function Switch({ on, onChange, label, hint }: { on: boolean; onChange: () => void; label: string; hint: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={onChange}
      className="flex w-full items-start gap-4 rounded-lg border border-line bg-bg p-4 text-left transition-colors duration-150 hover:border-line-strong"
    >
      <span aria-hidden="true" className={cx("relative mt-0.5 h-5 w-9 shrink-0 rounded-full border transition-colors duration-200", on ? "border-accent bg-accent" : "border-line-strong bg-surface-2")}>
        <span className={cx("absolute left-0.5 top-0.5 h-3.5 w-3.5 rounded-full transition-transform duration-200", on ? "translate-x-4 bg-bg" : "bg-muted")} />
      </span>
      <span>
        <span className="block text-[15px] text-fg">{label}</span>
        <span className="mt-0.5 block text-[13px] leading-5 text-muted">{hint}</span>
      </span>
    </button>
  );
}

export function HeldChecker() {
  const [on, setOn] = useState<Record<Key, boolean>>({ dm: true, site: true, bill: true, intent: true, showed: true });
  const flip = (k: Key) => setOn((s) => ({ ...s, [k]: !s[k] }));
  const failed = heldChecks.filter((c) => !on[c.id]);
  const billable = on.showed && failed.length === 0;

  return (
    <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
      <div className="space-y-2">
        {heldChecks.map((c) => (
          <Switch key={c.id} on={on[c.id]} onChange={() => flip(c.id)} label={c.label} hint={c.hint} />
        ))}
        <Switch on={on.showed} onChange={() => flip("showed")} label="They turned up" hint="And your rep did. If your rep misses it, it still counts as held." />
      </div>

      <div aria-live="polite" className="flex flex-col justify-between rounded-xl border border-line bg-surface p-6 sm:p-8">
        <div key={billable ? "yes" : `no-${failed.length}-${on.showed}`} className="patch-in">
          <p className="flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
            <span aria-hidden="true" className={cx("h-2 w-2 rounded-full", billable ? "bg-accent" : "bg-line-strong")} />
            Result
          </p>
          <p className="mt-4 text-[clamp(2rem,5vw,3rem)] font-semibold leading-none tracking-[-0.035em] text-fg">{billable ? "Billable." : "Free."}</p>
          <p className="mt-4 text-[15.5px] leading-7 text-muted">
            {billable
              ? "A held appointment: a qualified decision-maker met your rep. This is the only thing you ever pay for."
              : !on.showed
                ? "A no-show. Flag it from your client file once the meeting starts, and we book you a replacement."
                : `Not qualified: ${failed.map((c) => c.miss).join(", ")}. Flag it within 24 hours and it's replaced free.`}
          </p>
        </div>
        <p className="mt-8 border-t border-line pt-5 text-[13px] leading-6 text-muted">
          Your first held appointment is free. After that, only billable ones are invoiced, on Fridays.
        </p>
      </div>
    </div>
  );
}
