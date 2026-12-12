// Product copy. Keep it matched to what the product does today. Anything not shipped yet
// carries a roadmap tag (`v1.5`, `v2.0`) and stays tagged until it ships.
// Keep sentences short and plain.

import { site } from "./site";

export type RoadmapTag = "v1.5" | "v2.0";

/** The four stages, used on the home page (short) and /product (detailed). */
export const modules = [
  {
    step: "01",
    name: "Find",
    title: "Account discovery",
    short: "Searches the web for real companies that match your market, keeps the ones with their own website, and removes duplicates.",
    points: [
      "You describe the market and the location in a sentence.",
      "Duplicates are removed by website domain, against everything already on your list.",
      "Each search keeps the queries that were run and the pages that were used.",
    ],
  },
  {
    step: "02",
    name: "Research",
    title: "Research and scoring",
    short: "Gemini reads each company's website, scores how well it fits your ideal customer, and drafts a first email.",
    points: [
      "It uses only what is on the company's own pages, and saves the pages it read as sources.",
      "It collects the contact addresses the company publishes. None are guessed.",
      "Each score comes with the reasons behind it and the risks.",
    ],
  },
  {
    step: "03",
    name: "Send",
    title: "Multi-inbox email",
    short: site.managedSending.live
      ? "Sends first emails from your own inboxes, or from ready-to-send Google Workspace inboxes you add in a few clicks, with the domain and DNS setup done for you. Daily caps ramp up, and an inbox pauses if bounces rise."
      : "Sends first emails from your own inboxes, with daily caps that ramp up, and pauses an inbox if bounces rise.",
    points: [
      "Approve every first email yourself (the default), or let your agents send on their own.",
      "Emails go out inside your send window, at uneven gaps, and never twice to the same account.",
      "Every first email says how to opt out.",
    ],
  },
  {
    step: "04",
    name: "Sort",
    title: "Reply handling",
    short: "Gemini labels every reply and drafts an answer, with the account notes attached. You send it, or let your agents answer for you.",
    points: [
      "Labels: interested, question, objection, not interested, wrong person, out of office, unsubscribe.",
      "Unsubscribes are blocked across the whole workspace straight away, and never get a reply.",
      "Answers wait as drafts by default. Automatic answers are off unless you switch them on.",
    ],
  },
] as const;

export const architecture = {
  stages: [
    { key: "Find", detail: "Live web search builds the account list", services: ["Cloud Run", "Gemini"], model: true },
    { key: "Research", detail: "Gemini reads each site and writes notes", services: ["Vertex AI", "Gemini"], model: true },
    { key: "Send", detail: "Paced sending per inbox, every 15 minutes", services: ["Cloud Run", "Cloud Scheduler"] },
    { key: "Sort", detail: "Gemini labels replies and drafts answers", services: ["Gemini", "Cloud Run"], model: true },
  ],
  dataPlane: "Cloud SQL for PostgreSQL",
  stack: [
    { layer: "Compute", value: "Cloud Run" },
    { layer: "Database", value: "Cloud SQL for PostgreSQL" },
    { layer: "AI models", value: "Gemini on Vertex AI" },
    { layer: "Fit ranking", value: "Agent Search Ranking API" },
    { layer: "Scheduling", value: "Cloud Scheduler" },
    { layer: "Secrets", value: "Secret Manager" },
    { layer: "Build and logs", value: "Cloud Build, Cloud Logging" },
  ],
  rules: [
    { title: "Sources on everything", body: "Every account stores the pages it was researched from, and every search stores the queries and pages it used." },
    { title: "Checked model output", body: "Gemini output must match a schema and pass checks before it is saved. If it doesn't, it is retried, then flagged." },
    { title: "No double sends", body: "A send is recorded before the mail server is contacted, and an account can have one first email, so a retry can never send twice." },
  ],
} as const;

/**
 * Sending rules shown on the home page. Each one is enforced in the app; the full list is /sending-policy/.
 * `figure` is the number already stated in `body`, shown large above the rule (it counts from
 * `from` to `to`). Change it only together with the sentence it comes from.
 */
export const sendingRules = [
  {
    title: "One email per company",
    body: "Each company gets one first email, ever, whether you approve it or your agents send it.",
    figure: { from: 0, to: 1, before: "", after: "", unit: "first email per company" },
  },
  {
    title: "Published contacts only",
    body: "Addresses come from the company's own website. None are guessed or bought.",
    figure: { from: 0, to: 0, before: "", after: "", unit: "addresses guessed or bought" },
  },
  {
    title: "Ramped, capped sending",
    body: "A new inbox starts at 10 emails a day and steps up over three weeks. No inbox goes above 50.",
    figure: { from: 10, to: 50, before: "10 → ", after: "", unit: "emails a day, per inbox" },
  },
  {
    title: "Opt-outs are final",
    body: "A stop reply or a bounce blocks the address across the workspace. An inbox pauses if bounces pass 3%.",
    figure: { from: 0, to: 3, before: "", after: "%", unit: "bounces pause an inbox" },
  },
] as const;

export const roadmap = [
  {
    phase: "Now",
    version: "v1.0",
    target: "Q4 2026",
    status: "Live",
    title: "Discovery, research and email",
    items: ["Account discovery and scoring", "Multi-inbox email with safety limits", "Reply labels and handoff"],
  },
  {
    phase: "Next",
    version: "v1.5",
    target: "Q1 2027",
    status: "In development",
    title: "Voice and CRM",
    items: ["AI voice calls, only to leads who replied and asked for one", "Two-way CRM sync", "Route replies to the right rep"],
  },
  {
    phase: "Later",
    version: "v2.0",
    target: "Q2 2027",
    status: "Planned",
    title: "Teams and API",
    items: ["Team workspaces with roles and SSO", "Meeting prep notes from account history", "Public API and webhooks"],
  },
] as const;

export type Tier = {
  name: string;
  price: string;
  cadence: string;
  audience: string;
  headline: string;
  cta: { label: string; href: string };
  limits: { label: string; value: string }[];
  features: { label: string; tag?: RoadmapTag }[];
  featured?: boolean;
};

// Checked against the market in Dec 2026: senders $37-97/mo, enrichment ~$170+/mo,
// AI SDR tools $250-660+/mo. Starter undercuts a sender + enrichment stack.
export const tiers: Tier[] = [
  {
    name: "Starter",
    price: "$149",
    cadence: "/ month",
    audience: "One person working one market.",
    headline: "2,000 accounts / month",
    cta: { label: "Join the waitlist", href: site.trialUrl },
    limits: [
      { label: "Researched accounts / month", value: "2,000" },
      { label: "Connected inboxes", value: "3" },
      { label: "Seats", value: "1" },
    ],
    features: [
      { label: "Discovery, research and scoring" },
      { label: "Approve every email, or let agents send" },
      { label: "Multi-inbox email with safety limits" },
      { label: "Reply labels and email handoff" },
    ],
  },
  {
    name: "Growth",
    price: "$449",
    cadence: "/ month",
    audience: "A small team working several markets.",
    headline: "10,000 accounts / month",
    cta: { label: "Join the waitlist", href: site.trialUrl },
    featured: true,
    limits: [
      { label: "Researched accounts / month", value: "10,000" },
      { label: "Connected inboxes", value: "15" },
      { label: "Seats", value: "5" },
    ],
    features: [
      { label: "Everything in Starter" },
      { label: "Custom scoring rules" },
      { label: "Two-way CRM sync", tag: "v1.5" },
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    cadence: "",
    audience: "Larger teams that need volume and controls.",
    headline: "Volume by contract",
    cta: { label: "Contact us", href: `mailto:${site.email}?subject=Redfox%20Enterprise` },
    limits: [
      { label: "Researched accounts / month", value: "Contract" },
      { label: "Connected inboxes", value: "Contract" },
      { label: "Seats", value: "Unlimited" },
    ],
    features: [
      { label: "Everything in Growth" },
      { label: "Data processing agreement" },
      { label: "Roles, SSO and audit log", tag: "v2.0" },
      { label: "API access", tag: "v2.0" },
    ],
  },
];

/** The optional add-on under the plans on /pricing. Price and pack size live in lib/site.ts. */
export const managedSending = {
  name: "Managed Sending Infrastructure",
  price: `$${site.managedSending.price}`,
  cadence: "/ month per pack",
  summary:
    "Ready-to-send inboxes without buying domains or touching DNS. Pick a domain, name the senders, pay, and Redfox does the rest.",
  includes: [
    `1 new ${site.managedSending.endings} sending domain, kept apart from your main one`,
    `${site.managedSending.inboxesPerPack} Google Workspace inboxes on it`,
    "SPF, DKIM and DMARC set up automatically",
    "Connected to Redfox's sending queue with the same warm-up, daily caps and bounce pause",
  ],
  notes: [
    "Bringing your own inboxes stays included on every plan, at $0 extra.",
    `New inboxes warm up for ${site.managedSending.warmupDays} days, then start at 10 emails a day and step up weekly.`,
    "Pack inboxes count toward your plan's inbox limit: 3 on Starter, 15 on Growth.",
    "Redfox buys the domain only after your payment goes through. Pack payments are final and non-refundable: cancelling stops the next payment.",
  ],
} as const;

export const pricingNotes = [
  {
    q: "Can I try it for free?",
    a: "Not yet. Redfox is in private alpha while the next version is built, so new accounts are closed for now. Join the waitlist and you'll hear first when it opens.",
  },
  {
    q: "How do I pay?",
    a: "Monthly through PayPal, by card or PayPal balance. Cancel any time from the Billing page in the app; you keep access to the end of the month you paid for.",
  },
  {
    q: "What counts as a researched account?",
    a: "A company that has been found, checked and scored. Researching the same company again within 30 days doesn't count twice.",
  },
  ...(site.managedSending.live
    ? [
      {
        q: "Whose inboxes send the email?",
        a: `Your choice. Connect mailboxes on your own domains at no extra cost, or add Managed Sending Infrastructure and Redfox buys a sending domain with ${site.managedSending.inboxesPerPack} Google Workspace inboxes for you, sets them up and connects them. There is no per-email charge either way.`,
      },
      {
        q: "Can I get a refund on a sending pack?",
        a: "No. Redfox buys the domain and inboxes as soon as your payment goes through, so pack payments are final, including part months. Cancelling stops the next payment; the inboxes keep working to the end of the month you paid for, then they are closed.",
      },
      ]
    : [
        {
          q: "Whose inboxes send the email?",
          a: "Yours. You connect mailboxes on your own domains. There is no per-email charge.",
        },
      ]),
  {
    q: "What happens at the monthly limit?",
    a: "Research pauses until next month or until you change plan. Emails already scheduled still go out.",
  },
  {
    q: "Can I export my data?",
    a: "Yes, to CSV at any time, and for 30 days after you cancel.",
  },
] as const;
