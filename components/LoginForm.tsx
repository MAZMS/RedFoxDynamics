"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { site } from "@/lib/site";
import { buttonClass } from "./ui";

const field =
  "mt-2 block w-full rounded-md border border-line-strong bg-bg px-3 py-2.5 text-[14px] text-fg transition-colors focus:border-[#4a4a4a] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent";

/**
 * With `site.appUrl` set, this forwards to the app's own sign-in (`${appUrl}/login?email=`),
 * so authentication happens in the app, never on the marketing site.
 * Without it, the form explains that beta workspaces are invite-only and where to get access.
 */
export function LoginForm() {
  const appUrl: string = site.appUrl;
  const [notice, setNotice] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    if (appUrl) return; // native GET submit to the app's login
    e.preventDefault();
    setNotice(true);
  }

  return (
    <form
      method="get"
      action={appUrl ? `${appUrl.replace(/\/+$/, "")}/login` : undefined}
      onSubmit={onSubmit}
      className="space-y-5"
    >
      <div>
        <label htmlFor="login-email" className="block text-[13px] text-fg">
          Work email
        </label>
        <input
          id="login-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          className={field}
          placeholder="you@company.com"
        />
      </div>

      <button type="submit" className={buttonClass("primary", "md", "w-full")}>
        Continue
      </button>

      <div role="status" aria-live="polite">
        {notice ? (
          <div className="rounded-md border border-line-strong bg-bg p-4 text-[13px] leading-6 text-muted">
            <p className="text-fg">Beta workspaces are invite-only.</p>
            <p className="mt-1">
              If you have a workspace, use the sign-in link in your invite email. No invite yet?{" "}
              <Link href="/#early-access" className="text-fg underline decoration-line-strong underline-offset-4">
                Request sandbox access
              </Link>{" "}
              or write to{" "}
              <a href={`mailto:${site.email}`} className="font-mono text-fg underline decoration-line-strong underline-offset-4">
                {site.email}
              </a>
              .
            </p>
          </div>
        ) : null}
      </div>
    </form>
  );
}
