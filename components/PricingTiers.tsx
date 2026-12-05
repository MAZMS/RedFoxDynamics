import { tiers } from "@/lib/content";
import { ButtonLink, Check, Tag, cx } from "./ui";

export function PricingTiers() {
  return (
    <div className="grid gap-px overflow-hidden rounded-lg border border-line bg-line lg:grid-cols-3">
      {tiers.map((t) => (
        <article key={t.name} className="relative flex flex-col bg-bg p-6 sm:p-8">
          {t.featured ? <span aria-hidden="true" className="absolute inset-x-0 top-0 h-px bg-accent" /> : null}
          <div className="flex items-center justify-between">
            <h3 className="font-mono text-[12px] uppercase tracking-[0.14em] text-fg">{t.name}</h3>
          </div>
          <p className="mt-5 flex items-baseline gap-2">
            <span className="text-[34px] font-semibold tracking-[-0.02em] text-fg">{t.price}</span>
            <span className="text-sm text-muted">{t.cadence}</span>
          </p>
          <p className="mt-2 min-h-12 text-[14px] leading-6 text-muted">{t.audience}</p>

          <ButtonLink
            href={t.cta.href}
            variant={t.featured ? "primary" : "secondary"}
            className="mt-6 w-full"
          >
            {t.cta.label}
          </ButtonLink>

          <dl className="mt-8 border-b border-line">
            {t.limits.map((l) => (
              <div key={l.label} className="flex items-center justify-between gap-4 border-t border-line py-2.5">
                <dt className="text-[13px] text-muted">{l.label}</dt>
                <dd className="font-mono text-[13px] text-fg">{l.value}</dd>
              </div>
            ))}
          </dl>

          <ul className="mt-6 space-y-2.5">
            {t.features.map((f) => (
              <li key={f.label} className="flex items-start gap-3 text-[14px] leading-6">
                <Check className={cx("mt-[5px] shrink-0", f.tag ? "text-line-strong" : "text-muted")} />
                <span className={f.tag ? "text-muted" : "text-fg/90"}>
                  {f.label}
                  {f.tag ? (
                    <>
                      {" "}
                      <Tag className="ml-1 align-[1px]">
                        <span className="sr-only">ships in </span>
                        {f.tag}
                      </Tag>
                    </>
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
