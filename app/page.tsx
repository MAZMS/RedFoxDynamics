import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { FilmEmbed } from "@/components/FilmEmbed";
import { FounderCard } from "@/components/FounderCard";
import { StepsSummary } from "@/components/ModuleGrid";
import { Radar } from "@/components/Radar";
import { PageTransition, ri, Words } from "@/components/Reveal";
import { RevealEmail } from "@/components/RevealEmail";
import { StackMarquee } from "@/components/StackMarquee";
import { Status } from "@/components/Status";
import { TeamChart } from "@/components/TeamChart";
import { after, ButtonLink, Container, MoreLink, Section, SectionHeading } from "@/components/ui";
import { leadKinds, leadRules, quotaPricing, rentSteps, team } from "@/lib/content";
import { site } from "@/lib/site";

// What this page says (from 16 Dec 2026, the founder's call): Redfox books commercial solar quote
// meetings for Australian installers (30 to 100 kW rooftops), one installer per city, and checks
// each one was held. The first held appointment is free; after that the installer pays per held
// appointment (no prices on the site). The order: the offer, how it works, what counts, the agents,
// the Australian rules, paying, how to claim a city, then what it runs on.
//
// How this page moves (all of it in app/globals.css, driven by components/Motion.tsx): the hero
// plays once on load with plain CSS, and everything below reveals as it scrolls into view. With
// prefers-reduced-motion, or without scripts, the page is complete and static.

export default function Home() {
  // The four step names, large and outlined, drifting behind the closing call to action.
  const steps = rentSteps.map((m) => m.name.toUpperCase());
  const driftA = [...steps, ...steps].join(" · ");
  const driftB = [...steps.slice(2), ...steps, ...steps.slice(0, 2)].join(" · ");

  return (
    <PageTransition>
      {/* Hero */}
      <section className="relative overflow-hidden" data-glow>
        <div aria-hidden="true" className="grid-bg grid-fade" />
        <div aria-hidden="true" className="grid-bg grid-lit" />
        <Container className="relative pb-20 pt-14 sm:pb-28 sm:pt-20">
          <div className="relative">
            {/* The radar sits behind the headline: faint on phones, stronger on wide screens. */}
            <div
              data-loop
              aria-hidden="true"
              className="radar-in pointer-events-none absolute -right-40 -top-12 w-[440px] opacity-30 sm:-right-24 sm:w-[560px] lg:-right-14 lg:-top-20 lg:w-[660px] lg:opacity-70"
            >
              <Radar />
            </div>

            <div className="relative z-10">
              <p className="intro inline-flex items-center gap-2.5 rounded-full border border-line bg-bg/60 px-3 py-1 text-[13px] text-muted backdrop-blur-sm">
                <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
                </span>
                <span className="text-fg">{site.firstCity ? `Now taking one installer in ${site.firstCity}` : "One installer per city"}</span>
                <span aria-hidden="true">·</span>
                {/* The platform runs on Google Cloud. The agents think on the runner, so this
                    line does not name a model. */}
                Runs on Google Cloud
              </p>

              <h1 className="load-words mt-8 max-w-[11.5em] text-[clamp(2.75rem,9.4vw,6.5rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-fg">
                <Words text={site.tagline} />
              </h1>
              <p className="intro mt-7 max-w-xl text-[17px] leading-8 text-muted sm:text-[19px]" style={after(320)}>
                We find unpanelled warehouses and factories in your postcodes, book quote meetings with the people who
                decide, and check every one was held. Your first held appointment is free. After that you pay only for
                meetings that happen.
              </p>

              <div className="intro mt-10 flex flex-col gap-3 sm:flex-row" style={after(420)}>
                <ButtonLink href={site.rentUrl} className="btn-sheen">
                  Claim Melbourne
                </ButtonLink>
                <ButtonLink href="/#how-it-works" variant="secondary">
                  See how it works
                </ButtonLink>
              </div>
              <p className="intro mt-4 font-mono text-[12px] text-muted" style={after(500)}>
                For Australian commercial solar installers · 30 to 100 kW · First held appointment free
              </p>
            </div>
          </div>
        </Container>
      </section>

      <StackMarquee />

      <Section id="how-it-works">
        <SectionHeading
          label="How it works"
          title="From your postcodes to held meetings."
          lede="You claim your city. Our agents find the roofs, reach the people who decide, book the meeting in your calendar and check it happened. You only pay for the ones that did."
          aside={<MoreLink href="/product/">Each step in detail</MoreLink>}
        />
        <StepsSummary steps={rentSteps} />
      </Section>

      <Section id="leads">
        <SectionHeading
          label="What counts"
          title="Held, or it's free."
          lede="A booking isn't a meeting. You pay only when a qualified decision-maker turns up to your quote call or site visit."
        />
        <ul data-reveal="stagger" className="grid gap-4 lg:grid-cols-3">
          {leadKinds.map((k, i) => (
            <li key={k.name} className="rounded-xl border border-line bg-surface p-6 sm:p-7">
              <p className="flex items-center gap-2.5">
                <span aria-hidden="true" className={`h-2 w-2 rounded-full ${i === 0 ? "bg-accent" : i === 1 ? "bg-fg/60" : "bg-line-strong"}`} />
                <span className="text-[22px] font-semibold tracking-[-0.02em] text-fg">{k.name}</span>
              </p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">{k.window}</p>
              <p className="mt-5 text-[15px] leading-7 text-muted">{k.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="agents">
        <SectionHeading
          label="The agents"
          title="Four agents. One city at a time."
          lede="Each runs a patch of Melbourne from start to finish: finds the roofs, reaches the people who decide, books the meeting and checks it was held. One city until it runs well, then the next."
        />
        {/* data-reveal="chain": the wrapper itself doesn't move; the chart draws itself from the top
            down (its own .rv boxes and .chain-* lines, in app/globals.css). */}
        <div data-reveal="chain">
          <TeamChart />
        </div>
      </Section>

      <Section id="rules">
        <SectionHeading
          label="Rules"
          title="Australian rules, built in."
          lede="The Spam Act, the Do Not Call Register and the telemarketing calling hours are written into the software, not left to anyone's memory."
        />
        <ul data-reveal="stagger" className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {leadRules.map((r) => (
            <li key={r.title} className="border-t border-line pt-6">
              <p className="text-[17px] font-medium text-fg">{r.title}</p>
              <p className="mt-2 text-[15px] leading-7 text-muted">{r.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="pricing">
        <SectionHeading label="Paying" title="Pay for meetings that happen." lede={quotaPricing.lede} aside={<MoreLink href="/pricing/">How paying works</MoreLink>} />
        <ul data-reveal="stagger" className="grid gap-x-10 gap-y-8 sm:grid-cols-3">
          {quotaPricing.points.map((p) => (
            <li key={p.title} className="border-t border-line pt-6">
              <p className="text-[17px] font-medium text-fg">{p.title}</p>
              <p className="mt-2 text-[15px] leading-7 text-muted">{p.body}</p>
            </li>
          ))}
        </ul>
        <div data-reveal="up" className="mt-10">
          <ButtonLink href={site.rentUrl}>Claim Melbourne</ButtonLink>
        </div>
      </Section>

      {/* Start here: installers write to Jack. Each address sits behind "Show email" (encoded in the
          page, decoded on click), so scrapers don't collect it. */}
      <Section id="rent">
        <SectionHeading
          label="Start"
          title={site.firstCity ? `Claim ${site.firstCity}.` : "Claim your city."}
          lede="Installers, write to any of our agents: your company, your city and the postcodes you serve. If your city is free, your first held appointment is on us."
        />
        <ul data-reveal="stagger" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {team.markets.map((m) => (
            <li key={m.market} className="rounded-xl border border-line bg-surface p-5">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{m.market}</p>
              <div className="mt-4 flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.face} alt={`${m.agent}, the Redfox agent for ${m.market}: a drawn portrait`} width={56} height={56} loading="lazy" className="h-14 w-14 rounded-full border border-line-strong object-cover" />
                <div>
                  <p className="text-[17px] font-medium text-fg">{m.agent}</p>
                  <p className="text-[12px] leading-5 text-muted">{m.role}</p>
                </div>
              </div>
              <div className="mt-4">
                <RevealEmail enc={m.mail} label={`Show ${m.agent}'s email`} />
              </div>
            </li>
          ))}
        </ul>
        <p data-reveal="up" className="mt-8 max-w-3xl text-[13px] leading-6 text-muted">
          Redfox agents are AI agents, not people, and every call and email says so. They follow the Spam Act and the Do Not Call Register rules.
          Rather talk to a person first? Use the <a href="/access/" className="text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg">contact form</a>.
        </p>
      </Section>

      {/* The film shows only while site.film.live (lib/site.ts) is on. */}
      {site.film.youtubeId && site.film.live ? (
        <Section id="film">
          <SectionHeading
            label="Film"
            title={`${site.film.title}.`}
            lede="Every market is a battlefield, and most of us fight it blind. A 72-second animated film about Redfox."
          />
          <div data-reveal="up">
            <FilmEmbed />
          </div>
        </Section>
      ) : null}

      <Section id="architecture">
        <SectionHeading
          label="Architecture"
          title="Runs on Google Cloud."
          lede="The platform runs on Cloud Run, with every brief, task and lead in Cloud SQL for PostgreSQL. Gemini on Vertex AI searches for companies and decides how heavy each task is. The agents' own thinking runs on Redfox's runner."
          aside={<MoreLink href="/product/#architecture">Full architecture</MoreLink>}
        />
        <div data-reveal="up">
          <ArchitectureDiagram />
        </div>
      </Section>

      {/* No dated roadmap: what runs today, and what is honestly not decided. */}
      <Section id="status">
        <SectionHeading label="Status" title="What runs today, and what isn't decided." />
        <Status />
      </Section>

      <Section id="company">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <SectionHeading label="Company" title="Who builds Redfox." />
            <div data-reveal="up" className="-mt-4 max-w-xl space-y-4 text-[16px] leading-7 text-muted">
              <p>
                {site.name} is a software company founded in {site.founded}. We build the agents and the platform they
                run on. Australian commercial solar installers get quote meetings with warehouse and factory owners, and
                pay only for the ones that are held.
              </p>
              <div className="pt-2">
                <MoreLink href="/about/">About the company</MoreLink>
              </div>
            </div>
          </div>
          <div data-reveal="up">
            <FounderCard />
          </div>
        </div>
      </Section>

      {/* Closing call to action: the mark draws itself, the step names drift behind it. */}
      <section className="relative overflow-hidden border-t border-line">
        <div aria-hidden="true" className="grid-bg grid-center" />
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-1/2 -translate-y-1/2">
          <p className="outline-type drift drift-l">{driftA}</p>
          <p className="outline-type drift drift-r mt-3">{driftB}</p>
        </div>
        <Container className="relative flex flex-col items-center py-28 text-center sm:py-40">
          <div data-loop aria-hidden="true" className="relative flex h-24 w-24 items-center justify-center">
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
          <div data-reveal="words">
            <h2 className="mt-10 text-[clamp(2.5rem,8vw,5rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-fg">
              <Words text="Your city. Your meetings." />
            </h2>
            <p className="rv mx-auto mt-5 max-w-lg text-[16px] leading-7 text-muted sm:text-[18px] sm:leading-8" style={ri(3)}>
              One installer per city. Your first held appointment is free, and every one comes with its proof.
            </p>
            <p className="rv mx-auto mt-3 max-w-lg text-[14px] leading-6 text-muted" style={ri(4)}>
              Investors, accelerators and cloud programs:{" "}
              <a href={`mailto:${site.email}?subject=Redfox%20Dynamics`} className="text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg">
                {site.email}
              </a>
            </p>
            <div className="rv mt-10 flex w-full flex-col justify-center gap-3 sm:flex-row" style={ri(5)}>
              <ButtonLink href={site.rentUrl} className="btn-sheen">
                Claim Melbourne
              </ButtonLink>
              <ButtonLink href={`mailto:${site.email}`} variant="secondary">
                Email the founder
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </PageTransition>
  );
}
