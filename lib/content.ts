// Product copy. Every statement here is a claim a reviewer may check against the running
// product, so keep it matched to what the MVP does today. Anything not shipped yet carries a
// roadmap tag (`v1.5`, `v2.0`) and stays tagged until it ships.
// Keep sentences short and plain. Rewrite anything that doesn't sound like you.

import { site } from "./site";

export type RoadmapTag = "v1.5" | "v2.0";

/** The four stages, used on the home page (short) and /product (detailed). */
export const modules = [
  {
    step: "01",
    name: "Find",
    title: "Account discovery",
    short: "Pulls companies that match your market from public listings and search results, and removes duplicates.",
    points: [
      "You set the industry, location and size range.",
      "Duplicates are merged by domain, phone and address.",
      "Every field keeps the link it came from and the date it was collected.",
    ],
  },
  {
    step: "02",
    name: "Research",
    title: "Enrichment and scoring",
    short: "Gemini reads each company's website, notes what it runs on, and scores how well it fits.",
    points: [
      "Detects live chat, online booking, ad pixels, CRM and email tools.",
      "Email addresses are checked before they can be used.",
      "Each score comes with the reasons behind it.",
    ],
  },
  {
    step: "03",
    name: "Send",
    title: "Multi-inbox email",
    short: "Sends from your own inboxes with daily caps and warm-up, and pauses an inbox if bounces rise.",
    points: [
      "SPF, DKIM and DMARC are checked before an inbox can send.",
      "Emails go out in the recipient's working hours.",
      "A sequence stops as soon as someone replies.",
    ],
  },
  {
    step: "04",
    name: "Sort",
    title: "Reply handling",
    short: "Gemini labels every reply. Interested leads go to a person with the account notes attached.",
    points: [
      "Labels: interested, question, not now, not interested, out of office, unsubscribe.",
      "Unsubscribes are blocked across the whole workspace straight away.",
      "Out-of-office replies push the next email to the return date.",
    ],
  },
] as const;

export const architecture = {
  stages: [
    { key: "Collect", detail: "Scheduled jobs gather company data", services: ["Cloud Scheduler", "Cloud Run jobs", "Pub/Sub"] },
    { key: "Research", detail: "Gemini extracts signals and writes notes", services: ["Vertex AI", "Gemini"], model: true },
    { key: "Send", detail: "Rate-limited sending per inbox", services: ["Cloud Run", "Cloud Tasks"] },
    { key: "Sort", detail: "Gemini labels replies, hands off leads", services: ["Gemini", "Cloud Run"], model: true },
  ],
  dataPlane: "Cloud SQL for PostgreSQL",
  stack: [
    { layer: "Compute", value: "Cloud Run (services and jobs)" },
    { layer: "Database", value: "Cloud SQL for PostgreSQL" },
    { layer: "AI models", value: "Gemini on Vertex AI" },
    { layer: "Queues", value: "Pub/Sub, Cloud Tasks, Cloud Scheduler" },
    { layer: "Secrets", value: "Secret Manager" },
    { layer: "Monitoring", value: "Cloud Logging, Cloud Monitoring" },
  ],
  rules: [
    { title: "Sources on everything", body: "Every enriched value stores where it came from, so a claim can be checked in one click." },
    { title: "Checked model output", body: "Gemini output must match a schema before it is saved. If it doesn't, it is retried, then flagged." },
    { title: "No double sends", body: "Each email is a task with a unique key, so a retry can never send the same email twice." },
  ],
} as const;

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
    items: ["AI voice calls to qualify warm leads", "Two-way CRM sync", "Route replies to the right rep"],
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

// TODO: confirm every price and limit before launch. These are a starting point.
export const tiers: Tier[] = [
  {
    name: "Starter",
    price: "$149",
    cadence: "/ month",
    audience: "One person working one market.",
    headline: "2,000 accounts / month",
    cta: { label: "Request access", href: "/access/" },
    limits: [
      { label: "Researched accounts / month", value: "2,000" },
      { label: "Connected inboxes", value: "3" },
      { label: "Seats", value: "1" },
    ],
    features: [
      { label: "Discovery, research and scoring" },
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
    cta: { label: "Request access", href: "/access/" },
    featured: true,
    limits: [
      { label: "Researched accounts / month", value: "10,000" },
      { label: "Connected inboxes", value: "15" },
      { label: "Seats", value: "5" },
    ],
    features: [
      { label: "Everything in Starter" },
      { label: "Custom scoring rules" },
      { label: "Approve drafts before sending" },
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

export const pricingNotes = [
  {
    q: "What counts as a researched account?",
    a: "A company that has been found, checked and scored. Researching the same company again within 30 days doesn't count twice.",
  },
  {
    q: "Whose inboxes send the email?",
    a: "Yours. You connect mailboxes on your own domains. There is no per-email charge.",
  },
  {
    q: "What happens at the monthly limit?",
    a: "Research pauses until next month or until you change plan. Emails already scheduled still go out.",
  },
  {
    q: "Can I export my data?",
    a: "Yes, to CSV at any time, and for 30 days after you cancel.",
  },
] as const;
