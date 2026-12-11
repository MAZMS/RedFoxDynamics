import type { Metadata } from "next";
import { ArchitectureDiagram } from "@/components/ArchitectureDiagram";
import { StepsDetail } from "@/components/ModuleGrid";
import { ScreenshotSlot } from "@/components/ScreenshotSlot";
import { PageTransition } from "@/components/Reveal";
import { ButtonLink, Container, Eyebrow, PageHeader, Section, SectionHeading } from "@/components/ui";
import { architecture } from "@/lib/content";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Product",
  description:
    "How Redfox works: account discovery, Gemini-based research and scoring, multi-inbox email with safety limits, and reply handling. Built on Google Cloud.",
  alternates: { canonical: "/product/" },
  openGraph: { url: "/product/" },
};

export default function ProductPage() {
  return (
    <PageTransition>
      <PageHeader
        eyebrow="Product"
        title="What Redfox does, step by step."
        lede="Redfox is one pipeline. A company goes in at step one, and if it replies with interest, it comes out at step four in front of a person."
      />

      <Container className="pb-20 sm:pb-28">
        <StepsDetail />
        {/* Shows only once site.screenshots.account (lib/site.ts) points at a real screenshot. */}
        <ScreenshotSlot
          tilt
          className="mt-16 sm:mt-24"
          path="app.redfoxdynamics.tech/accounts"
          src={site.screenshots.account || undefined}
          alt="One Redfox account record with its score, signals, contacts and email history"
        />
      </Container>

      <Section id="architecture">
        <SectionHeading
          label="Architecture"
          title="Built on Google Cloud and Gemini."
          lede="Every stage runs on Cloud Run. Gemini on Vertex AI does the research and drafts answers to replies. One Postgres database holds the full history of every account."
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
          <p className="text-[26px] font-semibold tracking-[-0.02em] text-fg sm:text-[34px]">Want to try it on your market?</p>
          <ButtonLink href={site.trialUrl}>Join the waitlist</ButtonLink>
        </div>
      </Section>
    </PageTransition>
  );
}
