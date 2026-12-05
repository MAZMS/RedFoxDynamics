import type { Metadata } from "next";
import Link from "next/link";
import { LogoMark } from "@/components/Logo";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to your Redfox workspace.",
  alternates: { canonical: "/login/" },
  robots: { index: false, follow: true },
};

export default function LoginPage() {
  return (
    <div className="flex min-h-[calc(100dvh-4rem-1px)] items-start justify-center px-4 py-16 sm:items-center sm:py-24">
      <div className="w-full max-w-sm">
        <div className="rounded-lg border border-line bg-surface p-6 sm:p-8">
          <LogoMark className="h-7 w-6" />
          <h1 className="mt-6 text-xl font-semibold tracking-[-0.01em] text-fg">Sign in to Redfox</h1>
          <p className="mt-1.5 text-[14px] leading-6 text-muted">Use the work email your workspace was created with.</p>
          <div className="mt-7">
            <LoginForm />
          </div>
        </div>
        <p className="mt-6 text-center text-[13px] text-muted">
          No workspace yet?{" "}
          <Link href="/#early-access" className="text-fg underline decoration-line-strong underline-offset-4">
            Request sandbox access
          </Link>
        </p>
      </div>
    </div>
  );
}
