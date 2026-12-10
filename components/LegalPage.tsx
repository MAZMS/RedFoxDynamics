import type { ReactNode } from "react";
import { PageTransition } from "./Reveal";
import { Container, Eyebrow } from "./ui";

export function LegalPage({
  eyebrow,
  title,
  updated,
  children,
}: {
  eyebrow: string;
  title: string;
  updated: string;
  children: ReactNode;
}) {
  return (
    <PageTransition>
      <Container className="py-16 sm:py-20">
      <div className="mx-auto max-w-2xl">
        <Eyebrow>{eyebrow}</Eyebrow>
        <h1 className="mt-5 text-[34px] font-semibold tracking-[-0.03em] text-fg sm:text-[42px]">{title}</h1>
        <p className="mt-3 font-mono text-[12px] text-muted">Last updated {updated}</p>
        <div className="legal mt-10 border-t border-line pt-2">{children}</div>
      </div>
      </Container>
    </PageTransition>
  );
}
