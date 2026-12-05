import { architecture } from "@/lib/content";
import { Fragment } from "react";
import { cx } from "./ui";

// Desktop: four stages in a row with arrows between them, joined to a shared Postgres bar below.
// Mobile: the same stages stacked top to bottom. Built in HTML/CSS so it stays sharp and legible.

const cols = "lg:grid-cols-[minmax(0,1fr)_28px_minmax(0,1fr)_28px_minmax(0,1fr)_28px_minmax(0,1fr)]";

function Arrow() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center py-2 text-muted lg:py-0">
      <svg viewBox="0 0 28 12" className="h-3 w-7 rotate-90 lg:rotate-0" fill="none">
        <path d="M0 6h25M20 1.5 25.5 6 20 10.5" stroke="currentColor" strokeWidth="1.25" />
      </svg>
    </div>
  );
}

export function ArchitectureDiagram() {
  const { stages, dataPlane } = architecture;
  return (
    <figure
      aria-label="Redfox system architecture: data ingestion, Gemini research and personalization, multi-inbox execution, classification and human handoff, all backed by Cloud SQL for PostgreSQL."
      className="rounded-lg border border-line bg-surface p-4 sm:p-6"
    >
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">Pipeline / per account</p>
        <p className="flex items-center gap-2 font-mono text-[11px] text-muted">
          <span className="inline-block h-2 w-2 rounded-sm border border-accent" aria-hidden="true" />
          stage calls Gemini on Vertex AI
        </p>
      </div>

      <ol className={cx("grid grid-cols-1", cols)}>
        {stages.map((s, i) => (
          <Fragment key={s.key}>
            <li
              className={cx(
                "flex flex-col rounded-md border bg-bg p-4",
                "model" in s && s.model ? "border-accent/45" : "border-line-strong",
              )}
            >
              <div className="flex items-center justify-between font-mono text-[11px] tracking-wider">
                <span className="text-muted">{s.n}</span>
                <span className="text-fg">{s.key}</span>
              </div>
              <h3 className="mt-3 text-[15px] font-medium leading-snug text-fg">{s.title}</h3>
              <p className="mt-2 flex-1 text-[13px] leading-6 text-muted">{s.detail}</p>
              <ul className="mt-4 flex flex-wrap gap-1.5 border-t border-line pt-3">
                {s.services.map((svc) => (
                  <li
                    key={svc}
                    className="rounded border border-line px-1.5 py-0.5 font-mono text-[10.5px] leading-4 text-muted"
                  >
                    {svc}
                  </li>
                ))}
              </ul>
            </li>
            {i < stages.length - 1 ? (
              <li aria-hidden="true" className="flex list-none items-center justify-center">
                <Arrow />
              </li>
            ) : null}
          </Fragment>
        ))}
      </ol>

      {/* Read/write ties from every stage down to the shared database (desktop only). */}
      <div aria-hidden="true" className={cx("hidden lg:grid", cols)}>
        {stages.map((s, i) => (
          <Fragment key={s.key}>
            <div className="mx-auto h-7 border-l border-dashed border-line-strong" />
            {i < stages.length - 1 ? <div /> : null}
          </Fragment>
        ))}
      </div>
      <div aria-hidden="true" className="flex justify-center py-2 lg:hidden">
        <div className="h-6 border-l border-dashed border-line-strong" />
      </div>

      <div className="flex flex-col gap-1 rounded-md border border-line-strong bg-bg px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[12px] text-fg">
          <span className="text-muted">STATE / </span>
          {dataPlane.label}
        </p>
        <p className="font-mono text-[11px] text-muted">{dataPlane.detail}</p>
      </div>
    </figure>
  );
}
