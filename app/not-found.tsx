import type { Metadata } from "next";
import { ButtonLink, Container, Eyebrow } from "@/components/ui";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false },
};

export default function NotFound() {
  return (
    <Container className="py-28 sm:py-36">
      <Eyebrow>Error 404</Eyebrow>
      <h1 className="mt-5 text-[36px] font-semibold tracking-[-0.03em] text-fg sm:text-[48px]">
        No page at this address.
      </h1>
      <p className="mt-4 max-w-lg text-[16px] leading-7 text-muted">
        The link may be old or mistyped. Everything on the site is reachable from the home page.
      </p>
      <div className="mt-9 flex flex-col gap-3 sm:flex-row">
        <ButtonLink href="/">Go to home page</ButtonLink>
        <ButtonLink href="/product/" variant="secondary">
          See the product
        </ButtonLink>
      </div>
    </Container>
  );
}
