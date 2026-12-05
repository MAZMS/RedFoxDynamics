import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { EarlyAccessForm } from "@/components/EarlyAccessForm";
import { FounderCard } from "@/components/FounderCard";
import { ModuleGrid } from "@/components/ModuleGrid";
import { PricingTiers } from "@/components/PricingTiers";
import { RoadmapTimeline } from "@/components/RoadmapTimeline";
import { ScreenshotSlot } from "@/components/ScreenshotSlot";
import { ButtonLink, Container, Eyebrow, MoreLink, Section, SectionHeading } from "@/components/ui";
import { architecture } from "@/lib/content";
import { site } from "@/lib/site";

export default function Home() {
  return (
    <>
      {/* ───────────── Hero ───────────── */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 [background-image:linear-gradient(var(--color-line)_1px,transparent_1px),linear-gradient(90deg,var(--color-line)_1px,transparent_1px)] [background-size:64px_64px] opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]"
        />
        <Container className="relative pb-16 pt-16 sm:pb-20 sm:pt-24">
          <p className="inline-flex items-center gap-2.5 rounded-full border border-line-strong bg-bg px-3 py-1 font-mono text-[11px] tracking-[0.12em] text-muted">
            <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
              <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
            </span>
            AI-NATIVE GTM INFRASTRUCTURE <span className="text-line-strong">•</span>{" "}
            <span className="text-fg">MVP LIVE</span>
          </p>

          <h1 className="mt-7 max-w-3xl text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] text-fg sm:text-[56px] lg:text-[64px]">
            {site.tagline}
          </h1>
          <p className="mt-6 max-w-2xl text-[17px] leading-8 text-muted">
            Redfox finds the companies in your market, researches each one from its own website, runs cold
            email across several inboxes inside safe sending limits, and routes the replies worth answering to a
            person. One pipeline, one record per account.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/#early-access">Request Sandbox Access</ButtonLink>
            <ButtonLink href="/#architecture" variant="secondary">
              View Architecture
            </ButtonLink>
          </div>

          <p className="mt-8 font-mono text-[11px] text-muted">
            Cloud Run <span className="text-line-strong">/</span> Cloud SQL for PostgreSQL{" "}
            <span className="text-line-strong">/</span> Gemini on Vertex AI
          </p>

          {/* TODO: set site.screenshots.dashboard (lib/site.ts) to a real, unedited capture of the MVP dashboard. */}
          <ScreenshotSlot
            className="mt-14 sm:mt-16"
            label="MVP_DASHBOARD_CAPTURE"
            path="app.redfoxdynamics.tech/accounts"
            src={site.screenshots.dashboard || undefined}
            alt="Redfox dashboard showing enriched accounts, fit scores and sequence status"
          />
        </Container>
      </section>

      {/* ───────────── Product ───────────── */}
      <Section id="product">
        <SectionHeading
          index="01"
          label="Product"
          title="Four modules. One pipeline per account."
          lede="Each module hands a complete record to the next one. Nothing is exported to a spreadsheet and re-imported somewhere else."
        />
        <ModuleGrid />

        <div className="mt-16 grid items-start gap-10 lg:grid-cols-[1fr_1.35fr]">
          <div className="lg:pt-6">
            <Eyebrow>Account record</Eyebrow>
            <h3 className="mt-4 text-xl font-medium tracking-[-0.01em] text-fg">
              What a rep sees before the first email goes out
            </h3>
            <p className="mt-3 text-[15px] leading-7 text-muted">
              Fit score with the reasons behind it, the signals found on the company&apos;s site, verified contacts,
              the Gemini-written brief with its sources, and every send and reply in order.
            </p>
          </div>
          {/* TODO: set site.screenshots.account to a real capture of a single account record. */}
          <ScreenshotSlot
            label="ACCOUNT_RECORD_CAPTURE"
            path="app.redfoxdynamics.tech/accounts/:id"
            src={site.screenshots.account || undefined}
            alt="A single Redfox account record with score breakdown, detected signals, contacts and brief"
          />
        </div>
      </Section>

      {/* ───────────── Architecture ───────────── */}
      <Section id="architecture">
        <SectionHeading
          index="02"
          label="Architecture"
          title="Runs on Google Cloud, with Gemini doing the reading and writing."
          lede="Four stages, each a separate Cloud Run workload, sharing one Postgres database. Gemini on Vertex AI handles extraction, briefs, first lines and reply classification."
        />
        <ArchitectureDiagram />

        <div className="mt-12 grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <Eyebrow>Stack</Eyebrow>
            <dl className="mt-4 border-b border-line">
              {architecture.stack.map((row) => (
                <div
                  key={row.layer}
                  className="grid grid-cols-[8rem_minmax(0,1fr)] gap-4 border-t border-line py-3 sm:grid-cols-[9.5rem_minmax(0,1fr)]"
                >
                  <dt className="font-mono text-[12px] text-muted">{row.layer}</dt>
                  <dd className="text-[14px] text-fg">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <Eyebrow>Design rules</Eyebrow>
            <ul className="mt-4 grid gap-px overflow-hidden rounded-lg border border-line bg-line">
              {architecture.rules.map((r) => (
                <li key={r.title} className="bg-bg p-5">
                  <p className="text-[15px] font-medium text-fg">{r.title}</p>
                  <p className="mt-1.5 text-[14px] leading-6 text-muted">{r.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* ───────────── Roadmap ───────────── */}
      <Section id="roadmap">
        <SectionHeading
          index="03"
          label="Roadmap"
          title="What is live, what is next."
          lede="The MVP covers the outbound loop end to end. The next two releases add voice qualification, CRM sync and enterprise workspaces."
          aside={<MoreLink href="/roadmap/">Full roadmap</MoreLink>}
        />
        <RoadmapTimeline />
      </Section>

      {/* ───────────── Pricing ───────────── */}
      <Section id="pricing">
        <SectionHeading
          index="04"
          label="Pricing"
          title="Software subscription, priced by volume."
          lede="Plans are set by enriched accounts per month, connected inboxes and seats. No setup fees and no per-email charges."
          aside={<MoreLink href="/pricing/">How usage is counted</MoreLink>}
        />
        <PricingTiers />
      </Section>

      {/* ───────────── Company ───────────── */}
      <Section id="about">
        <SectionHeading index="05" label="Company" title="Who builds Redfox." />
        <div className="grid gap-10 lg:grid-cols-[1.2fr_1fr]">
          <div className="max-w-xl space-y-4 text-[15px] leading-7 text-muted">
            <p>
              {site.name} builds AI-native revenue software. The company was founded in {site.founded} to replace the
              five-tool outbound stack (list provider, enrichment tool, sequencer, warm-up service and a shared inbox
              someone checks by hand) with one system that keeps a single record per account.
            </p>
            <p>
              The product is built and operated in-house on Google Cloud. Customers get software they run themselves,
              not a service done for them.
            </p>
            <div className="pt-2">
              <MoreLink href="/about/">About the company</MoreLink>
            </div>
          </div>
          <FounderCard />
        </div>
      </Section>

      {/* ───────────── Early access ───────────── */}
      <Section id="early-access" className="pb-24 sm:pb-28">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.35fr]">
          <div>
            <Eyebrow>06 / Access</Eyebrow>
            <h2 className="mt-4 text-[28px] font-semibold leading-[1.15] tracking-[-0.02em] text-fg sm:text-[34px]">
              Request sandbox access.
            </h2>
            <p className="mt-4 text-[15px] leading-7 text-muted">
              Tell us the market you sell into. You get a sandbox workspace set up for that market.
            </p>
            <ol className="mt-8 space-y-4">
              {[
                "Send the form. It goes straight to the founder's inbox.",
                "We set up a workspace with your vertical, geography and scoring rubric.",
                "You review enriched accounts and drafts before a single email is sent.",
              ].map((step, i) => (
                <li key={step} className="flex gap-4 text-[14px] leading-6 text-muted">
                  <span className="font-mono text-[12px] leading-6 text-fg">0{i + 1}</span>
                  <span>{step}</span>
                </li>
              ))}
            </ol>
          </div>
          <EarlyAccessForm />
        </div>
      </Section>
    </>
  );
}
