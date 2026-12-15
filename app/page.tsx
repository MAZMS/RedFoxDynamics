import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { FilmEmbed } from "@/components/FilmEmbed";
import { FounderCard } from "@/components/FounderCard";
import { MarketGlobe } from "@/components/MarketGlobe";
import { StepsSummary } from "@/components/ModuleGrid";
import { Radar } from "@/components/Radar";
import { RentForm } from "@/components/RentForm";
import { PageTransition, ri, Words } from "@/components/Reveal";
import { StackMarquee } from "@/components/StackMarquee";
import { Status } from "@/components/Status";
import { TeamChart } from "@/components/TeamChart";
import { after, ButtonLink, Container, MoreLink, Section, SectionHeading } from "@/components/ui";
import { leadKinds, leadRules, quotaPricing, rentSteps, team } from "@/lib/content";
import { site } from "@/lib/site";

// What this page says (from 15 Dec 2026): Redfox rents out agents that find leads. One agent works
// for one customer, it hunts one market for businesses that need what that customer sells, every
// lead comes with its proof, and the price depends on the monthly lead quota. The agents never
// contact the leads. The order: the offer and the ask, how it works, what a lead is, the agents,
// the rules, pricing, then what it runs on.
//
// How this page moves (all of it in app/globals.css, driven by components/Motion.tsx): the hero
// plays once on load with plain CSS, and everything below reveals as it scrolls into view. With
// prefers-reduced-motion, or without scripts, the page is complete and static.

export default function Home() {
  // The four step names, large and outlined, drifting behind the closing call to action.
  const steps = rentSteps.map((m) => m.name.toUpperCase());
  const driftA = [...steps, ...steps].join(" · ");
  const driftB = [...steps.slice(2), ...steps, ...steps.slice(0, 2)].join(" · ");
  const openAgents = team.markets.filter((m) => m.open);
  const open = openAgents.length;
  const openLine =
    open === 0
      ? "Every agent is working for a customer right now. Ask anyway, and you'll hear when one is free."
      : open === team.markets.length
        ? "All four agents are open."
        : `${openAgents.map((m) => `${m.agent} (${m.market})`).join(", ")} ${open === 1 ? "is" : "are"} open. The others are working for a customer.`;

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
                <span className="text-fg">
                  {open} of {team.markets.length} agents open
                </span>
                <span aria-hidden="true">·</span>
                {/* The platform runs on Google Cloud. The agents think on the runner, so this
                    line does not name a model. */}
                Runs on Google Cloud
              </p>

              <h1 className="load-words mt-8 max-w-[11.5em] text-[clamp(2.75rem,9.4vw,6.5rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-fg">
                <Words text={site.tagline} />
              </h1>
              <p className="intro mt-7 max-w-xl text-[17px] leading-8 text-muted sm:text-[19px]" style={after(320)}>
                Each Redfox agent works for one customer. It hunts your market for businesses that need what you sell,
                checks every signal at its source, and hands you the leads with the proof. You pick the monthly quota;
                the price follows it.
              </p>

              <div className="intro mt-10 flex flex-col gap-3 sm:flex-row" style={after(420)}>
                <ButtonLink href={site.rentUrl} className="btn-sheen">
                  Rent an agent
                </ButtonLink>
                <ButtonLink href="/#how-it-works" variant="secondary">
                  See how it works
                </ButtonLink>
              </div>
              <p className="intro mt-4 font-mono text-[12px] text-muted" style={after(500)}>
                One customer per agent · Priced by quota
              </p>
            </div>
          </div>
        </Container>
      </section>

      <StackMarquee />

      <Section id="how-it-works">
        <SectionHeading
          label="How it works"
          title="From your brief to leads with proof."
          lede="Tell us who you sell to and how many leads a month you want. Your agent does the hunting and the checking, and you get the leads."
          aside={<MoreLink href="/product/">Each step in detail</MoreLink>}
        />
        <StepsSummary steps={rentSteps} />
      </Section>

      <Section id="leads">
        <SectionHeading
          label="Leads"
          title="Hot or warm. Nothing colder."
          lede="A lead is a business in your market with a real, current need you can meet, and public evidence your agent checked itself."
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
          title="Four agents. One customer each."
          lede="One agent per market, and each one works for a single customer at a time, so the leads it finds go to that customer."
        />
        {/* The four markets on a globe the visitor can turn (a drawing, and it says so). */}
        <div data-reveal="up" className="mb-10 sm:mb-14">
          <MarketGlobe />
        </div>
        {/* data-reveal="chain": the wrapper itself doesn't move; the chart draws itself from the top
            down (its own .rv boxes and .chain-* lines, in app/globals.css). */}
        <div data-reveal="chain">
          <TeamChart />
        </div>
      </Section>

      <Section id="rules">
        <SectionHeading
          label="Rules"
          title="Every lead has a source."
          lede="The rules each agent works under. They are part of its standing instructions, not settings someone has to remember."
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
        <SectionHeading label="Pricing" title="Priced by quota." lede={quotaPricing.lede} aside={<MoreLink href="/pricing/">How pricing works</MoreLink>} />
        <ul data-reveal="stagger" className="grid gap-x-10 gap-y-8 sm:grid-cols-3">
          {quotaPricing.points.map((p) => (
            <li key={p.title} className="border-t border-line pt-6">
              <p className="text-[17px] font-medium text-fg">{p.title}</p>
              <p className="mt-2 text-[15px] leading-7 text-muted">{p.body}</p>
            </li>
          ))}
        </ul>
        <div data-reveal="up" className="mt-10">
          <ButtonLink href={site.rentUrl}>Ask for a quote</ButtonLink>
        </div>
      </Section>

      {/* Asking to rent an agent: the form opens an email to the founder with the request filled in. */}
      <Section id="rent">
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
          <SectionHeading
            label="Rent an agent"
            title="Your agent, working for you alone."
            lede={`${openLine} Tell us your market, what you sell and how many leads a month you want, and you get a reply with a quote.`}
          />
          <div data-reveal="up">
            <RentForm id="home" />
          </div>
        </div>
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
                run on, and we rent each agent to one customer at a time, priced by a monthly lead quota.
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
              <Words text="Your own lead agent." />
            </h2>
            <p className="rv mx-auto mt-5 max-w-lg text-[16px] leading-7 text-muted sm:text-[18px] sm:leading-8" style={ri(3)}>
              Four agents, one customer each. Tell us who you sell to, and you get a quote for the quota you want.
            </p>
            <p className="rv mx-auto mt-3 max-w-lg text-[14px] leading-6 text-muted" style={ri(4)}>
              Investors, accelerators and cloud programs:{" "}
              <a href={`mailto:${site.email}?subject=Redfox%20Dynamics`} className="text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg">
                {site.email}
              </a>
            </p>
            <div className="rv mt-10 flex w-full flex-col justify-center gap-3 sm:flex-row" style={ri(5)}>
              <ButtonLink href={site.rentUrl} className="btn-sheen">
                Rent an agent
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
