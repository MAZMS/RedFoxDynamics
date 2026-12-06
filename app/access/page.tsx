import type { Metadata } from "next";
import { EarlyAccessForm } from "@/components/EarlyAccessForm";
import { Container, Eyebrow } from "@/components/ui";

export const metadata: Metadata = {
  title: "Request access",
  description: "Request a Redfox sandbox workspace for your market.",
  alternates: { canonical: "/access/" },
  openGraph: { url: "/access/" },
};

const steps = [
  "Tell us what you sell and who you sell to.",
  "You get a sandbox workspace set to that market.",
  "Review the researched accounts and drafts. No first email sends until you approve it.",
];

export default function AccessPage() {
  return (
    <Container className="py-16 sm:py-24">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div>
          <Eyebrow>Request access</Eyebrow>
          <h1 className="mt-5 text-[36px] font-semibold leading-[1.08] tracking-[-0.03em] text-fg sm:text-[44px]">
            Try Redfox on your market.
          </h1>
          <ol className="mt-10 space-y-5">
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
