import type { Metadata } from "next";
import Link from "next/link";
import { ManagedSending } from "@/components/ManagedSending";
import { PricingTiers } from "@/components/PricingTiers";
import { PageTransition } from "@/components/Reveal";
import { ButtonLink, Container, PageHeader, Section, SectionHeading } from "@/components/ui";
import { pricingNotes, quotaPricing } from "@/lib/content";
import { site } from "@/lib/site";

// Redfox sells held solar quote appointments to Australian installers: the first held one free, then a
// set price per held appointment agreed on a call (lib/content.ts `quotaPricing`). No prices here (the
// founder's call, 16 Dec 2026).
// The old software plans below render only if site.pricingLive is ever switched back on.
export const metadata: Metadata = site.pricingLive
  ? {
      title: "Pricing",
      description:
        "Redfox pricing: Starter, Growth and Enterprise monthly software plans, priced by researched accounts, connected inboxes and seats.",
      alternates: { canonical: "/pricing/" },
      openGraph: { url: "/pricing/" },
    }
  : {
      title: "Pricing",
      description:
        "Your first held solar quote appointment is free. After that you pay a set price per held appointment, agreed before you start. No-shows and bad fits are replaced free.",
      alternates: { canonical: "/pricing/" },
      openGraph: { url: "/pricing/" },
    };

export default function PricingPage() {
  if (!site.pricingLive) {
    return (
      <PageTransition>
        <PageHeader eyebrow="Paying" title="Pay for meetings that happen." lede={quotaPricing.lede} />
        <Container className="pb-16 sm:pb-20">
          <ul data-reveal="stagger" className="grid gap-x-10 gap-y-8 sm:grid-cols-3">
            {quotaPricing.points.map((p) => (
              <li key={p.title} className="border-t border-line pt-6">
                <p className="text-[17px] font-medium text-fg">{p.title}</p>
                <p className="mt-2 text-[15px] leading-7 text-muted">{p.body}</p>
              </li>
            ))}
          </ul>
        </Container>
        <Section className="pb-24 sm:pb-32">
          <div data-reveal="up" className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-[26px] font-semibold tracking-[-0.02em] text-fg sm:text-[34px]">Start with one held appointment, free.</p>
              <p className="mt-1 text-[15px] text-muted">One installer per city. Write to one of our agents to claim yours.</p>
            </div>
            <ButtonLink href={site.rentUrl}>Claim Melbourne</ButtonLink>
          </div>
        </Section>
      </PageTransition>
    );
  }

  return (
    <PageTransition>
      <PageHeader
        eyebrow="Pricing"
        title="Monthly plans, priced by volume."
        lede={
          site.managedSending.live
            ? "You pay for researched accounts, connected inboxes and seats. There is no per-email charge. Send from your own inboxes, or add ready-to-send ones below."
            : "You pay for researched accounts, connected inboxes and seats. Email goes out from your own inboxes, so there is no per-email charge."
        }
      />
      <Container className="pb-20 sm:pb-28">
        <PricingTiers />
        <p data-reveal="up" className="mt-6 text-[13px] leading-6 text-muted">
          Redfox is in private alpha: new accounts are closed for now, so join the waitlist to hear when it opens. Prices in USD,
          billed monthly through PayPal, plus applicable taxes. Items marked with a version ship in that release (see
          the{" "}
          <Link href="/roadmap/" className="text-fg underline decoration-line-strong underline-offset-4">
            roadmap
          </Link>
          ).
        </p>

        {site.managedSending.live ? (
          <div data-reveal="up" className="mt-12 sm:mt-16">
            <ManagedSending />
          </div>
        ) : null}
      </Container>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
          <SectionHeading label="Questions" title="How usage works." />
          <dl data-reveal="stagger" className="border-b border-line">
            {pricingNotes.map((n) => (
              <div key={n.q} className="border-t border-line py-6">
                <dt className="text-[16px] font-medium text-fg">{n.q}</dt>
                <dd className="mt-2 text-[15px] leading-7 text-muted">{n.a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section className="pb-24 sm:pb-32">
        <div data-reveal="up" className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[26px] font-semibold tracking-[-0.02em] text-fg sm:text-[34px]">Need a different plan?</p>
            <p className="mt-1 text-[15px] text-muted">Email {site.email} with your volume.</p>
          </div>
          <ButtonLink href="/access/" variant="secondary">
            Contact us
          </ButtonLink>
        </div>
      </Section>
    </PageTransition>
  );
}
