import { managedSending } from "@/lib/content";
import { Check, Eyebrow } from "./ui";

/** The optional Managed Sending Infrastructure add-on, shown under the plans on /pricing. */
export function ManagedSending() {
  const m = managedSending;
  return (
    <article className="rounded-xl border border-line bg-surface">
      <div className="grid gap-8 p-6 sm:p-8 lg:grid-cols-[1fr_1.2fr] lg:gap-12">
        <div>
          <Eyebrow>Optional add-on</Eyebrow>
          <h2 className="mt-3 text-[22px] font-semibold tracking-[-0.02em] text-fg sm:text-[26px]">{m.name}</h2>
          <p className="mt-4 flex items-baseline gap-1.5">
            <span className="text-[36px] font-semibold tracking-[-0.02em] text-fg">{m.price}</span>
            <span className="text-sm text-muted">{m.cadence}</span>
          </p>
          <p className="mt-3 max-w-md text-[15px] leading-7 text-muted">{m.summary}</p>
        </div>
        <div>
          <p className="font-mono text-[12px] text-muted">One pack includes</p>
          <ul className="mt-4 space-y-2.5">
            {m.includes.map((item) => (
              <li key={item} className="flex items-start gap-3 text-[14px] leading-6 text-fg/90">
                <Check className="mt-[5px] shrink-0 text-muted" />
                {item}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <ul className="grid gap-x-8 gap-y-2 border-t border-line px-6 py-5 text-[13px] leading-6 text-muted sm:px-8 md:grid-cols-2">
        {m.notes.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
    </article>
  );
}
