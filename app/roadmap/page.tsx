import type { Metadata } from "next";
import { RoadmapTimeline } from "@/components/RoadmapTimeline";
import { site } from "@/lib/site";
import { PageTransition } from "@/components/Reveal";
import { ButtonLink, Container, PageHeader, Section, SectionHeading } from "@/components/ui";
import { roadmap } from "@/lib/content";

export const metadata: Metadata = {
  title: "Roadmap",
  description:
    "Redfox roadmap: v1.0, HQ and the first team, live in Q4 2026; voice calls and CRM sync in Q1 2027; team workspaces and a public API in Q2 2027.",
  alternates: { canonical: "/roadmap/" },
  openGraph: { url: "/roadmap/" },
};

export default function RoadmapPage() {
  return (
    <PageTransition>
      <PageHeader
        eyebrow="Roadmap"
        title="Three releases over the next three quarters."
        lede="v1.0 is HQ: one assistant, a team of agents, and the sales work the first team does. Each release after it adds a channel or a control on top of the same company data."
      />
      <Container className="pb-20 sm:pb-28">
        <RoadmapTimeline headingLevel={2} />
      </Container>

      <Section>
        <SectionHeading label="Milestones" title="Dates at a glance." />
        <div data-reveal="up" className="overflow-x-auto rounded-xl border border-line">
          <table className="w-full min-w-[560px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface text-[13px] text-muted">
                <th scope="col" className="px-5 py-3 font-normal">Target</th>
                <th scope="col" className="px-5 py-3 font-normal">Release</th>
                <th scope="col" className="px-5 py-3 font-normal">Scope</th>
                <th scope="col" className="px-5 py-3 font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {roadmap.map((r) => (
                <tr key={r.phase} className="border-b border-line last:border-b-0">
                  <td className="px-5 py-4 font-mono text-[13px] text-fg">{r.target}</td>
                  <td className="px-5 py-4 font-mono text-[13px] text-muted">{r.version}</td>
                  <td className="px-5 py-4 text-[15px] text-fg">{r.title}</td>
                  <td className="px-5 py-4 text-[14px] text-muted">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p data-reveal="up" className="mt-6 max-w-2xl text-[15px] leading-7 text-muted">
          Quarters are targets. If a date moves, this page is updated.
        </p>
      </Section>

      <Section className="pb-24 sm:pb-32">
        <div data-reveal="up" className="flex flex-col items-start gap-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[26px] font-semibold tracking-[-0.02em] text-fg sm:text-[34px]">v1.0 runs today, in private alpha.</p>
          <ButtonLink href={site.trialUrl}>Join the waitlist</ButtonLink>
        </div>
      </Section>
    </PageTransition>
  );
}
