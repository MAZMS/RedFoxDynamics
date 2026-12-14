import type { Metadata } from "next";
import { Status } from "@/components/Status";
import { site } from "@/lib/site";
import { PageTransition } from "@/components/Reveal";
import { ButtonLink, Container, PageHeader, Section } from "@/components/ui";

// This address used to hold a roadmap with versions and quarters. It now holds the status: what
// runs today and what isn't decided (lib/content.ts `status`). The address stays, because the Terms
// and older links point at it.
export const metadata: Metadata = {
  title: "Status",
  description:
    "Where Redfox stands: what runs today in private alpha, and what is not decided yet. No release dates are promised.",
  alternates: { canonical: "/roadmap/" },
  openGraph: { url: "/roadmap/" },
};

export default function StatusPage() {
  return (
    <PageTransition>
      <PageHeader
        eyebrow="Status"
        title="Where Redfox stands."
        lede="Redfox is in private alpha. This page lists what runs today and what we have not decided. It gives no release dates, because we don't know them."
      />
      <Container className="pb-20 sm:pb-28">
        <Status headingLevel={2} />
      </Container>

      <Section className="pb-24 sm:pb-32">
        <div data-reveal="up" className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[26px] font-semibold tracking-[-0.02em] text-fg sm:text-[34px]">Hear first when it opens.</p>
          <ButtonLink href={site.trialUrl}>Join the waitlist</ButtonLink>
        </div>
      </Section>
    </PageTransition>
  );
}
