import type { Metadata } from "next";
import Link from "next/link";
import { ManagedSending } from "@/components/ManagedSending";
import { PricingTiers } from "@/components/PricingTiers";
import { PageTransition } from "@/components/Reveal";
import { ButtonLink, Container, PageHeader, Section, SectionHeading } from "@/components/ui";
import { pricingNotes } from "@/lib/content";
import { site } from "@/lib/site";

// While site.pricingLive is false (lib/site.ts) this page shows no plans and no prices: it says
// that prices aren't set, and search engines are asked not to list it. Nothing links to it then,
// but the address keeps working for the Terms and for older links.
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
      description: "Redfox has no prices yet. It is in private alpha, and nothing is being sold. Join the waitlist to hear when it opens.",
      alternates: { canonical: "/pricing/" },
      openGraph: { url: "/pricing/" },
      robots: { index: false, follow: true },
    };

export default function PricingPage() {
  if (!site.pricingLive) {
    return (
      <PageTransition>
        <PageHeader
          eyebrow="Pricing"
          title="Prices aren't set yet."
          lede="Redfox is in private alpha, and nothing is being sold. We run our own company on it first. When there are real prices, they will be on this page."
        />
        <Container className="pb-24 sm:pb-32">
          <div className="intro flex flex-col gap-3 sm:flex-row">
            <ButtonLink href={site.waitlistUrl}>Join the waitlist</ButtonLink>
            <ButtonLink href="/roadmap/" variant="secondary">
              See where it stands
            </ButtonLink>
          </div>
        </Container>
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
