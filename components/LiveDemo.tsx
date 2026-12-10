"use client";

import { useEffect, useState } from "react";
import { fetchDemoStats, SAM_EMAIL, samLinks, wakeSam, type DemoStats } from "@/lib/demo-client";
import { Picture } from "./Picture";
import { buttonClass, cx } from "./ui";

// The live demo card: who Sam is, her address, ways to write to it, and her measured numbers.
// Every way of writing from here (mail app, Gmail, copying the address) first wakes Sam, so the
// inbox is watched closely and the answer lands in seconds.

/** Sam's portrait, written by scripts/make-sam-avatar.mjs. The same picture is her mailbox photo. */
const samPhoto = {
  avif: "/sam/sam-128.avif 128w, /sam/sam-256.avif 256w",
  webp: "/sam/sam-256.webp",
  src: "/sam/sam-256.jpg",
};

function LiveDot({ on }: { on: boolean }) {
  return (
    <span className="relative flex h-1.5 w-1.5 shrink-0" aria-hidden="true">
      {on ? <span className="absolute inline-flex h-full w-full rounded-full bg-accent opacity-60 motion-safe:animate-ping" /> : null}
      <span className={cx("relative inline-flex h-1.5 w-1.5 rounded-full", on ? "bg-accent" : "bg-line-strong")} />
    </span>
  );
}

function statusText(stats: DemoStats | null, woke: boolean): { on: boolean; text: string } | null {
  if (!stats) return null;
  if (!stats.open) return { on: false, text: "Sam is offline right now. Your email still reaches the founder." };
  if (woke || stats.watching) return { on: true, text: "Sam is watching the inbox. Answers land in seconds." };
  return { on: true, text: "Sam is answering email now." };
}

export function LiveDemo() {
  const [stats, setStats] = useState<DemoStats | null>(null);
  const [woke, setWoke] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const ctrl = new AbortController();
    fetchDemoStats(ctrl.signal).then((s) => s && setStats(s));
    return () => ctrl.abort();
  }, []);

  function wake() {
    wakeSam();
    setWoke(true);
  }

  async function copy() {
    wake();
    try {
      await navigator.clipboard.writeText(SAM_EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the address is on screen to select by hand.
    }
  }

  const status = statusText(stats, woke);
  const measured = stats && stats.open && stats.conversations >= 3 && stats.medianFirstReplyS !== null;

  return (
    <div className="rounded-lg border border-line bg-surface p-6 sm:p-8">
      <div className="flex items-center gap-4">
        <Picture
          sources={samPhoto}
          width={64}
          height={64}
          sizes="64px"
          alt="Sam, the AI agent who answers this inbox"
          className="h-16 w-16 shrink-0 rounded-full border border-line-strong object-cover"
        />
        <div className="min-w-0">
          <p className="text-[17px] font-medium text-fg">Sam</p>
          <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">AI agent, Redfox Dynamics</p>
        </div>
      </div>
      <p className="mt-5 text-[15px] leading-7 text-fg">
        &ldquo;Tell me what you sell. I&apos;ll find who should be buying it and write the first email.&rdquo;
      </p>

      <p className="mt-7 border-t border-line pt-6 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
        Sam&apos;s inbox
      </p>
      <p className="mt-3 break-all font-mono text-[20px] text-fg sm:text-[24px]">{SAM_EMAIL}</p>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <a href={samLinks.mailto} onClick={wake} className={buttonClass("primary", "md", "btn-sheen")}>
          Email Sam
        </a>
        <a href={samLinks.gmail} onClick={wake} target="_blank" rel="noopener noreferrer" className={buttonClass("secondary")}>
          Open in Gmail
        </a>
        <button type="button" onClick={copy} className={buttonClass("secondary")}>
          {copied ? "Copied" : "Copy address"}
        </button>
      </div>

      <div className="mt-6 min-h-[20px] space-y-2" aria-live="polite">
        {status ? (
          <p className="flex items-center gap-2.5 text-[13px] text-muted">
            <LiveDot on={status.on} />
            <span className={status.on ? "text-fg" : undefined}>{status.text}</span>
          </p>
        ) : null}
        {measured ? (
          <p className="font-mono text-[12px] text-muted">
            Last 7 days: first answer in {stats.medianFirstReplyS} s
            {stats.medianWriteUpS !== null ? ` · write-up in ${stats.medianWriteUpS} s` : ""} (medians,{" "}
            {stats.conversations} conversations)
          </p>
        ) : null}
      </div>
    </div>
  );
}
