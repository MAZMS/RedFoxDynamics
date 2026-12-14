import type { Metadata } from "next";
import { EarlyAccessForm } from "@/components/EarlyAccessForm";
import { PageTransition, Words } from "@/components/Reveal";
import { after, ButtonLink, Container, Eyebrow } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact sales",
  description: "Talk to Redfox about Enterprise volume, a walkthrough, or anything else. Redfox is in private alpha, with a waitlist.",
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
    <PageTransition>
      <Container className="py-16 sm:py-24">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div>
          <Eyebrow className="intro">Contact sales</Eyebrow>
          <h1 className="load-words mt-5 text-[clamp(2.5rem,7vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-fg">
            <Words text="Talk to us." />
          </h1>
          <p className="intro mt-5 text-[16px] leading-7 text-muted" style={after(350)}>
            Redfox is in private alpha, so new accounts are closed for now. Join the waitlist and you&apos;ll hear first
            when it opens.
          </p>
          <div className="intro mt-6" style={after(450)}>
            <ButtonLink href={site.trialUrl}>Join the waitlist</ButtonLink>
          </div>
          <p className="intro mt-10 text-[14px] text-fg" style={after(550)}>
            Write to us about:
          </p>
          <ol className="intro mt-4 space-y-5" style={after(600)}>
            {steps.map((step, i) => (
              <li key={step} className="flex gap-4 text-[16px] leading-7 text-muted">
                <span className="font-mono text-[13px] leading-7 text-fg">{i + 1}</span>
                <span>{step}</span>
              </li>
            ))}
          </ol>
        </div>
        <div className="intro" style={after(300)}>
          <EarlyAccessForm />
        </div>
      </div>
      </Container>
    </PageTransition>
  );
}
