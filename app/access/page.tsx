import type { Metadata } from "next";
import { EarlyAccessForm } from "@/components/EarlyAccessForm";
import { ButtonLink, Container, Eyebrow } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact sales",
  description: "Talk to Redfox about Enterprise volume, a walkthrough, or anything else. Trying Redfox needs no request.",
  alternates: { canonical: "/access/" },
  openGraph: { url: "/access/" },
};

const steps = [
  "Enterprise volume, a data processing agreement, or a plan that isn't on the pricing page.",
  "A walkthrough of Redfox on your market with the founder.",
  "Anything else about the product, security or billing.",
];

export default function AccessPage() {
  return (
    <Container className="py-16 sm:py-24">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div>
          <Eyebrow>Contact sales</Eyebrow>
          <h1 className="mt-5 text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-fg sm:text-[44px]">
            Talk to us.
          </h1>
          <p className="mt-5 text-[16px] leading-7 text-muted">
            You don&apos;t need to ask to try Redfox. Sign in with Google and see researched companies and drafted emails in
            about a minute.
          </p>
          <div className="mt-6">
            <ButtonLink href={site.trialUrl}>Try it free</ButtonLink>
          </div>
          <p className="mt-10 text-[14px] text-fg">Write to us about:</p>
          <ol className="mt-4 space-y-5">
            {steps.map((step, i) => (
              <li key={step} className="flex gap-4 text-[16px] leading-7 text-muted">
                <span className="font-mono text-[13px] leading-7 text-fg">{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
        <EarlyAccessForm />
      </div>
    </Container>
  );
}
