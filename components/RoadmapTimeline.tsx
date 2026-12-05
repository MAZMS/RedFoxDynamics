import { roadmap } from "@/lib/content";
import { cx } from "./ui";

function StatusDot({ status }: { status: string }) {
  if (status === "Live") {
    return (
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
        <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
      </span>
    );
  }
  return (
    <span
      aria-hidden="true"
      className={cx(
        "inline-flex h-2 w-2 rounded-full",
        status === "In development" ? "bg-muted" : "border border-muted",
      )}
    />
  );
}

export function RoadmapTimeline() {
  return (
    <ol className="grid gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-3">
      {roadmap.map((r) => (
        <li key={r.phase} className="flex flex-col bg-bg p-6 sm:p-8">
          <div className="flex items-center justify-between gap-4 font-mono text-[11px] tracking-wider">
            <span className="text-fg">
              {r.phase} <span className="text-muted">· {r.version}</span>
            </span>
            <span className="text-muted">{r.target}</span>
          </div>
          <p className="mt-4 flex items-center gap-2 font-mono text-[11px] text-muted">
            <StatusDot status={r.status} />
            <span className={r.status === "Live" ? "text-fg" : undefined}>{r.status}</span>
          </p>
          <h3 className="mt-3 text-[17px] font-medium leading-snug text-fg">{r.title}</h3>
          <ul className="mt-4 space-y-2.5">
            {r.items.map((item) => (
              <li key={item} className="flex gap-3 text-[14px] leading-6 text-muted">
                <span aria-hidden="true" className="mt-[11px] h-px w-3 shrink-0 bg-line-strong" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
