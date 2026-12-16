import type { Metadata } from "next";
import { CityCompare } from "@/components/CityCompare";
import { HeldChecker } from "@/components/HeldChecker";
import { HeldTimeline } from "@/components/HeldTimeline";
import { MelbourneMap } from "@/components/MelbourneMap";
import { StepsSummary } from "@/components/ModuleGrid";
import { Radar } from "@/components/Radar";
import { RentForm } from "@/components/RentForm";
import { Count, PageTransition, ri, Words } from "@/components/Reveal";
import { RevealEmail } from "@/components/RevealEmail";
import { after, ButtonLink, Container, Section, SectionHeading } from "@/components/ui";
import { leadRules, rentSteps, team } from "@/lib/content";
import { needFromYou, patches, veu } from "@/lib/melbourne";

// The Melbourne market's own page (from 16 Dec 2026): held commercial solar quote meetings for one
// Melbourne installer doing 30 to 100 kW. The home page says what Redfox is; this page is only for
// that installer. Every figure comes from lib/melbourne.ts, with its source on the page.

export const metadata: Metadata = {
  title: "Melbourne commercial solar",
  description:
    "Held commercial solar quote meetings for one Melbourne installer (30 to 100 kW). Four agents work four patches of Melbourne's industrial belt, book quote meetings with the people who decide, and check each one was held. First held appointment free.",
  alternates: { canonical: "/MelbourneSolar/" },
  openGraph: { url: "/MelbourneSolar/" },
};

const firms = patches.reduce((n, p) => n + p.firms, 0);

export default function MelbourneSolar() {
  return (
    <PageTransition>
      {/* Hero */}
      <section className="relative overflow-hidden" data-glow>
        <div aria-hidden="true" className="grid-bg grid-fade" />
        <div aria-hidden="true" className="grid-bg grid-lit" />
        <Container className="relative pb-16 pt-14 sm:pb-24 sm:pt-20">
          <div className="relative">
            <div
              data-loop
              aria-hidden="true"
              className="radar-in pointer-events-none absolute -right-40 -top-12 w-[440px] opacity-25 sm:-right-24 sm:w-[540px] lg:-right-16 lg:-top-16 lg:w-[620px] lg:opacity-60"
            >
              <Radar />
            </div>
            <div className="relative z-10">
              <p className="intro inline-flex items-center gap-2.5 rounded-full border border-line bg-bg/60 px-3 py-1 text-[13px] text-muted backdrop-blur-sm">
                <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-accent" />
                </span>
                <span className="text-fg">Melbourne · Commercial solar</span>
                <span aria-hidden="true">·</span>
                One installer slot open
              </p>
              <h1 className="load-words mt-8 max-w-[12em] text-[clamp(2.6rem,8.4vw,5.9rem)] font-semibold leading-[0.98] tracking-[-0.045em] text-fg">
                <Words text="Melbourne's bare roofs, booked into your calendar." />
              </h1>
              <p className="intro mt-7 max-w-xl text-[17px] leading-8 text-muted sm:text-[19px]" style={after(320)}>
                For one commercial solar installer doing 30 to 100 kW. Four agents work four patches of Melbourne&apos;s
                industrial belt. They find factories and warehouses with no panels, book quote meetings with the people who
                decide, and check every one was held. Your first held appointment is free.
              </p>
              <div className="intro mt-10 flex flex-col gap-3 sm:flex-row" style={after(420)}>
                <ButtonLink href="#claim" className="btn-sheen">
                  Claim Melbourne
                </ButtonLink>
                <ButtonLink href="#patches" variant="secondary">
                  See the patches
                </ButtonLink>
              </div>
            </div>
          </div>

          <dl data-reveal="stagger" className="relative z-10 mt-16 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-line bg-line sm:mt-20 lg:grid-cols-4">
            {[
              { n: firms, label: "factories, wholesalers and warehouses with 5+ staff in the patches" },
              { n: 4, label: "agents, each running its own patch end to end" },
              { n: 1, label: "installer gets Melbourne. Your postcodes, locked to you" },
              { n: 1, label: "held appointment free, before you pay for any" },
            ].map((x) => (
              <div key={x.label} className="bg-bg p-5 sm:p-6">
                <dt className="sr-only">{x.label}</dt>
                <dd>
                  <p className="text-[clamp(1.9rem,4vw,2.6rem)] font-semibold tracking-[-0.03em] text-fg">
                    <Count to={x.n} />
                  </p>
                  <p className="mt-1.5 text-[13px] leading-5 text-muted">{x.label}</p>
                </dd>
              </div>
            ))}
          </dl>
        </Container>
      </section>

      <Section id="patches">
        <SectionHeading
          label="The patches"
          title="Four patches. One agent each."
          lede="Melbourne's industrial belt, split four ways so no two agents ever chase the same roof. Each one finds, reaches, books and checks in its own patch."
        />
        <div data-reveal="up">
          <MelbourneMap />
        </div>
      </Section>

      <Section id="why">
        <SectionHeading
          label="Why Melbourne"
          title="The most floorspace. The fewest panels on it."
          lede="We compared Australia's five biggest cities before choosing one. Melbourne came first, by a distance."
        />
        <div className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <div data-reveal="up">
            <CityCompare />
          </div>
          <div data-reveal="up" className="flex flex-col rounded-xl border border-line bg-surface p-5 sm:p-7">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">The opening line</p>
            <p className="mt-3 text-[22px] font-semibold leading-snug tracking-[-0.02em] text-fg">Victoria discounts business solar of 30 to 200 kW.</p>
            <dl className="mt-6 space-y-4">
              {veu.points.map((x) => (
                <div key={x.big} className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-baseline gap-4 border-t border-line pt-4">
                  <dt className="text-[19px] font-semibold tracking-[-0.01em] text-fg">{x.big}</dt>
                  <dd className="text-[14px] leading-6 text-muted">{x.small}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-[13px] leading-6 text-muted">
              {veu.note}{" "}
              <a href={veu.source.href} target="_blank" rel="noopener noreferrer" className="text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg">
                {veu.source.label}
              </a>
              .
            </p>
          </div>
        </div>
        <p data-reveal="up" className="mt-8 max-w-3xl text-[15px] leading-7 text-muted">
          <span className="text-fg">The catch, said plainly:</span> Melbourne has less sun and cheaper power than the other big
          cities. So the agents lead with the discount, and go first to sites that use most of their power in the day: cold
          storage, food, metal, plastics and manufacturing, owner-occupied where they can.
        </p>
      </Section>

      <Section id="how">
        <SectionHeading label="How it works" title="From your postcodes to held meetings." />
        <StepsSummary steps={rentSteps} />
      </Section>

      <Section id="booking">
        <SectionHeading
          label="A booking's life"
          title="From yes to invoice."
          lede="The same clock runs in the software, so nobody has to remember it. Tap a stop, or let it play."
        />
        <div data-reveal="up">
          <HeldTimeline />
        </div>
      </Section>

      <Section id="counts">
        <SectionHeading
          label="What counts"
          title="Does this one count?"
          lede="Flip the checks. A meeting is billable only when a qualified decision-maker turns up. Everything else is replaced free."
        />
        <div data-reveal="up">
          <HeldChecker />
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

      <Section id="you">
        <SectionHeading label="From you" title="What we need from the installer." />
        <ol data-reveal="stagger" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {needFromYou.map((x, i) => (
            <li key={x.title} className="rounded-xl border border-line bg-surface p-6">
              <p className="font-mono text-[11px] text-muted">{String(i + 1).padStart(2, "0")}</p>
              <p className="mt-4 text-[17px] font-medium text-fg">{x.title}</p>
              <p className="mt-2 text-[14.5px] leading-6 text-muted">{x.body}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="claim">
        <SectionHeading
          label="Claim"
          title="Claim Melbourne."
          lede="One installer gets Melbourne: the first one that fits and says yes. Tell us who you are and the postcodes you serve, or write to any of the four agents."
        />
        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div data-reveal="up">
            <RentForm id="mel" />
          </div>
          <ul data-reveal="stagger" className="grid content-start gap-3">
            {team.markets.map((m) => (
              <li key={m.market} className="flex items-center gap-4 rounded-xl border border-line bg-surface p-4">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={m.face} alt={`${m.agent}, the Redfox agent for ${m.market}: a drawn portrait`} width={48} height={48} loading="lazy" className="h-12 w-12 shrink-0 rounded-full border border-line-strong object-cover" />
                <div className="min-w-0">
                  <p className="text-[15px] font-medium text-fg">
                    {m.agent} <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-muted">· {m.market}</span>
                  </p>
                  <div className="mt-1.5">
                    <RevealEmail enc={m.mail} label={`Show ${m.agent}'s email`} />
                  </div>
                </div>
              </li>
            ))}
            <li className="px-1 pt-2 text-[12.5px] leading-6 text-muted">
              Redfox agents are AI agents, not people, and every call and email says so. Rather talk to a person first? Use the
              form: it goes to the founder.
            </li>
          </ul>
        </div>
      </Section>

      {/* Closing call to action */}
      <section className="relative overflow-hidden border-t border-line">
        <div aria-hidden="true" className="grid-bg grid-center" />
        <Container className="relative flex flex-col items-center py-24 text-center sm:py-36">
          <div data-reveal="words">
            <h2 className="text-[clamp(2.4rem,7.5vw,4.75rem)] font-semibold leading-[1.02] tracking-[-0.04em] text-fg">
              <Words text="One city. One installer." />
            </h2>
            <p className="rv mx-auto mt-5 max-w-lg text-[16px] leading-7 text-muted sm:text-[18px] sm:leading-8" style={ri(3)}>
              Melbourne goes to the first installer who fits and says yes. Your first held appointment is free.
            </p>
            <div className="rv mt-10 flex justify-center" style={ri(4)}>
              <ButtonLink href="#claim" className="btn-sheen">
                Claim Melbourne
              </ButtonLink>
            </div>
          </div>
        </Container>
      </section>
    </PageTransition>
  );
}
