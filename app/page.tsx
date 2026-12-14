import Link from "next/link";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { Figures } from "@/components/Figures";
import { FilmEmbed } from "@/components/FilmEmbed";
import { FounderCard } from "@/components/FounderCard";
import { WaitlistForm } from "@/components/WaitlistForm";
import { LiveDemo } from "@/components/LiveDemo";
import { StepsSummary } from "@/components/ModuleGrid";
import { PricingSummary } from "@/components/PricingTiers";
import { ProductStory } from "@/components/ProductStory";
import { Radar } from "@/components/Radar";
import { PageTransition, ri, Words } from "@/components/Reveal";
import { ScreenshotSlot } from "@/components/ScreenshotSlot";
import { StackMarquee } from "@/components/StackMarquee";
import { Status } from "@/components/Status";
import { TeamChart } from "@/components/TeamChart";
import { after, ButtonLink, Container, MoreLink, Section, SectionHeading } from "@/components/ui";
import { controls, controlsNote, hqSteps, modules, sendingRules } from "@/lib/content";
import { site } from "@/lib/site";

// What this page says: Redfox is a company of agents you run through one assistant, and sales is
// the first team it runs. The order is the product (how HQ works), then the proof (our own team
// and the sales work it does), then the controls, then what it runs on.
//
// How this page moves (all of it in app/globals.css, driven by components/Motion.tsx):
// the hero plays once on load with plain CSS; everything below reveals as it scrolls into view;
// the product story pins a stage of real screenshots while its four steps pass. With
// prefers-reduced-motion, or without scripts, the page is complete and static.

/** What happens when someone emails Sam. Matches redfox-app lib/demo.ts; change both together. */
const demoSteps = [
  {
    title: "You write.",
    body: "Anything, even “hi”. From a work address Sam knows your company; from Gmail or similar she asks for your website.",
  },
  {
    title: "Sam answers in seconds.",
    body: "She introduces herself as Sam from Redfox, answers your question, and starts reading your company's website.",
  },
  {
    title: "About a minute later, the write-up.",
    body: "What your company sells, companies that would buy it, and the first email Sam would send the best one. She contacts none of them.",
  },
  {
    title: "Reply to keep going.",
    body: "Ask anything, name a different market for one more search, or say “stop”.",
  },
];

export default function Home() {
  // The four step names, large and outlined, drifting behind the closing call to action.
  const steps = hqSteps.map((m) => m.name.toUpperCase());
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
                <span className="text-fg">Private alpha</span>
                <span aria-hidden="true">·</span>
                {/* The platform runs on Google Cloud. The agents think on the runner, so this
                    line does not name a model. */}
                Runs on Google Cloud
              </p>

              <h1 className="load-words mt-8 max-w-[11.5em] text-[clamp(2.75rem,9.4vw,6.5rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-fg">
                <Words text={site.tagline} />
              </h1>
              <p className="intro mt-7 max-w-xl text-[17px] leading-8 text-muted sm:text-[19px]" style={after(320)}>
                You talk to one assistant. She hires the team, hands out the work and brings you one short report. The
                first team Redfox runs is sales: it finds companies, researches them and writes the first email.
              </p>

              <div className="intro mt-10 flex flex-col gap-3 sm:flex-row" style={after(420)}>
                <ButtonLink href={site.waitlistUrl} className="btn-sheen">
                  Join the waitlist
                </ButtonLink>
                <ButtonLink href="/#how-it-works" variant="secondary">
                  See how it works
                </ButtonLink>
              </div>
              <p className="intro mt-4 font-mono text-[12px] text-muted" style={after(500)}>
                Private alpha · Invite only for now
              </p>
            </div>
          </div>

          {/* The real office floor inside HQ, leaning back and straightening as you scroll into it.
              Shows only once site.screenshots.floor (lib/site.ts) points at a real screenshot. */}
          {/* priority: on phones it is the largest thing in the first screen, so it must not load late. */}
          <ScreenshotSlot
            tilt
            priority
            className="mt-16 sm:mt-24"
            path="app.redfoxdynamics.tech"
            shot={site.screenshots.floor}
            alt="Inside Redfox HQ: the team's rooms, with each agent at a desk under a name and a job title"
          />
        </Container>
      </section>

      <StackMarquee />

      {/* Private alpha: the waitlist sits right under the hero, where "Try it free" used to lead. */}
      <Section id="waitlist">
        <SectionHeading
          label="Waitlist"
          title="Something big is coming."
          lede="Redfox runs today, inside our own company: one assistant, a team of agents, and a sales team that finds companies, researches them and drafts the first email. It is in private alpha while we get it ready for other companies. Leave your email and you'll hear first when it opens. One email when it does, nothing else."
        />
        <div data-reveal="up">
          <WaitlistForm source="home" />
        </div>
      </Section>

      {/* The film sits in its own band just above the live demo, so "Email our agent" (#demo)
          still lands on Sam. Shows only while site.film.youtubeId (lib/site.ts) is set. */}
      {site.film.youtubeId && site.film.live ? (
        <Section id="film">
          <SectionHeading
            label="Film"
            title={`${site.film.title}.`}
            lede="Every market is a battlefield, and most of us fight it blind. A 72-second animated film about the four things Redfox does."
          />
          <div data-reveal="up">
            <FilmEmbed />
          </div>
        </Section>
      ) : null}

      {/* Sam, the live demo, is paused during the private alpha (site.demoLive). */}
      {site.demoLive ? (
      <Section id="demo">
        <SectionHeading
          label="Live demo"
          title="Email Sam. Get an answer in seconds."
          lede="Sam is an agent running on Redfox. Write anything. Sam answers, reads your company's website, finds companies that would buy from you, and sends the first email she would write to the best of them."
        />
        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-14">
          <div data-reveal="up">
            <LiveDemo />
          </div>
          {/* What happens next, as a timeline whose rail draws as you scroll. */}
          <div className="relative">
            <span aria-hidden="true" className="vline absolute bottom-3 left-[13px] top-3 w-px bg-line-strong" />
            <ol data-reveal="stagger" className="space-y-8">
              {demoSteps.map((s, i) => (
                <li key={s.title} className="relative flex gap-5">
                  <span className="relative z-10 flex h-[27px] w-[27px] shrink-0 items-center justify-center rounded-full border border-line-strong bg-bg font-mono text-[10px] text-muted">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <div className="pt-0.5">
                    <p className="text-[17px] font-medium text-fg">{s.title}</p>
                    <p className="mt-1.5 text-[15px] leading-7 text-muted">{s.body}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <p data-reveal="up" className="mt-12 max-w-3xl text-[13px] leading-6 text-muted">
          Sam writes only to people who write to her first, never contacts the companies it finds, and deletes demo
          threads after 30 days. In your own workspace you choose: approve every email yourself, or let your agents send on
          their own inside the same limits.{" "}
          <Link href="/sending-policy/" className="text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg">
            Sending policy
          </Link>
        </p>
      </Section>
      ) : null}

      {/* The pinned story needs less room underneath it than a plain section: its last step is a
          full screen tall. Without pictures it is a plain section. */}
      <Section id="how-it-works" className={site.screenshots.story ? "pb-10 sm:pb-16 lg:pb-32" : undefined}>
        <SectionHeading
          label="How it works"
          title="One conversation runs the company."
          aside={<MoreLink href="/product/">Product details</MoreLink>}
        />
        <ProductStory />
      </Section>

      {/* The proof: Redfox Dynamics's own sales team, as it stands in the live app. */}
      <Section id="team">
        <SectionHeading
          label="The team"
          title="The first company on Redfox is ours."
          lede="Redfox Dynamics runs its own sales on Redfox. One founder gives the orders. This is the team that carries them out, one unit per market."
        />
        {/* The world view of HQ. Shows only once site.screenshots.globe (lib/site.ts) is set. */}
        <div data-reveal="up">
          <ScreenshotSlot
            className="mb-10 sm:mb-14"
            path="app.redfoxdynamics.tech"
            shot={site.screenshots.globe}
            alt="The world view of Redfox HQ: a dark globe turned to the North Atlantic, with the United States, Canada, the United Kingdom and Europe, and bands of day and night drawn across it"
          />
        </div>
        <div data-reveal="up">
          <TeamChart />
        </div>
      </Section>

      <Section id="sales">
        <SectionHeading
          label="Sales"
          title="What the sales team does."
          lede="Its work is one loop: find the companies, study each one, write to them, and answer what comes back."
          aside={<MoreLink href="/product/#sales">Each step in detail</MoreLink>}
        />
        <StepsSummary steps={modules} />
      </Section>

      <Section id="controls">
        <SectionHeading
          label="Controls"
          title="You stay the boss."
          lede="Agents do the work. You decide who is on the team, what they may touch, and what has to wait for you."
        />
        <Figures items={controls} />
        <p data-reveal="up" className="mt-12 max-w-3xl text-[15px] leading-7 text-muted">
          {controlsNote}
        </p>
      </Section>

      <Section id="sending-rules">
        <SectionHeading
          label="Sending rules"
          title="Sending limits Redfox sets."
          lede="The sales team writes the emails. Redfox decides how many go out, to whom, and when to stop. These are enforced in code, not left as settings to remember."
          aside={<MoreLink href="/sending-policy/">Sending policy</MoreLink>}
        />
        <Figures items={sendingRules} />
      </Section>

      <Section id="architecture">
        <SectionHeading
          label="Architecture"
          title="Runs on Google Cloud. The agents work from your computer."
          lede="HQ, the tools and the sending queue run on Cloud Run, with data in Cloud SQL for PostgreSQL. Gemini on Vertex AI searches for companies, screens incoming mail, decides how heavy each task is, and makes the team's voices and portraits. The agents' own thinking runs through a runner on your computer, in the folders you choose."
          aside={<MoreLink href="/product/#architecture">Full architecture</MoreLink>}
        />
        <div data-reveal="up">
          <ArchitectureDiagram />
        </div>
      </Section>

      {/* No dated roadmap: what runs today, and what is honestly not decided (prices, dates, what's next). */}
      <Section id="status">
        <SectionHeading label="Status" title="What runs today, and what isn't decided." />
        <Status />
      </Section>

      {/* Plans and prices show only once real prices exist (site.pricingLive in lib/site.ts). */}
      {site.pricingLive ? (
        <Section id="pricing">
          <SectionHeading
            label="Pricing"
            title="Monthly plans, priced by volume."
            lede="Priced by what the sales team does: companies researched, inboxes connected, seats."
            aside={<MoreLink href="/pricing/">Compare plans</MoreLink>}
          />
          <PricingSummary />
        </Section>
      ) : null}

      <Section id="company">
        <div className="grid gap-12 lg:grid-cols-[1fr_1fr] lg:gap-16">
          <div>
            <SectionHeading label="Company" title="Who builds Redfox." />
            <div data-reveal="up" className="-mt-4 max-w-xl space-y-4 text-[16px] leading-7 text-muted">
              <p>
                {site.name} is a software company founded in {site.founded}. We build Redfox, and we run our own
                company on it first. The plan is to sell it as a subscription that customers run themselves, on
                their own computer and their own inboxes
                {site.managedSending.live ? " or on sending inboxes we set up for them" : ""}. Prices aren&apos;t
                set yet.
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
              <Words text="Something big is coming." />
            </h2>
            <p className="rv mx-auto mt-5 max-w-lg text-[16px] leading-7 text-muted sm:text-[18px] sm:leading-8" style={ri(3)}>
              Redfox is in private alpha. Join the waitlist and you&apos;ll hear first when the next version opens.
            </p>
            <p className="rv mx-auto mt-3 max-w-lg text-[14px] leading-6 text-muted" style={ri(4)}>
              Investors, accelerators and cloud programs:{" "}
              <a href={`mailto:${site.email}?subject=Redfox%20Dynamics`} className="text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg">
                {site.email}
              </a>
            </p>
            <div className="rv mt-10 flex w-full flex-col justify-center gap-3 sm:flex-row" style={ri(5)}>
              <ButtonLink href={site.waitlistUrl} className="btn-sheen">
                Join the waitlist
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
