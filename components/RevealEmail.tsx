"use client";

import { useState } from "react";

// An email address kept away from scrapers, like YouTube's "View email address": the page holds
// only the address reversed and base64-encoded (lib/content.ts `team`), and it is decoded in the
// browser only when someone clicks. Until then there is no address and no mailto link in the HTML.

function decode(enc: string): string {
  try {
    return atob(enc).split("").reverse().join("");
  } catch {
    return "";
  }
}

export function RevealEmail({ enc, label = "Show email" }: { enc: string; label?: string }) {
  const [address, setAddress] = useState("");
  if (address) {
    return (
      <a href={`mailto:${address}`} className="font-mono text-[12px] text-fg underline decoration-line-strong underline-offset-4 [overflow-wrap:anywhere] hover:decoration-fg">
        {address}
      </a>
    );
  }
  return (
    <button
      type="button"
      onClick={() => setAddress(decode(enc))}
      className="rounded-full border border-line-strong px-2.5 py-1 font-mono text-[11px] text-muted transition-colors hover:border-fg/40 hover:text-fg"
    >
      {label}
    </button>
  );
}
