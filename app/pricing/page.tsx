import type { Metadata } from "next";
import Link from "next/link";
import { PricingTiers } from "@/components/PricingTiers";
import { ButtonLink, Eyebrow, PageHeader, Section } from "@/components/ui";
import { pricingNotes } from "@/lib/content";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Redfox pricing: Starter, Growth and Enterprise software plans, set by enriched accounts per month, connected inboxes and seats.",
  alternates: { canonical: "/pricing/" },
  openGraph: { url: "/pricing/" },
};

export default function PricingPage() {
  return (
    <>
      <PageHeader
        eyebrow="Pricing"
        title="Software plans, priced by volume."
        lede="Three monthly subscriptions. You pay for enriched accounts, connected inboxes and seats. Sending runs on your own mailboxes, so there is no per-email charge."
      />
      <Section className="pt-12 sm:pt-14">
        <PricingTiers />
        <p className="mt-5 font-mono text-[11px] leading-5 text-muted">
          Prices in USD, billed monthly, excluding applicable taxes. Items tagged with a version ship in that release;
          see the{" "}
          <Link href="/roadmap/" className="text-fg underline decoration-line-strong underline-offset-4">
            roadmap
          </Link>
          .
        </p>
      </Section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <Eyebrow>Usage</Eyebrow>
            <h2 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-fg">How usage is counted</h2>
          </div>
          <dl className="border-b border-line">
            {pricingNotes.map((n) => (
              <div key={n.q} className="border-t border-line py-6">
                <dt className="text-[15px] font-medium text-fg">{n.q}</dt>
                <dd className="mt-2 text-[15px] leading-7 text-muted">{n.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section className="pb-24">
        <div className="flex flex-col gap-6 rounded-lg border border-line bg-surface p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div>
            <p className="text-lg font-medium text-fg">Need a plan that isn&apos;t listed?</p>
            <p className="mt-1 text-[15px] text-muted">
              Write to <span className="font-mono text-fg">{site.email}</span> with your volume and we&apos;ll quote it.
            </p>
          </div>
          <ButtonLink href="/#early-access" className="shrink-0">
            Request sandbox access
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
