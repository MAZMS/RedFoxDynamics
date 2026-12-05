import type { Metadata } from "next";
import { FounderCard } from "@/components/FounderCard";
import { ButtonLink, Eyebrow, PageHeader, Section } from "@/components/ui";
import { legalName, site } from "@/lib/site";

export const metadata: Metadata = {
  title: "About",
  description: `${site.name} builds AI-native outbound software for B2B revenue teams. Founded in ${site.founded} by ${site.founder.name}.`,
  alternates: { canonical: "/about/" },
  openGraph: { url: "/about/" },
};

const principles = [
  {
    title: "Show the evidence",
    body: "Every score has reasons and every line in a brief has a source. If the software can't show why it said something, it doesn't say it.",
  },
  {
    title: "Protect the sender",
    body: "Sending limits, warm-up and auto-pause are enforced by the system, not left as settings to remember. A burned domain costs a customer months.",
  },
  {
    title: "People close",
    body: "Software does the research, the sending and the sorting. The conversations that end in a contract stay with a person.",
  },
];

export default function AboutPage() {
  const facts = [
    { k: "Company", v: legalName },
    { k: "Founded", v: site.founded },
    { k: "Headquarters", v: site.location },
    { k: "Product", v: `${site.productName}: outbound intelligence platform (B2B SaaS)` },
    { k: "Infrastructure", v: "Google Cloud: Cloud Run, Cloud SQL, Vertex AI" },
    { k: "Contact", v: site.email },
  ].filter((f) => f.v);

  return (
    <>
      <PageHeader
        eyebrow="Company"
        title="We build the software that runs outbound."
        lede={`${site.name} is a software company founded in ${site.founded}. We make ${site.productName}, a B2B SaaS platform that finds, researches and contacts target accounts and hands the interested ones to a person.`}
      />

      <Section className="pt-12 sm:pt-14">
        <div className="grid gap-12 lg:grid-cols-[1.3fr_1fr]">
          <div className="max-w-2xl space-y-5 text-[16px] leading-8 text-muted">
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-fg">Why it exists</h2>
            <p>
              A typical outbound setup is five tools held together by spreadsheets: a list provider, an enrichment
              tool, a sequencer, a warm-up service, and a shared inbox somebody checks by hand. Data goes stale at
              every hop, and no single system knows why an account was contacted or what happened after.
            </p>
            <p>
              {site.productName} runs that whole path as one pipeline with one record per account. Reconnaissance,
              enrichment, sending and reply triage read from and write to the same place, so the context a rep needs is
              already attached when a reply comes in.
            </p>
            <p>
              We sell it as a subscription. Customers run their own workspaces, connect their own mailboxes and own
              their data.
            </p>
          </div>
          <div className="space-y-6">
            <FounderCard />
            <dl className="rounded-lg border border-line">
              {facts.map((f, i) => (
                <div
                  key={f.k}
                  className={`grid grid-cols-[7rem_minmax(0,1fr)] gap-4 px-5 py-3 sm:grid-cols-[8.5rem_minmax(0,1fr)] ${i > 0 ? "border-t border-line" : ""}`}
                >
                  <dt className="font-mono text-[12px] text-muted">{f.k}</dt>
                  <dd className="text-[14px] text-fg [overflow-wrap:anywhere]">{f.v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      <Section className="pb-24">
        <Eyebrow>Principles</Eyebrow>
        <ul className="mt-6 grid gap-px overflow-hidden rounded-lg border border-line bg-line md:grid-cols-3">
          {principles.map((p) => (
            <li key={p.title} className="bg-bg p-6 sm:p-8">
              <p className="text-[16px] font-medium text-fg">{p.title}</p>
              <p className="mt-2 text-[14px] leading-7 text-muted">{p.body}</p>
            </li>
          ))}
        </ul>
        <div className="mt-12 flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/#early-access">Request sandbox access</ButtonLink>
          <ButtonLink href={`mailto:${site.email}`} variant="secondary">
            {site.email}
          </ButtonLink>
        </div>
      </Section>
    </>
  );
}
