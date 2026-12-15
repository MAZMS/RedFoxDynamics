import type { Metadata } from "next";
import { FounderCard } from "@/components/FounderCard";
import { PageTransition } from "@/components/Reveal";
import { ButtonLink, Container, PageHeader, Section, SectionHeading } from "@/components/ui";
import { legalName, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `${site.name} builds Redfox agents that book held commercial solar quote meetings for Australian installers, on Google Cloud. Founded in ${site.founded} by ${site.founder.name}.`,
  alternates: { canonical: "/about/" },
  openGraph: { url: "/about/" },
};

const principles = [
  { title: "Show the proof", body: "Every meeting comes with what's behind it: the call, the bill, the calendar log. Nothing is guessed." },
  { title: "Say who we are", body: "Every call and email says it's an AI assistant from Redfox, for which installer, and why." },
  { title: "The boss decides", body: "Agents do the work. A step that spends money or could wipe a disk stops and waits for a person." },
];

export default function AboutPage() {
  const facts = [
    { k: "Company", v: legalName },
    { k: "Founded", v: site.founded },
    { k: "Location", v: site.location as string },
    { k: "Stage", v: site.stage as string },
    { k: "Product", v: `${site.productName} agents for Australian commercial solar, in private alpha` },
    { k: "Runs on", v: "Google Cloud" },
    { k: "Contact", v: site.email },
  ].filter((f) => f.v);

  return (
    <PageTransition>
      <PageHeader
        eyebrow="About"
        title="We build agents that book the meeting."
        lede={`${site.name} is a software company founded in ${site.founded}. Our agents book commercial solar quote meetings for Australian installers, and check every one was held.`}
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
              {site.productName} is that army. Today the agents work for Australian commercial solar installers: they find
              the warehouses and factories worth a quote, reach the people who decide, and book the meeting. I named it after the red fox. It doesn&apos;t guess. It listens, calculates, and dives. The logo is a mark I
              kept seeing in a dream when I was a kid.
            </p>
            <p>
              It is in private alpha now, one city at a time. An installer&apos;s first held appointment is free; after
              that they pay only for meetings that happen.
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
          <ButtonLink href={site.rentUrl}>Claim Melbourne</ButtonLink>
          <ButtonLink href={`mailto:${site.email}`} variant="secondary">
            Email the founder
          </ButtonLink>
        </div>
      </Section>
    </PageTransition>
  );
}
