import { architecture } from "@/lib/content";
import { Fragment } from "react";
import { cx } from "./ui";

// Four stages left to right (stacked on phones), all reading and writing one Postgres database.

function Arrow() {
  return (
    <div aria-hidden="true" className="flex items-center justify-center py-1 text-line-strong lg:px-1 lg:py-0">
      <svg viewBox="0 0 24 12" className="h-3 w-6 rotate-90 lg:rotate-0" fill="none">
        <path d="M0 6h21M16.5 1.5 21.5 6 16.5 10.5" stroke="currentColor" strokeWidth="1.25" />
      </svg>
    </div>
  );
}

export function ArchitectureDiagram() {
  const { stages, dataPlane } = architecture;
  return (
    <figure
      aria-label={`Redfox architecture: ${stages.map((s) => s.key).join(", then ")}, all backed by ${dataPlane}.`}
      className="rounded-xl border border-line bg-surface p-4 sm:p-6"
    >
      <ol className="grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)_auto_minmax(0,1fr)]">
        {stages.map((s, i) => (
          <Fragment key={s.key}>
            <li
              className={cx(
                "rounded-lg border bg-bg p-4",
                "model" in s && s.model ? "border-accent/40" : "border-line",
              )}
            >
              <p className="text-[15px] font-medium text-fg">{s.key}</p>
              <p className="mt-1 text-[13px] leading-5 text-muted">{s.detail}</p>
              <p className="mt-3 font-mono text-[11px] leading-5 text-muted">{s.services.join(" · ")}</p>
            </li>
            {i < stages.length - 1 ? (
              <li aria-hidden="true" className="flex list-none items-center justify-center">
                <Arrow />
              </li>
            ) : null}
          </Fragment>
        ))}
      </ol>
      <div className="mt-3 rounded-lg border border-line bg-bg px-4 py-3 text-center font-mono text-[12px] text-muted">
        All data in <span className="text-fg">{dataPlane}</span>
      </div>
      <figcaption className="mt-4 flex items-center gap-2 text-[12px] text-muted">
        <span className="inline-block h-2.5 w-2.5 rounded-sm border border-accent/60" aria-hidden="true" />
        Stages that call Gemini on Vertex AI
      </figcaption>
    </figure>
  );
}
