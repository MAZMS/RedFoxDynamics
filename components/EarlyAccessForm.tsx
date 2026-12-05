"use client";

import { useState, type FormEvent } from "react";
import { site } from "@/lib/site";
import { buttonClass, cx } from "./ui";

// The marketing site is static (no server), so the form composes an email to the founder
// and opens the visitor's mail client with everything filled in. The address is also shown
// in plain text for anyone without a mail client configured.

const volumes = ["Under 1,000", "1,000 – 5,000", "5,000 – 20,000", "Over 20,000"];

const field =
  "mt-2 block w-full rounded-md border border-line-strong bg-bg px-3 py-2.5 text-[14px] text-fg placeholder:text-[#5f5f5f] transition-colors focus:border-[#4a4a4a] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent";
const labelCls = "block text-[13px] text-fg";

export function EarlyAccessForm() {
  const [sent, setSent] = useState(false);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const get = (k: string) => String(data.get(k) ?? "").trim();

    const company = get("company");
    const subject = `Sandbox access request: ${company || get("name")}`;
    const body = [
      `Name: ${get("name")}`,
      `Work email: ${get("email")}`,
      `Company: ${company}`,
      `Website: ${get("website") || "-"}`,
      `Accounts to reach per month: ${get("volume")}`,
      "",
      "What we sell, and to whom:",
      get("market") || "-",
    ].join("\n");

    window.location.href = `mailto:${site.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    setSent(true);
  }

  return (
    <form onSubmit={onSubmit} className="rounded-lg border border-line bg-surface p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="ea-name" className={labelCls}>
            Name
          </label>
          <input id="ea-name" name="name" required autoComplete="name" className={field} />
        </div>
        <div>
          <label htmlFor="ea-email" className={labelCls}>
            Work email
          </label>
          <input id="ea-email" name="email" type="email" required autoComplete="email" className={field} />
        </div>
        <div>
          <label htmlFor="ea-company" className={labelCls}>
            Company
          </label>
          <input id="ea-company" name="company" required autoComplete="organization" className={field} />
        </div>
        <div>
          <label htmlFor="ea-website" className={labelCls}>
            Website <span className="text-muted">(optional)</span>
          </label>
          <input
            id="ea-website"
            name="website"
            type="url"
            inputMode="url"
            placeholder="https://"
            autoComplete="url"
            className={field}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ea-market" className={labelCls}>
            What do you sell, and to whom?
          </label>
          <textarea
            id="ea-market"
            name="market"
            rows={3}
            placeholder="e.g. Scheduling software for dental clinics in Australia and New Zealand"
            className={cx(field, "resize-y")}
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="ea-volume" className={labelCls}>
            Accounts you want to reach per month
          </label>
          <div className="relative">
            <select id="ea-volume" name="volume" defaultValue={volumes[1]} className={cx(field, "appearance-none pr-10")}>
              {volumes.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>
            <svg
              viewBox="0 0 16 16"
              aria-hidden="true"
              className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              fill="none"
            >
              <path d="m4 6 4 4 4-4" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] leading-6 text-muted">
          Opens your email app with this request filled in, addressed to{" "}
          <a href={`mailto:${site.email}`} className="font-mono text-fg underline decoration-line-strong underline-offset-4">
            {site.email}
          </a>
          .
        </p>
        <button type="submit" className={buttonClass("primary", "md", "shrink-0")}>
          Request sandbox access
        </button>
      </div>

      <p role="status" aria-live="polite" className={cx("mt-4 text-[13px] leading-6 text-fg", !sent && "sr-only")}>
        {sent
          ? `If your email app didn't open, send the same details to ${site.email} and you'll get a reply from the founder.`
          : ""}
      </p>
    </form>
  );
}
