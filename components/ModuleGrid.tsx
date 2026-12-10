import { modules } from "@/lib/content";

/** The four stages in detail, for /product: one row per stage, each revealed as it scrolls in. */
export function StepsDetail() {
  return (
    <ol className="border-b border-line">
      {modules.map((m) => (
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
            <h2 className="mt-2 text-[22px] font-medium tracking-[-0.01em] text-fg sm:text-[26px]">{m.title}</h2>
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
