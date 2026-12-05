// Product copy and structured content. Every statement here is a claim a reviewer may check
// against the running product, so keep it matched to what the MVP does today. Anything not
// shipped yet carries a roadmap tag (`v1.5`, `v2.0`) and must stay tagged until it ships.

import { site } from "./site";

export type RoadmapTag = "v1.5" | "v2.0";

export const modules = [
  {
    code: "MOD-01",
    key: "RECON",
    title: "Account reconnaissance & lead discovery",
    summary:
      "Builds the account list for a target market from public business data, so nobody on your team is copying rows out of directories.",
    points: [
      "Input is a vertical, a geography and firmographic filters: headcount band, review count range, has a website or not.",
      "Collects businesses from public listings, search results and company websites, then de-duplicates by domain and normalized phone and address.",
      "Records each company's search position for your target keywords, so you can see who already wins inbound and who doesn't.",
    ],
    output: "One record per account. Every field keeps its source URL and retrieval time.",
  },
  {
    code: "MOD-02",
    key: "ENRICH",
    title: "Signal-based enrichment & qualification",
    summary:
      "Reads each company's website, records what is actually there, and scores the account against your rubric.",
    points: [
      "Detects live chat, online booking, ad pixels, analytics, CRM and email tooling, social profiles and contact forms.",
      "Finds decision-makers from public pages. Email addresses are checked for syntax, MX record and mailbox before they can enter a sequence.",
      "Scores every account on a weighted rubric (seven factors by default, editable) and stores the reason behind each score.",
      "Gemini writes a short account brief from the collected evidence. Each line of the brief links to the page it came from.",
    ],
    output: "Fit score, score breakdown, verified contacts and an account brief.",
  },
  {
    code: "MOD-03",
    key: "SEND",
    title: "Multi-inbox outbound orchestration & deliverability controls",
    summary:
      "Spreads sending across several mailboxes and enforces the limits that keep them out of spam folders.",
    points: [
      "Per-inbox daily caps, a gradual ramp for new inboxes, and send windows in the recipient's time zone.",
      "Pre-flight DNS check: SPF, DKIM and DMARC must pass before an inbox is allowed to send.",
      "An inbox pauses automatically when its bounce or complaint rate crosses a threshold. A sequence stops the moment the contact replies.",
      "First lines are written per account from the brief. Drafts can be routed to an approval queue before anything is sent.",
    ],
    output: "Scheduled, rate-limited sends with a full event log per contact.",
  },
  {
    code: "MOD-04",
    key: "TRIAGE",
    title: "Reply classification & human handoff",
    summary:
      "Reads every reply, sorts it, and puts the ones that matter in front of a person with the context attached.",
    points: [
      "Gemini labels each reply: interested, question, referral, not now, not interested, out of office, unsubscribe or bounce.",
      "Unsubscribes and hard bounces are suppressed across every sequence in the workspace immediately.",
      "Out-of-office replies move the next step to the contact's return date.",
      "Interested replies become a handoff: the thread, the account brief and the score go to the assigned rep by email or webhook.",
    ],
    output: "A short queue of conversations for a human to take over.",
  },
] as const;

export const architecture = {
  stages: [
    {
      n: "01",
      key: "INGEST",
      title: "Data ingestion",
      detail:
        "Scheduled jobs collect listings, search results and company pages for each target market. Work is fanned out through a queue, one message per account.",
      services: ["Cloud Scheduler", "Cloud Run jobs", "Pub/Sub"],
    },
    {
      n: "02",
      key: "RESEARCH",
      title: "Account research & personalization",
      detail:
        "Gemini extracts structured signals from raw pages, writes the account brief and drafts first lines. Every model output is validated against a JSON schema before it is stored.",
      services: ["Vertex AI", "Gemini", "Cloud Run"],
      model: true,
    },
    {
      n: "03",
      key: "EXECUTE",
      title: "Multi-inbox execution",
      detail:
        "Each send is a task with a unique key, so a retry never sends twice. Per-inbox rate limits, send windows and bounce monitors are enforced here.",
      services: ["Cloud Run", "Cloud Tasks"],
    },
    {
      n: "04",
      key: "HANDOFF",
      title: "Classification & human handoff",
      detail:
        "Incoming replies are classified by Gemini, suppressions are applied, and qualified conversations are handed to a rep with the account context.",
      services: ["Gemini", "Cloud Run", "Webhooks"],
      model: true,
    },
  ],
  dataPlane: {
    label: "Cloud SQL for PostgreSQL",
    detail: "accounts · contacts · signals · scores · sequences · send events · replies",
  },
  stack: [
    { layer: "Compute", value: "Cloud Run (services and jobs)" },
    { layer: "Database", value: "Cloud SQL for PostgreSQL" },
    { layer: "Models", value: "Gemini on Vertex AI" },
    { layer: "Queues & scheduling", value: "Pub/Sub, Cloud Tasks, Cloud Scheduler" },
    { layer: "Secrets", value: "Secret Manager (mailbox OAuth tokens, API keys)" },
    { layer: "Observability", value: "Cloud Logging, Cloud Monitoring" },
  ],
  rules: [
    {
      title: "Evidence on every field",
      body: "Each enriched value stores the URL it came from and when it was fetched. A rep can check any claim in a brief in one click.",
    },
    {
      title: "No silent model failures",
      body: "Model output that fails schema validation is retried once, then flagged for review. It is never written to the record as-is.",
    },
    {
      title: "Idempotent sending",
      body: "Every sequence step has a unique task key. Retries, restarts and duplicate events cannot produce a second email.",
    },
  ],
} as const;

export const roadmap = [
  {
    phase: "NOW",
    version: "v1.0",
    target: "Q4 2026",
    status: "Live",
    title: "MVP: reconnaissance + multi-inbox email",
    items: [
      "Account reconnaissance and lead discovery by vertical and geography",
      "Signal-based enrichment, contact verification and rubric scoring",
      "Multi-inbox cold email with caps, ramp-up, send windows and auto-pause",
      "Reply classification with email and webhook handoff",
    ],
  },
  {
    phase: "NEXT",
    version: "v1.5",
    target: "Q1 2027",
    status: "In development",
    title: "Voice qualification + CRM sync",
    items: [
      "AI voice SDR that runs short qualification calls on inbound and warm leads",
      "Two-way CRM sync for contacts, activities and deal stage",
      "Reply-sentiment routing to the right rep or queue",
    ],
  },
  {
    phase: "LATER",
    version: "v2.0",
    target: "Q2 2027",
    status: "Planned",
    title: "Deal prep + enterprise workspaces",
    items: [
      "Multi-tenant enterprise workspaces with roles, SSO and an audit log",
      "Autonomous deal prep: meeting briefs assembled from the full account history",
      "Account-based campaign optimization across segments",
      "Public REST API and outbound webhooks",
    ],
  },
] as const;

export type Tier = {
  name: string;
  price: string;
  cadence: string;
  audience: string;
  cta: { label: string; href: string };
  limits: { label: string; value: string }[];
  features: { label: string; tag?: RoadmapTag }[];
  featured?: boolean;
};

// TODO: confirm every price and limit below before launch. These are a starting point,
// not numbers the business has committed to.
export const tiers: Tier[] = [
  {
    name: "Starter",
    price: "$149",
    cadence: "per month",
    audience: "One founder or SDR working a single market.",
    cta: { label: "Request sandbox access", href: "/#early-access" },
    limits: [
      { label: "Enriched accounts / month", value: "2,000" },
      { label: "Connected inboxes", value: "3" },
      { label: "Seats", value: "1" },
      { label: "Workspaces", value: "1" },
    ],
    features: [
      { label: "Reconnaissance and enrichment" },
      { label: "Default seven-factor scoring rubric" },
      { label: "Multi-inbox sequences with deliverability controls" },
      { label: "Reply classification and email handoff" },
    ],
  },
  {
    name: "Growth",
    price: "$449",
    cadence: "per month",
    audience: "A small sales team running several segments at once.",
    cta: { label: "Request sandbox access", href: "/#early-access" },
    featured: true,
    limits: [
      { label: "Enriched accounts / month", value: "10,000" },
      { label: "Connected inboxes", value: "15" },
      { label: "Seats", value: "5" },
      { label: "Workspaces", value: "3" },
    ],
    features: [
      { label: "Everything in Starter" },
      { label: "Custom scoring rubrics" },
      { label: "Approval queue for drafts" },
      { label: "Webhook handoff" },
      { label: "Two-way CRM sync", tag: "v1.5" },
    ],
  },
  {
    name: "Enterprise",
    price: "Custom",
    cadence: "annual contract",
    audience: "Revenue teams that need volume, controls and an integration path.",
    cta: { label: "Talk to us", href: `mailto:${site.email}?subject=Redfox%20Enterprise` },
    limits: [
      { label: "Enriched accounts / month", value: "Contracted" },
      { label: "Connected inboxes", value: "Contracted" },
      { label: "Seats", value: "Unlimited" },
      { label: "Workspaces", value: "Unlimited" },
    ],
    features: [
      { label: "Everything in Growth" },
      { label: "Data processing agreement" },
      { label: "Voice SDR qualification", tag: "v1.5" },
      { label: "Roles, SSO and audit log", tag: "v2.0" },
      { label: "REST API access", tag: "v2.0" },
    ],
  },
];

export const pricingNotes = [
  {
    q: "What counts as an enriched account?",
    a: "A company that has been through reconnaissance and enrichment: signals collected, contacts found and verified, score calculated. Re-enriching the same account within 30 days does not count again.",
  },
  {
    q: "Whose inboxes send the email?",
    a: "Yours. You connect mailboxes on your own domains and Redfox schedules sending across them. Inboxes count against your plan while they are connected.",
  },
  {
    q: "What happens at the monthly limit?",
    a: "Enrichment pauses until the next billing cycle or until you change plan. Sequences that are already running keep sending.",
  },
  {
    q: "Can I leave with my data?",
    a: "Yes. Accounts, contacts, scores and send history export to CSV at any time, including for 30 days after you cancel.",
  },
] as const;
