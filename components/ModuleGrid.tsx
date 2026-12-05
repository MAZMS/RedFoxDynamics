import { modules } from "@/lib/content";

export function ModuleGrid() {
  return (
    <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-2">
      {modules.map((m) => (
        <article key={m.code} className="flex flex-col bg-bg p-6 sm:p-8">
          <p className="font-mono text-[11px] tracking-wider text-muted">
            {m.code} <span className="text-line-strong">/</span> <span className="text-fg">{m.key}</span>
          </p>
          <h3 className="mt-4 text-lg font-medium leading-snug tracking-[-0.01em] text-fg">{m.title}</h3>
          <p className="mt-2 text-[15px] leading-7 text-muted">{m.summary}</p>
          <ul className="mt-5 space-y-2.5">
            {m.points.map((p) => (
              <li key={p} className="flex gap-3 text-[14px] leading-6 text-muted">
                <span aria-hidden="true" className="mt-[11px] h-px w-3 shrink-0 bg-line-strong" />
                <span>{p}</span>
              </li>
            ))}
          </ul>
          <p className="mt-6 border-t border-line pt-4 font-mono text-[12px] leading-5 text-muted">
            <span className="text-fg">OUT →</span> {m.output}
          </p>
        </article>
      ))}
    </div>
  );
}
