import type { Metadata } from "next";
import { RentForm } from "@/components/RentForm";
import { PageTransition, Words } from "@/components/Reveal";
import { after, Container, Eyebrow } from "@/components/ui";

export const metadata: Metadata = {
  title: "Contact",
  description: "Rent a Redfox agent, or talk to Redfox Dynamics about investing, a cloud or accelerator program, or anything else.",
  alternates: { canonical: "/access/" },
  openGraph: { url: "/access/" },
};

// Renting an agent comes first: the form asks for a quote. The list covers everything else.
const steps = [
  "Renting an agent: your market, what you sell and your quota.",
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
            Each Redfox agent works for one customer and is priced by a monthly lead quota. Fill in the form and you get
            a reply from the founder with a quote.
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
