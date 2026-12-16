import { AgentLoop } from "@/components/AgentLoop";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { FilmEmbed } from "@/components/FilmEmbed";
import { FounderCard } from "@/components/FounderCard";
import { MarketGlobe } from "@/components/MarketGlobe";
import { Radar } from "@/components/Radar";
import { PageTransition, ri, Words } from "@/components/Reveal";
import { StackMarquee } from "@/components/StackMarquee";
import { Status } from "@/components/Status";
import { TeamChart } from "@/components/TeamChart";
import { after, ButtonLink, Container, MoreLink, Section, SectionHeading } from "@/components/ui";
import { site } from "@/lib/site";

// What Redfox is (16 Dec 2026): AI sales agents that book meetings and check they were held, one city
// and one niche at a time. This page says that for anyone. Each live market has its own page for its
// buyers; today there is one, commercial solar in Melbourne (/MelbourneSolar/).
//
// How this page moves (app/globals.css, driven by components/Motion.tsx): the hero plays once on load,
// everything below reveals as it scrolls into view, and the loop, the globe and the team chart can be
// played with. With prefers-reduced-motion, or without scripts, the page is complete and static.

const way = [
  { name: "Pick", body: "One city and one niche where the need is plain and the buildings are still open. We compare the big cities first and choose with numbers." },
  { name: "Lock", body: "One client per city. Their territory is theirs: we never book the same businesses for a competitor." },
  { name: "Prove", body: "Held meetings, each with its proof. Only once a market runs well do we open the next one." },
];

const held = [
  { name: "Held", window: "The only thing billed", body: "The person who decides turned up to the client's meeting, and fits what the client sells." },
  { name: "Checked", window: "Before it's booked", body: "The right person, the right site, a real need and a real yes, checked by the agent and enforced by the software." },
  { name: "Not held", window: "Replaced free", body: "A no-show, or a meeting the client flags in time as a bad fit. A free replacement, never a bill." },
];

const rules = [
  { title: "It says who it is", body: "Every email and call says it's an AI assistant from Redfox, for whom, and why it's getting in touch." },
  { title: "A real way out", body: "Every message has a free way to opt out, honoured straight away." },
  { title: "Caps and windows", body: "Daily caps, sending windows and bounce limits per country, in code. A breach stops the inbox." },
  { title: "The law of the market", body: "In Australia: the Spam Act, the Do Not Call Register and the telemarketing calling hours." },
];

export default function Home() {
  const words = ["FIND", "REACH", "QUALIFY", "BOOK", "CHECK"];
  const driftA = [...words, ...words].join(" · ");
  const driftB = [...words.slice(2), ...words, ...words.slice(0, 2)].join(" · ");

  return (
    <PageTransition>
      {/* Hero */}
      <section className="relative overflow-hidden" data-glow>
        <div aria-hidden="true" className="grid-bg grid-fade" />
        <div aria-hidden="true" className="grid-bg grid-lit" />
        <Container className="relative pb-20 pt-14 sm:pb-28 sm:pt-20">
          <div className="relative">
            <div
              data-loop
              aria-hidden="true"
              className="radar-in pointer-events-none absolute -right-40 -top-12 w-[440px] opacity-30 sm:-right-24 sm:w-[560px] lg:-right-14 lg:-top-20 lg:w-[660px] lg:opacity-70"
            >
              <Radar />
            </div>

            <div className="relative z-10">
              <a
                href={site.market.href}
                className="intro group inline-flex items-center gap-2.5 rounded-full border border-line bg-bg/60 px-3 py-1 text-[13px] text-muted backdrop-blur-sm transition-colors hover:border-line-strong"
              >
                <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
                </span>
                <span className="text-fg">
                  Live: {site.market.city} · {site.market.niche}
                </span>
                <span aria-hidden="true">·</span>
                <span className="group-hover:text-fg">See the market</span>
              </a>

              <h1 className="load-words mt-8 max-w-[11em] text-[clamp(2.9rem,10vw,7rem)] font-semibold leading-[0.96] tracking-[-0.045em] text-fg">
                <Words text={site.tagline} />
              </h1>
              <p className="intro mt-7 max-w-xl text-[17px] leading-8 text-muted sm:text-[19px]" style={after(320)}>
                Redfox runs AI sales agents. Each one finds the businesses worth meeting, reaches the person who decides, books
                the meeting and checks it was held. We work one city and one niche at a time, and clients pay only for meetings
                that happen.
              </p>

              <div className="intro mt-10 flex flex-col gap-3 sm:flex-row" style={after(420)}>
                <ButtonLink href={site.market.href} className="btn-sheen">
                  Solar installer in Melbourne?
                </ButtonLink>
                <ButtonLink href="/#loop" variant="secondary">
                  How an agent works
                </ButtonLink>
              </div>
              <p className="intro mt-4 font-mono text-[12px] text-muted" style={after(500)}>
                One city · One niche · One client per city · Pay per held meeting
              </p>
            </div>
          </div>
        </Container>
      </section>

      <StackMarquee />

      <Section id="loop">
        <SectionHeading
          label="The agent"
          title="One agent. The whole job."
          lede="No hand-offs between departments. Each agent runs the whole loop in its own patch, and the rules it can't skip are written into the software."
        />
        <div data-reveal="up">
          <AgentLoop />
        </div>
      </Section>

      <Section id="markets">
        <SectionHeading
          label="Markets"
          title="One city. One niche. Then the next."
          lede="Spread thin, nobody gets good meetings. So we give one market everything, and open the next only once it works."
          aside={<MoreLink href={site.market.href}>The Melbourne market</MoreLink>}
        />
        <div data-reveal="up">
          <MarketGlobe />
        </div>
        <ol data-reveal="stagger" className="mt-12 grid gap-x-10 gap-y-8 sm:grid-cols-3">
          {way.map((w, i) => (
            <li key={w.name} className="border-t border-line pt-6">
              <p className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, "0")}</p>
              <p className="mt-3 text-[19px] font-medium text-fg">{w.name}</p>
              <p className="mt-2 text-[15px] leading-7 text-muted">{w.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="held">
        <SectionHeading
          label="What counts"
          title="Held, or it's free."
          lede="A booking isn't a meeting. Clients pay only when the person who decides turns up."
        />
        <ul data-reveal="stagger" className="grid gap-4 lg:grid-cols-3">
          {held.map((k, i) => (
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
          label="The team"
          title="Four agents, each with a patch."
          lede="Victor, Claire, Oliver and Jack each run a patch of Melbourne end to end. They're AI agents, and every email and call says so."
        />
        <div data-reveal="chain">
          <TeamChart />
        </div>
      </Section>

      <Section id="rules">
        <SectionHeading
          label="Rules"
          title="The law, in code."
          lede="Each market's rules are written into the software before an agent works there, not left to anyone's memory."
        />
        <ul data-reveal="stagger" className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {rules.map((r) => (
            <li key={r.title} className="border-t border-line pt-6">
              <p className="text-[17px] font-medium text-fg">{r.title}</p>
              <p className="mt-2 text-[15px] leading-7 text-muted">{r.body}</p>
            </li>
          ))}
        </ul>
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
                {site.name} is a software company founded in {site.founded}. We build the agents and the platform they run
                on, and we sell what they produce: meetings that happen. The first market is commercial solar in Melbourne.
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

      {/* Closing call to action: the mark draws itself, the loop's stages drift behind it. */}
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
              <Words text="One city. One niche. Real meetings." />
            </h2>
            <p className="rv mx-auto mt-5 max-w-lg text-[16px] leading-7 text-muted sm:text-[18px] sm:leading-8" style={ri(3)}>
              Live now: commercial solar installers in Melbourne. One installer gets the city, and the first held appointment
              is free.
            </p>
            <p className="rv mx-auto mt-3 max-w-lg text-[14px] leading-6 text-muted" style={ri(4)}>
              Investors, accelerators and cloud programs:{" "}
              <a href={`mailto:${site.email}?subject=Redfox%20Dynamics`} className="text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg">
                {site.email}
              </a>
            </p>
            <div className="rv mt-10 flex w-full flex-col justify-center gap-3 sm:flex-row" style={ri(5)}>
              <ButtonLink href={site.market.href} className="btn-sheen">
                The Melbourne market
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
