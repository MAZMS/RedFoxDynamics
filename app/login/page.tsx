import type { Metadata } from "next";
import { LogoMark } from "@/components/Logo";
import { ButtonLink } from "@/components/ui";
import { site } from "@/lib/site";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Redfox workspace.",
  alternates: { canonical: "/login/" },
  robots: { index: false, follow: true },
};

// Sign-in lives in the app. nginx answers /login with a redirect; this page is the fallback
// (and what a static preview shows), so the link never dead-ends.
export default function LoginPage() {
  const target = `${site.appUrl}/login`;
  return (
    <div className="flex min-h-[calc(100dvh-4rem-1px)] items-start justify-center px-4 py-16 sm:items-center sm:py-24">
      <meta httpEquiv="refresh" content={`0;url=${target}`} />
      <div className="w-full max-w-sm rounded-lg border border-line bg-surface p-6 text-center sm:p-8">
        <LogoMark className="mx-auto h-7 w-6" />
        <h1 className="mt-6 text-xl font-semibold tracking-[-0.01em] text-fg">Taking you to sign in…</h1>
        <p className="mt-1.5 text-[14px] leading-6 text-muted">New accounts are closed during the private alpha.</p>
        <ButtonLink href={target} className="mt-6 w-full">
          Continue to sign in
        </ButtonLink>
      </div>
    </div>
  );
}
