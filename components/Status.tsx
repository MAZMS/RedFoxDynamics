import { status } from "@/lib/content";

// Where Redfox stands, in two columns: what runs today, and what is honestly not decided. This
// replaced a three-column roadmap with versions and quarters, which promised dates nobody could keep.
// Each column arrives under a line that draws itself.

/** `headingLevel` 2 when the block sits directly under the page's h1 (the /roadmap/ page). */
export function Status({ headingLevel = 3 }: { headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const { now, open } = status;
  return (
    <div data-reveal="stagger" className="grid gap-12 lg:grid-cols-2 lg:gap-16">
      <div className="relative pt-6">
        <span aria-hidden="true" className="rule-draw absolute inset-x-0 top-0 h-px bg-line-strong" />
        <p className="flex items-center gap-2 font-mono text-[12px] text-fg">
          {/* The one live thing on the page, so it gets the accent. */}
          <span className="relative flex h-2 w-2" aria-hidden="true">
            <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-accent" />
          </span>
          {now.note}
        </p>
        <Heading className="mt-4 text-lg font-medium text-fg">{now.label}</Heading>
        <ul className="mt-3 space-y-1.5">
          {now.items.map((item) => (
            <li key={item} className="text-[15px] leading-7 text-muted">
              {item}
            </li>
          ))}
        </ul>
      </div>

      <div className="relative pt-6">
        <span aria-hidden="true" className="rule-draw absolute inset-x-0 top-0 h-px bg-line-strong" />
        <p className="flex items-center gap-2 font-mono text-[12px] text-muted">
          <span aria-hidden="true" className="inline-flex h-2 w-2 rounded-full border border-muted" />
          {open.note}
        </p>
        <Heading className="mt-4 text-lg font-medium text-fg">{open.label}</Heading>
        <dl className="mt-3 space-y-4">
          {open.items.map((item) => (
            <div key={item.title}>
              <dt className="text-[15px] leading-7 text-fg">{item.title}</dt>
              <dd className="text-[15px] leading-7 text-muted">{item.body}</dd>
            </div>
          ))}
        </dl>
      </div>
    </div>
  );
}
