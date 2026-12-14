// Product copy. Keep it matched to what the product does today (the app, redfox-app). Anything
// not shipped yet carries a roadmap tag (`v1.5`, `v2.0`) and stays tagged until it ships.
// Keep sentences short and plain. In Redfox's own voice it is an "agent", not an "AI agent".
//
// What Redfox is: a company of agents run through one assistant (HQ). Sales is the first team
// it runs, so `hqSteps` is how the product works and `modules` is what that sales team does.

import { site } from "./site";

export type RoadmapTag = "v1.5" | "v2.0";

/** One numbered step: used by the pinned story on the home page and the detail rows on /product. */
export type Step = {
  step: string;
  name: string;
  title: string;
  short: string;
  points: readonly string[];
};

/**
 * How HQ works, in four steps. Each number here is a constant in redfox-app: 4 at once and the
 * spare seat are DEFAULT_MAX and BOSS_LANE in runner/redfox-runner.mjs (8 is MOST_AT_ONCE).
 */
export const hqSteps: readonly Step[] = [
  {
    step: "01",
    name: "Talk",
    title: "One assistant",
    short: "You write to your assistant the way you would message a colleague: type, attach files or use the microphone.",
    points: [
      "Your messages go first. One seat is always kept free for them, however busy the team is.",
      "She keeps a notebook, so what you told her last week is still there.",
      "Pick a voice for her and she can read her answers aloud.",
    ],
  },
  {
    step: "02",
    name: "Hire",
    title: "A team built for the job",
    short: "Ask for a role and she hires it. Each person gets a desk, a job and only the tools that job needs.",
    points: [
      "Researcher, copywriter, developer, analyst, closer: any role you can describe.",
      "People report to a leader, and leaders report to the assistant.",
      "Pause someone, let them go or bring them back. Nothing is deleted.",
    ],
  },
  {
    step: "03",
    name: "Work",
    title: "Side by side",
    short: "The team works at the same time on your own computer: searching the web, reading sites, writing, and working in the folders you choose.",
    points: [
      "Four people work at once by default, eight at most.",
      "Each person keeps a notebook, so the next task starts from what the last one learned.",
      "A step that spends money or could wipe a disk always stops and waits for your yes.",
    ],
  },
  {
    step: "04",
    name: "Report",
    title: "One short update",
    short: "Finished work climbs the chain of command and reaches you as one combined update, with the decisions numbered.",
    points: [
      "A question goes to that person's leader first, then to the assistant, then to you.",
      "Approvals arrive as cards in the assistant's chat. A first email can also be approved by replying to a preview in your inbox.",
      "Say stop, and she stops one person or the whole team.",
    ],
  },
];

/** What the sales team does, used on the home page (short) and /product (detailed). */
export const modules: readonly Step[] = [
  {
    step: "01",
    name: "Find",
    title: "Company search",
    short: "An agent describes the market in a sentence. Redfox searches the web for real companies that match, keeps the ones with their own website, and removes duplicates.",
    points: [
      "The market and the location take one sentence.",
      "Duplicates are removed by website domain, against everything already on your list.",
      "Each search keeps the queries that were run and the pages that were used.",
    ],
  },
  {
    step: "02",
    name: "Research",
    title: "Research and scoring",
    short: "An agent reads each company's own website, writes down what it sells and how well it fits you, and saves the pages it used.",
    points: [
      "Each fit score comes with the reasons behind it and the risks.",
      "A contact address is saved only when the company publishes it on its own website. None are guessed.",
      "The page where the address appears is stored with it.",
    ],
  },
  {
    step: "03",
    name: "Send",
    title: "First email",
    short: "A closer writes the first email, and it goes out from your own inbox. By default it waits for your yes.",
    points: [
      "Approve it in chat, or reply “approve” to a preview that shows the email exactly as it will arrive.",
      "Or let the team send on its own. First emails then go through the sending queue and its limits.",
      "A company gets one first email, ever.",
    ],
  },
  {
    step: "04",
    name: "Sort",
    title: "Replies",
    short: "Gemini screens what comes back, so the team spends its time only on mail that needs an answer. The agent who owns the inbox writes the reply.",
    points: [
      "Answers wait for your yes by default, the same as first emails.",
      "Automatic replies and newsletters are set aside without an answer.",
      "A stop reply blocks that address across the whole workspace.",
    ],
  },
];

export const architecture = {
  // Left to right: where an order goes. `model` marks the stages that call Gemini on Vertex AI.
  // The agents' own thinking runs on the runner, not on Gemini: keep that distinction in the copy.
  stages: [
    { key: "HQ", detail: "Chat, task board and approvals", services: ["Cloud Run", "Gemini"], model: true },
    { key: "Runner", detail: "The agents think and work on your own computer", services: ["Your computer"] },
    { key: "Tools", detail: "Company search, inboxes, notes and voices", services: ["Cloud Run", "Gemini"], model: true },
    { key: "Sending", detail: "The queue, daily limits and pacing", services: ["Cloud Run", "Cloud Scheduler"] },
  ],
  dataPlane: "Cloud SQL for PostgreSQL",
  // `local: true` rows are part of the stack but not a cloud service, so the "Runs on" ticker skips them.
  stack: [
    { layer: "Compute", value: "Cloud Run" },
    { layer: "Database", value: "Cloud SQL for PostgreSQL" },
    { layer: "Platform models", value: "Gemini on Vertex AI" },
    { layer: "Agents", value: "A runner on your own computer", local: true },
    { layer: "Scheduling", value: "Cloud Scheduler" },
    { layer: "Secrets", value: "Secret Manager" },
    { layer: "Build and logs", value: "Cloud Build, Cloud Logging" },
  ],
  rules: [
    { title: "Sources on everything", body: "Every company record stores the pages it was researched from, and every search stores the queries and pages it used." },
    { title: "Checked model output", body: "Gemini output must match a schema and pass checks before it is saved. If it doesn't, it is retried, then flagged." },
    { title: "No double sends", body: "A send is recorded before the mail server is contacted, and a company can have one first email, so a retry can never send twice." },
    { title: "Access per task", body: "Each task gets a token that works for that task only, and an agent sees only the tools its job needs." },
    { title: "A guard on every step", body: "On your computer, every command and file change passes a guard first. Agents change files only in their own folders." },
  ],
} as const;

/** A rule shown with its number large above it. `figure` counts from `from` to `to`. */
export type Figure = {
  title: string;
  body: string;
  figure: { from: number; to: number; before: string; after: string; unit: string };
};

/**
 * How the boss stays in charge, shown on the home page. The numbers are constants in redfox-app:
 * 4 at once (DEFAULT_MAX, runner/redfox-runner.mjs), 30 people (MAX_TEAM, lib/agents/store.ts).
 * Change a figure only together with the sentence it comes from.
 */
export const controls: readonly Figure[] = [
  {
    title: "One chat",
    body: "You can message anyone, but you only have to talk to one. Questions, reports and approvals from the team reach you through your assistant.",
    figure: { from: 0, to: 1, before: "", after: "", unit: "person you have to talk to" },
  },
  {
    title: "Your messages go first",
    body: "Four people work at once by default, and one more seat is always kept free for your own messages.",
    figure: { from: 0, to: 4, before: "", after: "", unit: "agents working at once" },
  },
  {
    title: "Pause, let go, bring back",
    body: "A team holds up to 30 people. Anyone can be paused or let go, and brought back later. Nothing is deleted.",
    figure: { from: 0, to: 30, before: "", after: "", unit: "people on a team, at most" },
  },
  {
    title: "A sealed vault",
    body: "API keys are encrypted in a vault behind its own password. A saved key is never sent back to the browser or to an agent.",
    figure: { from: 0, to: 0, before: "", after: "", unit: "saved keys shown to agents" },
  },
];

/** What always waits for the boss, under the controls. Matches ALWAYS_ASK in redfox-app runner/guard.mjs. */
export const controlsNote =
  "A step that spends money or could wipe a disk always stops and waits for your yes. Changing the system and reading secrets wait too, unless you trust one person with them. Switch on “ask first” and deploys, pushes, installs and deletes wait as well.";

/**
 * Sending rules shown on the home page. Each one is enforced in the app; the full list is /sending-policy/.
 * The daily numbers are redfox-app lib/inbox-cap.ts (first level 8, default cap 20, MAX_CAP 30), and they
 * hold for first emails sent outside the queue too (lib/agents/mail-note.ts, since 15 Dec 2026).
 * `figure` is the number already stated in `body`. Change it only together with the sentence.
 */
export const sendingRules: readonly Figure[] = [
  {
    title: "One email per company",
    body: "Each company gets one first email, ever, whether you approve it or the team sends it.",
    figure: { from: 0, to: 1, before: "", after: "", unit: "first email per company" },
  },
  {
    title: "Published contacts only",
    body: "A prospect's address is saved only from the company's own website. None are guessed or bought.",
    figure: { from: 0, to: 0, before: "", after: "", unit: "addresses guessed or bought" },
  },
  {
    title: "A limit that ramps slowly",
    body: "A new inbox starts at 8 first emails a day and steps up each week to 20. Redfox sets the limit, it counts every first email whoever sends it, and it never goes above 30.",
    figure: { from: 8, to: 20, before: "8 → ", after: "", unit: "first emails a day, per inbox" },
  },
  {
    title: "Opt-outs are final",
    body: "A stop reply or a bounce blocks the address across the workspace. An inbox pauses if bounces pass 3%.",
    figure: { from: 0, to: 3, before: "", after: "%", unit: "bounces pause an inbox" },
  },
];

/**
 * Redfox Dynamics's own sales team on Redfox, read from the live Team screen on `asOf`. Shown on the
 * home page as the chain of command. First names and job titles only. Update it when the team changes.
 */
export const team = {
  asOf: "14 December 2026",
  assistant: { name: "Sam", role: "Assistant" },
  lead: { name: "Marcus", role: "Operations Lead" },
  markets: [
    { market: "United States", ops: "Jordan", leadGen: "Lena", closer: "Victor" },
    { market: "Canada", ops: "Camille", leadGen: "Etienne", closer: "Claire" },
    { market: "United Kingdom", ops: "Harriet", leadGen: "Sofia", closer: "Oliver" },
    { market: "Australia", ops: "Mitchell", leadGen: "Tahlia", closer: "Jack" },
  ],
} as const;

/**
 * Where Redfox stands, shown on the home page and at /roadmap/. There is no dated roadmap any more
 * (the founder's call, 15 Dec 2026): what gets built next changes too often to promise, and a date
 * we can't keep is a lie. `now` lists only what runs today. `open` lists what is honestly not
 * decided. Add a future item only when it is certain, and never with a date or a version number.
 */
export const status = {
  now: {
    label: "Running today",
    note: "Private alpha",
    items: [
      "An assistant who hires and runs the team",
      "Agents with web, files, an inbox and a voice",
      "Company search, research and first emails with approval",
    ],
  },
  open: {
    label: "Not decided yet",
    note: "No dates",
    items: [
      // While there are no prices (site.pricingLive), say so here too.
      ...(site.pricingLive ? [] : [{ title: "Prices", body: "Nothing is being sold yet, so we don't show any." }]),
      { title: "Release dates", body: "We don't know when Redfox opens to other companies, so we don't give a date." },
      { title: "What gets built next", body: "It changes with what we learn from running our own company on Redfox." },
    ],
  },
};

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
    `New inboxes warm up for ${site.managedSending.warmupDays} days, then start at 8 first emails a day and step up weekly.`,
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
