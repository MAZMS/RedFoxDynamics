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
      className={cx("inline-flex h-2 w-2 rounded-full", status === "In development" ? "bg-muted" : "border border-muted")}
    />
  );
}

/** `headingLevel` 2 when the timeline sits directly under the page's h1 (the /roadmap page). */
export function RoadmapTimeline({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  return (
    // Columns arrive one after another, each under a line that draws itself.
    <ol data-reveal="stagger" className="grid gap-10 lg:grid-cols-3 lg:gap-8">
      {roadmap.map((r) => (
        <li key={r.phase} className="relative pt-6">
          <span aria-hidden="true" className="rule-draw absolute inset-x-0 top-0 h-px bg-line-strong" />
          <div className="flex items-center justify-between font-mono text-[12px] text-muted">
            <span className="flex items-center gap-2">
              <StatusDot status={r.status} />
              <span className={r.status === "Live" ? "text-fg" : undefined}>{r.status}</span>
            </span>
            <span>
              {r.version} · {r.target}
            </span>
          </div>
          <Heading className="mt-4 text-lg font-medium text-fg">{r.title}</Heading>
          <ul className="mt-3 space-y-1.5">
            {r.items.map((item) => (
              <li key={item} className="text-[15px] leading-7 text-muted">
                {item}
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  );
}
