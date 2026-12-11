"use client";

import { useState, type FormEvent } from "react";
import { site } from "@/lib/site";
import { buttonClass, cx } from "./ui";

// The waitlist ("something big is coming"). The site is static, so the address goes straight to the
// app's public endpoint (redfox-app app/api/waitlist), which keeps it only to announce the launch.
export function WaitlistForm({ source = "site" }: { source?: string }) {
  const [state, setState] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setState("sending");
    setError("");
    try {
      const res = await fetch(site.waitlistApi, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: String(data.get("email") ?? ""), website: String(data.get("website") ?? ""), source }),
      });
      if (res.ok) {
        setState("done");
        return;
      }
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      setError(body.error || "That didn't go through. Try again in a moment.");
      setState("error");
    } catch {
      setError("That didn't go through. Try again in a moment.");
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <p className="rounded-md border border-line bg-surface px-4 py-3 text-[14px] text-fg" role="status">
        You&apos;re on the list. You&apos;ll hear first when it opens.
      </p>
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex w-full max-w-md flex-col gap-3 sm:flex-row">
      <label htmlFor={`wl-${source}`} className="sr-only">
        Email address
      </label>
      <input
        id={`wl-${source}`}
        name="email"
        type="email"
        required
        autoComplete="email"
        placeholder="you@company.com"
        className="block w-full rounded-md border border-line-strong bg-bg px-3 py-2.5 text-[14px] text-fg placeholder:text-[#5f5f5f] focus:border-[#4a4a4a] focus:outline-none focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-accent"
      />
      {/* Left empty by people; bots fill it in. */}
      <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <button type="submit" disabled={state === "sending"} className={cx(buttonClass("primary"), "btn-sheen shrink-0")}>
        {state === "sending" ? "Joining…" : "Join the waitlist"}
      </button>
      {state === "error" ? (
        <p className="text-[13px] text-accent sm:basis-full" role="alert">
          {error}
        </p>
      ) : null}
    </form>
  );
}
