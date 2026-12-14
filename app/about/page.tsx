import type { Metadata } from "next";
import { FounderCard } from "@/components/FounderCard";
import { PageTransition } from "@/components/Reveal";
import { ButtonLink, Container, PageHeader, Section, SectionHeading } from "@/components/ui";
import { legalName, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `${site.name} builds Redfox, software for running a company with a team of agents, on Google Cloud. Founded in ${site.founded} by ${site.founder.name}.`,
  alternates: { canonical: "/about/" },
  openGraph: { url: "/about/" },
};

const principles = [
  { title: "Show the source", body: "Every score has reasons and every note links to where it came from." },
  { title: "Protect the sender", body: "Sending limits are enforced by the system, not left as settings to remember." },
  { title: "The boss decides", body: "Agents do the work. A step that spends money or could wipe a disk stops and waits for a person." },
];

export default function AboutPage() {
  const facts = [
    { k: "Company", v: legalName },
    { k: "Founded", v: site.founded },
    { k: "Location", v: site.location as string },
    { k: "Stage", v: site.stage as string },
    { k: "Product", v: `${site.productName}, in private alpha` },
    { k: "Runs on", v: "Google Cloud" },
    { k: "Contact", v: site.email },
  ].filter((f) => f.v);

  return (
    <PageTransition>
      <PageHeader
        eyebrow="About"
        title="We build software for running a company with agents."
        lede={`${site.name} is a software company founded in ${site.founded}. Our product, ${site.productName}, gives you one assistant and a team of agents. Sales is the first team it runs, and we run our own on it.`}
      />

      <Container className="pb-20 sm:pb-28">
        <div className="grid gap-12 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          {/* The founder's story, a paragraph at a time. */}
          <div data-reveal="stagger" className="max-w-xl space-y-6 text-[17px] leading-8 text-muted sm:text-[18px] sm:leading-9">
            <h2 className="text-[26px] font-semibold tracking-[-0.02em] text-fg sm:text-[32px]">Why I built it</h2>
            <p>
              I&apos;ve been selling things since grade school. Candy and toys first. I still remember holding money
              nobody gave me. I earned it.
            </p>
            <p>
              In lockdown I got a laptop and taught myself to code, before ChatGPT. Nobody to ask, just me and the error
              messages. In senior high I skipped lunch to buy domains and tools. Most of what I built never launched.
            </p>
            <p>
              So I freelanced. Real clients, real deadlines. One of those jobs was building a list of B2B prospects, one
              company at a time, by hand.
            </p>
            <p>
              I grew up on strategy games. One general, a whole army, every move on purpose. When AI agents showed up, I
              recognized it: a unit that takes an order and carries it out.
            </p>
            <p>
              {site.productName} is that army. You give one order to your assistant, and a team carries it out. It
              started with outbound: finding the companies worth talking to, studying each one and writing to them. I
              named it after the red fox. It doesn&apos;t guess. It listens, calculates, and dives. The logo is a mark I
              kept seeing in a dream when I was a kid.
            </p>
            <p>
              {site.managedSending.live
                ? "It is in private alpha now, and we run our own company on it. The plan is to sell it as a subscription, and prices aren't set yet. Customers will connect their own inboxes, or add managed sending domains and inboxes that we set up for them, and they will own their data."
                : "It is in private alpha now, and we run our own company on it. The plan is to sell it as a subscription, and prices aren't set yet. Customers will connect their own inboxes and own their data."}
            </p>
          </div>
          {/* Stays alongside the story on wide screens. */}
          <div data-reveal="up" className="space-y-4 lg:sticky lg:top-24 lg:self-start">
            <FounderCard />
            <dl className="rounded-xl border border-line bg-surface">
              {facts.map((f, i) => (
                <div
                  key={f.k}
                  className={`grid grid-cols-[6.5rem_minmax(0,1fr)] gap-4 px-6 py-3 ${i > 0 ? "border-t border-line" : ""}`}
                >
                  <dt className="text-[14px] text-muted">{f.k}</dt>
                  <dd className="text-[14px] text-fg [overflow-wrap:anywhere]">{f.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Container>

      <Section className="pb-24 sm:pb-32">
        <SectionHeading label="Principles" title="How we build it." />
        <ul data-reveal="stagger" className="grid gap-10 md:grid-cols-3 md:gap-8">
          {principles.map((p) => (
            <li key={p.title} className="border-t border-line pt-6">
              <p className="text-[17px] font-medium text-fg">{p.title}</p>
              <p className="mt-2 text-[15px] leading-7 text-muted">{p.body}</p>
            </li>
          ))}
        </ul>
        <div data-reveal="up" className="mt-14 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href={site.trialUrl}>Join the waitlist</ButtonLink>
          <ButtonLink href={`mailto:${site.email}`} variant="secondary">
            Email the founder
          </ButtonLink>
        </div>
      </Section>
    </PageTransition>
  );
}
