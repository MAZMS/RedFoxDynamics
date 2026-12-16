"use client";

import { useState } from "react";
import { cityCompare } from "@/lib/melbourne";
import { cx } from "./ui";

// Melbourne against the other big four, on one measure at a time: ranked bars, Melbourne in the
// accent and the rest in grey, the value at each bar's tip. Switching the measure re-sorts the bars
// and grows them from the same baseline (transform only). Every value is printed, so nothing hides
// behind the hover.

const GREY = "#707070"; // 3.9:1 on the surface

export function CityCompare() {
  const [m, setM] = useState(0);
  const [hover, setHover] = useState<number | null>(null);
  const metric = cityCompare.metrics[m];
  const max = Math.max(...metric.values);
  const rows = cityCompare.cities.map((city, i) => ({ city, value: metric.values[i] })).sort((a, b) => (m === 0 ? b.value - a.value : a.value - b.value));

  return (
    <div className="rounded-xl border border-line bg-surface p-5 sm:p-7">
      <div role="tablist" aria-label="Measure" className="inline-flex flex-wrap gap-1 rounded-lg border border-line bg-bg p-1">
        {cityCompare.metrics.map((x, i) => (
          <button
            key={x.id}
            type="button"
            role="tab"
            aria-selected={i === m}
            onClick={() => setM(i)}
            className={cx("rounded-md px-3 py-1.5 text-[13px] transition-colors duration-150", i === m ? "bg-surface-2 text-fg" : "text-muted hover:text-fg")}
          >
            {i === 0 ? "Floorspace" : "Solar on it"}
          </button>
        ))}
      </div>

      <p className="mt-5 text-[15px] font-medium text-fg">
        {metric.label} <span className="font-normal text-muted">({metric.unit})</span>
      </p>

      <ul className="mt-5 space-y-3" role="tabpanel">
        {rows.map((r, i) => {
          const mel = r.city === "Melbourne";
          const shown = r.value.toFixed(metric.digits);
          return (
            <li
              key={r.city}
              className="grid grid-cols-[6.5rem_minmax(0,1fr)] items-center gap-3 sm:grid-cols-[7.5rem_minmax(0,1fr)]"
              onMouseEnter={() => setHover(i)}
              onMouseLeave={() => setHover(null)}
            >
              <span className={cx("text-[14px]", mel ? "font-medium text-fg" : "text-muted")}>{r.city}</span>
              <span className="relative flex h-6 items-center">
                <span
                  className="bar-grow block h-5 origin-left rounded-r-[4px]"
                  style={{ width: `${(r.value / max) * 82}%`, background: mel ? "var(--color-accent)" : GREY, opacity: hover === null || hover === i ? 1 : 0.55 }}
                  key={`${metric.id}-${r.city}`}
                />
                <span className="ml-2 font-mono text-[12.5px] tabular-nums text-fg">{shown}</span>
                {hover === i ? (
                  <span className="pointer-events-none absolute -top-8 left-0 z-10 whitespace-nowrap rounded-md border border-line-strong bg-bg px-2 py-1 font-mono text-[11px] text-fg">
                    {r.city}: {shown} {metric.unit}
                  </span>
                ) : null}
              </span>
            </li>
          );
        })}
      </ul>

      <p className="mt-6 text-[15px] leading-7 text-fg">{metric.read}</p>
      <p className="mt-2 text-[12px] leading-5 text-muted">
        Source:{" "}
        <a href={metric.source.href} target="_blank" rel="noopener noreferrer" className="underline decoration-line-strong underline-offset-4 hover:text-fg">
          {metric.source.label}
        </a>
        {m === 1 ? ". A proxy: the solar count includes some large homes, and businesses are counted by main location." : "."}
      </p>
    </div>
  );
}
