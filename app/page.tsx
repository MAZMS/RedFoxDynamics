import { Fragment, type CSSProperties } from "react";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { FounderCard } from "@/components/FounderCard";
import { StepsOverview } from "@/components/ModuleGrid";
import { PricingSummary } from "@/components/PricingTiers";
import { Radar } from "@/components/Radar";
import { RoadmapTimeline } from "@/components/RoadmapTimeline";
import { ScreenshotSlot } from "@/components/ScreenshotSlot";
import { StackMarquee } from "@/components/StackMarquee";
import { ButtonLink, Container, MoreLink, Section, SectionHeading } from "@/components/ui";
import { sendingRules } from "@/lib/content";
import { site } from "@/lib/site";

// Motion on this page is CSS only (globals.css): the hero plays once on load, sections fade in
// as they scroll into view, and everything is switched off under prefers-reduced-motion.

/** Entrance delay for an .intro element, in ms. */
const after = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;

export default function Home() {
  const words = site.tagline.split(" ");

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden" data-glow>
        <div aria-hidden="true" className="grid-bg grid-fade" />
        <div aria-hidden="true" className="grid-bg grid-lit" />
        <Container className="relative pb-20 pt-16 sm:pb-24 sm:pt-24">
          <div className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <div className="relative z-10">
              <p
                className="intro inline-flex items-center gap-2.5 rounded-full border border-line bg-bg/60 px-3 py-1 text-[13px] text-muted backdrop-blur-sm"
                style={after(0)}
              >
                <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
                </span>
                <span className="text-fg">MVP live</span>
                <span aria-hidden="true">·</span>
                Built on Gemini and Google Cloud
              </p>

              <h1 className="mt-8 max-w-3xl text-[40px] font-semibold leading-[1.05] tracking-[-0.035em] text-fg sm:text-[60px] lg:text-[58px]">
                {words.map((w, i) => (
                  <Fragment key={i}>
                    <span className="word" style={{ "--w": i } as CSSProperties}>
                      {w}
                    </span>
                    {i < words.length - 1 ? " " : null}
                  </Fragment>
                ))}
              </h1>
              <p className="intro mt-6 max-w-xl text-[18px] leading-8 text-muted" style={after(650)}>
                Redfox builds a list of companies in your market, reads each company&apos;s website, emails them from
                your own inboxes at a safe pace, and tells you which replies need a person.
              </p>

              <div className="intro mt-10 flex flex-col gap-3 sm:flex-row" style={after(800)}>
                <ButtonLink href={site.trialUrl} className="btn-sheen">
                  Try it free
                </ButtonLink>
                <ButtonLink href="/product/" variant="secondary">
                  See how it works
                </ButtonLink>
              </div>
              <p className="intro mt-4 font-mono text-[12px] text-muted" style={after(900)}>
                {site.trialDays} days free · No card · Sign in with Google
              </p>
            </div>

            {/* Behind the copy on phones, its own column on desktop. */}
            <div className="radar-in pointer-events-none absolute -right-40 -top-14 w-[460px] opacity-30 sm:-right-24 sm:w-[540px] lg:static lg:w-full lg:opacity-100">
              <Radar />
            </div>
          </div>

          {/* Shows only once site.screenshots.dashboard (lib/site.ts) points at a real screenshot. */}
          <ScreenshotSlot
            className="intro mt-16"
            path="app.redfoxdynamics.tech"
            src={site.screenshots.dashboard || undefined}
            alt="Redfox dashboard with researched accounts, fit scores and email status"
          />
        </Container>
      </section>

      <StackMarquee />

      <Section id="how-it-works">
        <div className="reveal">
          <SectionHeading
            label="How it works"
            title="Four steps, one pipeline."
            aside={<MoreLink href="/product/">Product details</MoreLink>}
          />
        </div>
        <StepsOverview />
      </Section>

      <Section id="sending-rules">
        <div className="reveal">
          <SectionHeading
            label="Sending rules"
            title="A person decides who gets an email."
            lede="Redfox does the research and the first draft. These limits are enforced in code on every plan, not left as settings to remember."
            aside={<MoreLink href="/sending-policy/">Sending policy</MoreLink>}
          />
        </div>
        <ul className="reveal grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {sendingRules.map((r) => (
            <li key={r.title} className="border-t border-line pt-6">
              <p className="text-[17px] font-medium text-fg">{r.title}</p>
              <p className="mt-2 text-[15px] leading-7 text-muted">{r.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="architecture">
        <div className="reveal">
          <SectionHeading
            label="Architecture"
            title="Runs on Google Cloud. Gemini does the reading."
            lede="Each stage runs on Cloud Run. Gemini on Vertex AI researches accounts and sorts replies. Data lives in Cloud SQL for PostgreSQL."
            aside={<MoreLink href="/product/#architecture">Full architecture</MoreLink>}
          />
        </div>
        <div className="reveal">
          <ArchitectureDiagram />
        </div>
      </Section>

      <Section id="roadmap">
        <div className="reveal">
          <SectionHeading
            label="Roadmap"
            title="Live now, and what's next."
            aside={<MoreLink href="/roadmap/">Full roadmap</MoreLink>}
          />
        </div>
        <div className="reveal">
          <RoadmapTimeline />
        </div>
      </Section>

      <Section id="pricing">
        <div className="reveal">
          <SectionHeading
            label="Pricing"
            title="Monthly plans, priced by volume."
            aside={<MoreLink href="/pricing/">Compare plans</MoreLink>}
          />
        </div>
        <div className="reveal">
          <PricingSummary />
        </div>
      </Section>

      <Section id="company">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div className="reveal">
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
          <div className="reveal">
            <FounderCard />
          </div>
        </div>
      </Section>

      {/* Closing call to action: the mark draws itself as it scrolls in. */}
      <section className="relative overflow-hidden border-t border-line">
        <div aria-hidden="true" className="grid-bg grid-center" />
        <Container className="relative flex flex-col items-center py-24 text-center sm:py-32">
          <div aria-hidden="true" className="relative flex h-24 w-24 items-center justify-center">
            <span className="echo-ring" />
            <span className="echo-ring" style={{ animationDelay: "1.2s" }} />
            <span className="echo-ring" style={{ animationDelay: "2.4s" }} />
            <svg viewBox="0 0 68 76" className="relative h-14 w-12 overflow-visible text-accent" fill="none">
              {/* Faint guide, then the mark traced over it. The trace starts at the inner vertex so
                  the seam where the stroke meets itself sits on the least visible corner. */}
              <path d="M4 4L34 26.5L64 4L34 70Z" stroke="currentColor" strokeOpacity={0.15} strokeWidth="5" strokeMiterlimit={10} />
              <path
                className="draw"
                pathLength={1}
                d="M34 26.5L64 4L34 70L4 4Z"
                stroke="currentColor"
                strokeWidth="5"
                strokeLinejoin="miter"
                strokeLinecap="square"
                strokeMiterlimit={10}
              />
            </svg>
          </div>
          <div className="reveal">
            <h2 className="mt-10 text-[32px] font-semibold leading-[1.1] tracking-[-0.03em] text-fg sm:text-[48px]">
              Try it on your market.
            </h2>
            <p className="mx-auto mt-4 max-w-lg text-[16px] leading-7 text-muted">
              Sign in with Google and get {site.trialDays} days free, no card. Review the researched accounts and
              drafts before anything is sent.
            </p>
            <div className="mt-10 flex w-full flex-col justify-center gap-3 sm:flex-row">
              <ButtonLink href={site.trialUrl} className="btn-sheen">
                Try it free
              </ButtonLink>
              <ButtonLink href={`mailto:${site.email}`} variant="secondary">
                Email the founder
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
