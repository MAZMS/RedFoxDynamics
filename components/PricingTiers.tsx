import Link from "next/link";
import { tiers } from "@/lib/content";
import { ButtonLink, Check, Tag, cx } from "./ui";

/** Full plan cards for /pricing. */
export function PricingTiers() {
  return (
    <div data-reveal="stagger" className="grid gap-4 lg:grid-cols-3">
      {tiers.map((t) => (
        <article
          key={t.name}
          className={cx(
            "relative flex flex-col rounded-xl border bg-surface p-6 sm:p-8",
            t.featured ? "border-accent/50" : "border-line",
          )}
        >
          <h2 className="text-[15px] font-medium text-fg">{t.name}</h2>
          <p className="mt-4 flex items-baseline gap-1.5">
            <span className="text-[36px] font-semibold tracking-[-0.02em] text-fg">{t.price}</span>
            {t.cadence ? <span className="text-sm text-muted">{t.cadence}</span> : null}
          </p>
          <p className="mt-1 text-[14px] leading-6 text-muted">{t.audience}</p>

          <ButtonLink href={t.cta.href} variant={t.featured ? "primary" : "secondary"} className="mt-6 w-full">
            {t.cta.label}
          </ButtonLink>

          <dl className="mt-8 space-y-2.5">
            {t.limits.map((l) => (
              <div key={l.label} className="flex items-center justify-between gap-4">
                <dt className="text-[14px] text-muted">{l.label}</dt>
                <dd className="font-mono text-[13px] text-fg">{l.value}</dd>
              </div>
            ))}
          </dl>

          <ul className="mt-6 space-y-2.5 border-t border-line pt-6">
            {t.features.map((f) => (
              <li key={f.label} className="flex items-start gap-3 text-[14px] leading-6">
                <Check className={cx("mt-[5px] shrink-0", f.tag ? "text-line-strong" : "text-muted")} />
                <span className={f.tag ? "text-muted" : "text-fg/90"}>
                  {f.label}
                  {f.tag ? (
                    <Tag className="ml-2 align-[1px]">
                      <span className="sr-only">ships in </span>
                      {f.tag}
                    </Tag>
                  ) : null}
                </span>
              </li>
            ))}
          </ul>
        </article>
      ))}
    </div>
  );
}

/** One-line-per-plan summary for the home page. */
export function PricingSummary() {
  return (
    // Each card sits in a plain wrapper: the wrapper carries the reveal, the card keeps its hover.
    <div data-reveal="stagger" className="grid gap-4 sm:grid-cols-3">
      {tiers.map((t) => (
        <div key={t.name}>
          <Link
            href="/pricing/"
            data-glow
            className={cx(
              "glow-card group block h-full rounded-xl border bg-surface p-6 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-line-strong sm:p-8",
              t.featured ? "border-accent/50" : "border-line",
            )}
          >
            <p className="text-[15px] font-medium text-fg">{t.name}</p>
            <p className="mt-4 flex items-baseline gap-1.5">
              <span className="text-[36px] font-semibold tracking-[-0.03em] text-fg sm:text-[44px]">{t.price}</span>
              {t.cadence ? <span className="text-sm text-muted">{t.cadence}</span> : null}
            </p>
            <p className="mt-2 font-mono text-[12px] text-muted">{t.headline}</p>
          </Link>
        </div>
      ))}
    </div>
  );
}
