"use client";

import { useEffect, useState } from "react";
import { CLIENTS_PER_WEEK } from "@/lib/content";
import { site } from "@/lib/site";

// The live count of new-client seats left this week, read from the app (redfox-app api/capacity).
// Each agent opens CLIENTS_PER_WEEK new client files a week, and the app enforces it, so the number
// is real. One request per page view, shared by every counter on the page. If the app can't be
// reached, the counters say what is always true ("a few new clients a week") instead of a number.

type Capacity = { weekStart: string; perWeek: number; agents: { name: string; market: string; seatsLeft: number }[] };

let request: Promise<Capacity | null> | null = null;
function load(): Promise<Capacity | null> {
  request ??= fetch(`${site.appUrl}/api/capacity`, { cache: "no-store" })
    .then((r) => (r.ok ? (r.json() as Promise<Capacity>) : null))
    .catch(() => null);
  return request;
}

function useCapacity(): Capacity | null {
  const [cap, setCap] = useState<Capacity | null>(null);
  useEffect(() => {
    let live = true;
    void load().then((c) => live && setCap(c));
    return () => {
      live = false;
    };
  }, []);
  return cap;
}

/** The hero line: seats left across all agents this week. */
export function SeatsTotal() {
  const cap = useCapacity();
  if (!cap || !cap.agents.length) return <>{CLIENTS_PER_WEEK} new clients a week per agent</>;
  const left = cap.agents.reduce((n, a) => n + a.seatsLeft, 0);
  return <>{left === 0 ? "This week's seats are taken" : `${left} new-client ${left === 1 ? "seat" : "seats"} left this week`}</>;
}

/** One agent's line under its name. */
export function SeatsFor({ agent }: { agent: string }) {
  const cap = useCapacity();
  const a = cap?.agents.find((x) => x.name.toLowerCase() === agent.toLowerCase());
  if (!a) return <>Taking new clients</>;
  if (a.seatsLeft === 0) return <>Full this week · next opens Monday</>;
  return <>{a.seatsLeft} of {cap?.perWeek ?? CLIENTS_PER_WEEK} seats left this week</>;
}
