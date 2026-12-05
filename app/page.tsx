import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { FounderCard } from "@/components/FounderCard";
import { StepsOverview } from "@/components/ModuleGrid";
import { PricingSummary } from "@/components/PricingTiers";
import { RoadmapTimeline } from "@/components/RoadmapTimeline";
import { ScreenshotSlot } from "@/components/ScreenshotSlot";
import { ButtonLink, Container, MoreLink, Section, SectionHeading } from "@/components/ui";
import { site } from "@/lib/site";

export default function Home() {
  return (
    <>
      {/* Hero */}
      <section>
        <Container className="pb-20 pt-20 sm:pb-24 sm:pt-28">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-line px-3 py-1 text-[13px] text-muted">
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            <span className="text-fg">MVP live</span>
            <span aria-hidden="true">·</span>
            Built on Gemini and Google Cloud
          </p>

          <h1 className="mt-8 max-w-3xl text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] text-fg sm:text-[60px]">
            {site.tagline}
          </h1>
          <p className="mt-6 max-w-2xl text-[18px] leading-8 text-muted">
            Redfox builds a list of companies in your market, reads each company&apos;s website, emails them from your
            own inboxes at a safe pace, and tells you which replies need a person.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/access/">Request access</ButtonLink>
            <ButtonLink href="/product/" variant="secondary">
              See how it works
            </ButtonLink>
          </div>

          {/* Shows only once site.screenshots.dashboard (lib/site.ts) points at a real screenshot. */}
          <ScreenshotSlot
            className="mt-16"
            path="app.redfoxdynamics.tech"
            src={site.screenshots.dashboard || undefined}
            alt="Redfox dashboard with researched accounts, fit scores and email status"
          />
        </Container>
      </section>

      <Section id="how-it-works">
        <SectionHeading
          label="How it works"
          title="Four steps, one pipeline."
          aside={<MoreLink href="/product/">Product details</MoreLink>}
        />
        <StepsOverview />
      </Section>

      <Section id="architecture">
        <SectionHeading
          label="Architecture"
          title="Runs on Google Cloud. Gemini does the reading."
          lede="Each stage runs on Cloud Run. Gemini on Vertex AI researches accounts and sorts replies. All data lives in Cloud SQL for PostgreSQL."
          aside={<MoreLink href="/product/#architecture">Full architecture</MoreLink>}
        />
        <ArchitectureDiagram />
      </Section>

      <Section id="roadmap">
        <SectionHeading
          label="Roadmap"
          title="Live now, and what's next."
          aside={<MoreLink href="/roadmap/">Full roadmap</MoreLink>}
        />
        <RoadmapTimeline />
      </Section>

      <Section id="pricing">
        <SectionHeading
          label="Pricing"
          title="Monthly plans, priced by volume."
          aside={<MoreLink href="/pricing/">Compare plans</MoreLink>}
        />
        <PricingSummary />
      </Section>

      <Section id="company">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <SectionHeading label="Company" title="Who builds Redfox." />
            <div className="-mt-4 max-w-xl space-y-4 text-[16px] leading-7 text-muted">
              <p>
                {site.name} is a software company founded in {site.founded}. We build Redfox and sell it as a monthly
                subscription. Customers run it themselves, on their own inboxes.
              </p>
              <div className="pt-2">
                <MoreLink href="/about/">About the company</MoreLink>
              </div>
            </div>
          </div>
          <FounderCard />
        </div>
      </Section>

      <Section className="pb-24 sm:pb-32">
        <div className="flex flex-col items-start gap-8 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-xl">
            <h2 className="text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-fg sm:text-[36px]">
              Try it on your market.
            </h2>
            <p className="mt-4 text-[16px] leading-7 text-muted">
              Request access and you get a sandbox workspace. Review the researched accounts and drafts before anything
              is sent.
            </p>
          </div>
          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <ButtonLink href="/access/">Request access</ButtonLink>
            <ButtonLink href={`mailto:${site.email}`} variant="secondary">
              Email the founder
            </ButtonLink>
          </div>
        </div>
      </Section>
    </>
  );
}
