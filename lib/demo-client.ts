import { site } from "./site";

/**
 * The live demo: visitors email Sam, an AI agent running on Redfox, and Sam answers from the app
 * (redfox-app, lib/demo.ts). This static site only shows Sam's address, wakes Sam when someone is
 * about to write, and reads Sam's measured numbers. Nothing personal is sent from the page.
 */

export const SAM_EMAIL = "sam@redfoxdynamics.tech";
const SUBJECT = "Hi Sam";
/** A starter body, so a visitor who just presses Send still says something Sam can answer. */
const BODY = "Hi Sam,\n\n";

/** The app's public demo endpoints. Override with NEXT_PUBLIC_DEMO_API for local testing. */
const DEMO_API = (process.env.NEXT_PUBLIC_DEMO_API || site.appUrl).replace(/\/$/, "");

export const samLinks = {
  mailto: `mailto:${SAM_EMAIL}?subject=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(BODY)}`,
  gmail: `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(SAM_EMAIL)}&su=${encodeURIComponent(SUBJECT)}&body=${encodeURIComponent(BODY)}`,
};

export type DemoStats = {
  open: boolean;
  watching: boolean;
  conversations: number;
  medianFirstReplyS: number | null;
  medianWriteUpS: number | null;
};

/** Tells Sam someone is about to write, so the inbox is watched closely for a few minutes. Fire and forget. */
export function wakeSam() {
  const url = `${DEMO_API}/api/demo/wake`;
  try {
    if (navigator.sendBeacon?.(url)) return;
  } catch {
    // fall through to fetch
  }
  fetch(url, { method: "POST", mode: "no-cors", keepalive: true }).catch(() => {});
}

export async function fetchDemoStats(signal?: AbortSignal): Promise<DemoStats | null> {
  try {
    const res = await fetch(`${DEMO_API}/api/demo/stats`, { credentials: "omit", signal });
    if (!res.ok) return null;
    return (await res.json()) as DemoStats;
  } catch {
    return null;
  }
}
