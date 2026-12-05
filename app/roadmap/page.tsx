import type { Metadata } from "next";
import { RoadmapTimeline } from "@/components/RoadmapTimeline";
import { ButtonLink, Eyebrow, PageHeader, Section } from "@/components/ui";
import { roadmap } from "@/lib/content";

export const metadata: Metadata = {
  title: "Roadmap",
  description:
    "Redfox product roadmap: v1.0 MVP live in Q4 2026, voice qualification and CRM sync in Q1 2027, enterprise workspaces and API in Q2 2027.",
  alternates: { canonical: "/roadmap/" },
  openGraph: { url: "/roadmap/" },
};

const principles = [
  {
    title: "Close the loop first",
    body: "v1.0 covers one complete path: find an account, research it, contact it, sort the reply. Each later release adds a channel or a control to that loop. It does not start a second product.",
  },
  {
    title: "Ship behind real usage",
    body: "A roadmap item moves to “In development” when a customer workflow needs it and leaves it when it is running in production workspaces.",
  },
  {
    title: "Dates are targets",
    body: "Quarters show when we intend to ship. If a date moves, this page changes with it.",
  },
];

export default function RoadmapPage() {
  return (
    <>
      <PageHeader
        eyebrow="Roadmap"
        title="From outbound MVP to an account-based revenue platform."
        lede="Three releases over the next three quarters. Each one builds on the same per-account record that the MVP already maintains."
      />
      <Section className="pt-12 sm:pt-14">
        <RoadmapTimeline />
      </Section>

      <Section>
        <Eyebrow>Milestones</Eyebrow>
        <div className="mt-6 overflow-x-auto rounded-lg border border-line">
          <table className="w-full min-w-[640px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line bg-surface font-mono text-[11px] uppercase tracking-wider text-muted">
                <th scope="col" className="px-5 py-3 font-normal">Target</th>
                <th scope="col" className="px-5 py-3 font-normal">Release</th>
                <th scope="col" className="px-5 py-3 font-normal">Milestone</th>
                <th scope="col" className="px-5 py-3 font-normal">Status</th>
              </tr>
            </thead>
            <tbody>
              {roadmap.map((r) => (
                <tr key={r.phase} className="border-b border-line last:border-b-0">
                  <td className="px-5 py-4 font-mono text-[13px] text-fg">{r.target}</td>
                  <td className="px-5 py-4 font-mono text-[13px] text-muted">
                    {r.version} · {r.phase}
                  </td>
                  <td className="px-5 py-4 text-[14px] text-fg">{r.title}</td>
                  <td className="px-5 py-4 text-[13px] text-muted">{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Section>

      <Section className="pb-24">
        <div className="grid gap-12 lg:grid-cols-[1fr_2fr]">
          <div>
            <Eyebrow>Method</Eyebrow>
            <h2 className="mt-4 text-2xl font-semibold tracking-[-0.02em] text-fg">How the roadmap is run</h2>
          </div>
          <div>
            <dl className="border-b border-line">
              {principles.map((p) => (
                <div key={p.title} className="border-t border-line py-6">
                  <dt className="text-[15px] font-medium text-fg">{p.title}</dt>
                  <dd className="mt-2 text-[15px] leading-7 text-muted">{p.body}</dd>
                </div>
              ))}
            </dl>
            <ButtonLink href="/#early-access" className="mt-8">
              Request sandbox access
            </ButtonLink>
          </div>
        </div>
      </Section>
    </>
  );
}
