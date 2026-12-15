import type { Metadata } from "next";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { StepsDetail } from "@/components/ModuleGrid";
import { PageTransition } from "@/components/Reveal";
import { ButtonLink, Eyebrow, PageHeader, Section, SectionHeading } from "@/components/ui";
import { architecture, leadKinds, leadRules, rentSteps } from "@/lib/content";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "How Redfox works for Australian commercial solar installers: claim your city, we find unpanelled warehouses and factories, book quote meetings with decision-makers and check each was held. Runs on Google Cloud.",
  alternates: { canonical: "/product/" },
  openGraph: { url: "/product/" },
};

// In the order an installer asks: how it works, what counts as held, the Australian rules the
// agents follow, and what runs where.
export default function ProductPage() {
  return (
    <PageTransition>
      <PageHeader
        eyebrow="How it works"
        title="How it works."
        lede="You claim your city. Our agents find unpanelled warehouses and factories in your postcodes, book quote meetings with the people who decide, and check each one was held. This page covers the steps, what counts, the rules, and what runs where."
      />

      <Section id="steps">
        <SectionHeading label="Steps" title="From your postcodes to held meetings." />
        <StepsDetail steps={rentSteps} />
      </Section>

      <Section id="leads">
        <SectionHeading
          label="What counts"
          title="Held, or it's free."
          lede="A booking isn't a meeting. A held appointment is a qualified decision-maker at your quote call or site visit, with the proof to show it."
        />
        <dl data-reveal="up" className="border-b border-line">
          {leadKinds.map((k) => (
            <div key={k.name} className="grid gap-2 border-t border-line py-6 sm:grid-cols-[12rem_minmax(0,1fr)] sm:gap-8">
              <dt>
                <p className="text-[17px] font-medium text-fg">{k.name}</p>
                <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.12em] text-muted">{k.window}</p>
              </dt>
              <dd className="text-[15px] leading-7 text-muted">{k.body}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="rules">
        <SectionHeading label="Rules" title="Australian rules, built in." />
        <ul data-reveal="stagger" className="grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {leadRules.map((r) => (
            <li key={r.title} className="border-t border-line pt-6">
              <p className="text-[17px] font-medium text-fg">{r.title}</p>
              <p className="mt-2 text-[15px] leading-7 text-muted">{r.body}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="architecture">
        <SectionHeading
          label="Architecture"
          title="The platform runs on Google Cloud."
          lede="Briefs, tasks, notes and leads live in one Postgres database on Cloud SQL, behind Cloud Run. Gemini on Vertex AI searches for companies and decides how heavy each task is. The agents' own thinking runs on Redfox's runner, where every step passes a guard first."
        />
        <div data-reveal="up">
          <ArchitectureDiagram />
        </div>

        <div className="mt-16 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div data-reveal="up">
            <Eyebrow>Stack</Eyebrow>
            <dl className="mt-5 border-b border-line">
              {architecture.stack.map((row) => (
                <div
                  key={row.layer}
                  className="grid grid-cols-[7.5rem_minmax(0,1fr)] gap-4 border-t border-line py-3 sm:grid-cols-[9rem_minmax(0,1fr)]"
                >
                  <dt className="text-[14px] text-muted">{row.layer}</dt>
                  <dd className="text-[14px] text-fg">{row.value}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div data-reveal="up">
            <Eyebrow>Engineering rules</Eyebrow>
            <dl className="mt-5 space-y-6">
              {architecture.rules.map((r) => (
                <div key={r.title}>
                  <dt className="text-[15px] font-medium text-fg">{r.title}</dt>
                  <dd className="mt-1 text-[15px] leading-7 text-muted">{r.body}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      <Section className="pb-24 sm:pb-32">
        <div data-reveal="up" className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[26px] font-semibold tracking-[-0.02em] text-fg sm:text-[34px]">Your first held appointment is free.</p>
          <ButtonLink href={site.rentUrl}>Claim your city</ButtonLink>
        </div>
      </Section>
    </PageTransition>
  );
}
