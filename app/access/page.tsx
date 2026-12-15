import type { Metadata } from "next";
import { RentForm } from "@/components/RentForm";
import { PageTransition, Words } from "@/components/Reveal";
import { after, Container, Eyebrow } from "@/components/ui";

export const metadata: Metadata = {
  title: "Contact",
  description: "Talk to the founder of Redfox Dynamics about leads for your business, investing, a cloud or accelerator program, or anything else.",
  alternates: { canonical: "/access/" },
  openGraph: { url: "/access/" },
};

// The fastest start is emailing an agent (home page, #rent). This form reaches the founder instead.
const steps = [
  "Leads for your business, if you'd rather talk to a person first.",
  "Investing, an accelerator or a cloud program.",
  "Anything else about the product or its security.",
];

export default function AccessPage() {
  return (
    <PageTransition>
      <Container className="py-16 sm:py-24">
      <div className="grid gap-12 lg:grid-cols-[1fr_1.3fr] lg:gap-16">
        <div>
          <Eyebrow className="intro">Contact</Eyebrow>
          <h1 className="load-words mt-5 text-[clamp(2.5rem,7vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.035em] text-fg">
            <Words text="Talk to us." />
          </h1>
          <p className="intro mt-5 text-[16px] leading-7 text-muted" style={after(350)}>
            Installers: the fastest start is writing to one of our agents to claim your city, with your first held appointment free.
            Rather talk to a person? Fill in the form and the founder replies.
          </p>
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
          <RentForm id="contact" />
        </div>
      </div>
      </Container>
    </PageTransition>
  );
}
