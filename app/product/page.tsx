import type { Metadata } from "next";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { StepsDetail } from "@/components/ModuleGrid";
import { ScreenshotSlot } from "@/components/ScreenshotSlot";
import { PageTransition } from "@/components/Reveal";
import { ButtonLink, Eyebrow, PageHeader, Section, SectionHeading } from "@/components/ui";
import { architecture, hqSteps, modules } from "@/lib/content";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Product",
  description:
    "How Redfox works: one assistant, a team of agents working on your own computer, and the sales work the first team does. The platform runs on Google Cloud.",
  alternates: { canonical: "/product/" },
  openGraph: { url: "/product/" },
};

// Three parts, in the order a visitor asks about them: how you run the company (HQ), what the
// first team does (sales), and what runs where (architecture).
export default function ProductPage() {
  return (
    <PageTransition>
      <PageHeader
        eyebrow="Product"
        title="How Redfox works."
        lede="Redfox is a company of agents you run from one chat. This page covers its three parts: how HQ works, what the sales team does, and what runs where."
      />

      <Section id="hq">
        <SectionHeading
          label="HQ"
          title="One conversation runs the company."
          lede="HQ is where the team lives. You talk to your assistant, and she turns what you said into people, tasks and reports."
        />
        <StepsDetail steps={hqSteps} />
        {/* Shows only once site.screenshots.chat (lib/site.ts) points at a real screenshot. */}
        <ScreenshotSlot
          tilt
          className="mt-16 sm:mt-24"
          path="app.redfoxdynamics.tech"
          shot={site.screenshots.chat}
          alt="Redfox HQ with the chat open: a conversation between the boss and the assistant"
        />
      </Section>

      <Section id="sales">
        <SectionHeading
          label="Sales"
          title="What the sales team does."
          lede="Sales is the first team Redfox runs. A company goes in at step one, and if it replies with interest, its answer comes out at step four, drafted and waiting for you."
        />
        <StepsDetail steps={modules} />
      </Section>

      <Section id="architecture">
        <SectionHeading
          label="Architecture"
          title="The platform runs on Google Cloud. The agents work from your computer."
          lede="HQ, the tools and the sending queue run on Cloud Run. Gemini on Vertex AI searches for companies, screens incoming mail, decides how heavy each task is, and makes the team's voices and portraits. The agents' own thinking runs through a runner on your computer, in the folders you choose. One Postgres database holds the chats, tasks, notes and company records."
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
          <p className="text-[26px] font-semibold tracking-[-0.02em] text-fg sm:text-[34px]">Want it for your company?</p>
          <ButtonLink href={site.trialUrl}>Join the waitlist</ButtonLink>
        </div>
      </Section>
    </PageTransition>
  );
}
