// Product copy. Keep it matched to what the product does today (the app, redfox-app). Anything
// not shipped yet carries a roadmap tag (`v1.5`, `v2.0`) and stays tagged until it ships.
// Keep sentences short and plain. In Redfox's own voice it is an "agent", not an "AI agent".
//
// What Redfox sells (from 16 Dec 2026, the founder's call): held quote appointments for Australian
// commercial solar installers (30 to 100 kW rooftops). One installer per city, starting with one
// city (site.firstCity). The agents find unpanelled warehouses and factories in the installer's
// postcodes, reach the decision-makers under Australian rules (redfox-app lib/au-rules.ts), book a
// quote meeting and check it was held. The first held appointment is free; after that the installer
// pays per held appointment, at a price agreed on a call (never on the site). The old offer ($5 per
// hot lead, client files) is retired from the site; client files live on as each installer's proof page.
//
// `hqSteps`, `modules`, `controls`, `controlsNote` and `sendingRules` describe HQ, the app Redfox
// runs on. They are not on the site since the switch to lead agents; keep them true if reused.

import { site } from "./site";

export type RoadmapTag = "v1.5" | "v2.0";

/** One numbered step: used by the step cards on the home page and the detail rows on /product. */
export type Step = {
  step: string;
  name: string;
  title: string;
  short: string;
  points: readonly string[];
};

/**
 * The offer, in four steps (from 16 Dec 2026, the founder's call): Redfox books held quote
 * appointments for Australian commercial solar installers. One installer per city; the first held
 * appointment is free, then the installer pays per held appointment (price agreed on a call, never
 * on the site). The rules behind each step are in redfox-app lib/au-rules.ts and lib/territories.ts.
 */
export const rentSteps: readonly Step[] = [
  {
    step: "01",
    name: "Claim",
    title: "Claim your city",
    short: "One installer per city. Your postcodes are locked to you, so we never book the same roofs for a competitor.",
    points: [
      "For installers doing 30 to 100 kW commercial rooftops.",
      "You set the postcodes you serve and the calendar your rep works from.",
      "Your city stays yours while invoices are paid.",
    ],
  },
  {
    step: "02",
    name: "Find",
    title: "We find the roofs",
    short: "Our agents find unpanelled warehouses, factories and industrial sites in your postcodes, and the people who decide.",
    points: [
      "Owners, managing directors, operations and facilities managers.",
      "Buildings they own, or lease long term with the landlord's consent.",
      "Power bills of AUD $1,000 a month or more.",
    ],
  },
  {
    step: "03",
    name: "Book",
    title: "We book and check",
    short: "We book a quote meeting in your calendar and check four things before it counts: the decision-maker, the site and the bill, their intent to get a quote, and that they turned up.",
    points: [
      "A confirmation the day before, in the prospect's own email thread.",
      "A no-show you flag from your client file is replaced free.",
      "Every booking comes with its proof: their bill and the record of the conversation.",
    ],
  },
  {
    step: "04",
    name: "Pay",
    title: "Pay for held meetings",
    short: "Your first held appointment is free. After that you pay only when a qualified decision-maker actually attends.",
    points: [
      "Invoiced weekly, on Fridays.",
      "24 hours to flag a meeting that wasn't qualified.",
      "No-shows and bad fits are replaced free. No volume lock-in.",
    ],
  },
];

/** What counts. "Held" is the only thing billed (redfox-app Phase 2: the appointment record). */
export const leadKinds = [
  {
    name: "Held",
    window: "The only thing you pay for",
    body: "A qualified decision-maker attended your quote call or site meeting.",
  },
  {
    name: "Qualified",
    window: "Checked before it's booked",
    body: "An owner, MD, operations or facilities manager; a building they own or lease long term with consent; an unpanelled roof in your postcodes; a power bill of AUD $1,000 or more a month, provided.",
  },
  {
    name: "Not billable",
    window: "Replaced free",
    body: "A no-show, or a meeting you flag within 24 hours as not qualified. You get a free replacement, never a bill.",
  },
] as const;

/** The rules every agent works under: Australian law and Redfox's own, enforced in redfox-app lib/au-rules.ts. */
export const leadRules = [
  { title: "One installer per city", body: "Your postcodes are locked to you. We never book the same buildings for anyone else." },
  { title: "Business lines only", body: "We call business landlines and 1300 or 1800 numbers. Mobiles only after a Do Not Call Register check." },
  { title: "Calling hours", body: "Weekdays 9am to 8pm and Saturdays 9am to 5pm, their time. Never Sundays or public holidays." },
  { title: "It says who it is", body: "Every call and email says it's an AI assistant from Redfox, on your behalf, and why it's getting in touch." },
  { title: "A real way out", body: "Every email names who sent it and has a free way to opt out, honoured straight away." },
  { title: "Proof for every meeting", body: "You see what's behind each booking in your client file: the conversation, the bill and whether it's billable." },
] as const;

/** How paying works. No prices on the site (the founder's call, 16 Dec 2026): the price is agreed on a call. */
export const quotaPricing = {
  lede: "Your first held appointment is free. After that you pay a set price for each held appointment, agreed with you before you start. Bookings that don't happen cost nothing.",
  points: [
    { title: "First one free", body: "Proof before you pay: one held appointment, free, in return for honest feedback on it." },
    { title: "Pay per held appointment", body: "Only when a qualified decision-maker attends. Invoiced weekly, on Fridays." },
    { title: "Replacements, not refunds", body: "A no-show, or a bad fit you flag within 24 hours, is replaced free." },
  ],
} as const;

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
    { key: "HQ", detail: "Each agent's brief, its tasks and its notes", services: ["Cloud Run", "Gemini"], model: true },
    { key: "Runner", detail: "The agents think and work on Redfox's own runner", services: ["Redfox runner"] },
    { key: "Tools", detail: "Company search, web pages and the lead records", services: ["Cloud Run", "Gemini"], model: true },
    { key: "Leads", detail: "Every lead saved with its sources and dates", services: ["Cloud SQL"] },
  ],
  dataPlane: "Cloud SQL for PostgreSQL",
  // `local: true` rows are part of the stack but not a cloud service, so the "Runs on" ticker skips them.
  stack: [
    { layer: "Compute", value: "Cloud Run" },
    { layer: "Database", value: "Cloud SQL for PostgreSQL" },
    { layer: "Platform models", value: "Gemini on Vertex AI" },
    { layer: "Agents", value: "Redfox's own runner", local: true },
    { layer: "Scheduling", value: "Cloud Scheduler" },
    { layer: "Secrets", value: "Secret Manager" },
    { layer: "Build and logs", value: "Cloud Build, Cloud Logging" },
  ],
  rules: [
    { title: "Sources on everything", body: "Every company record stores the pages it was researched from, and every search stores the queries and pages it used." },
    { title: "Checked model output", body: "Gemini output must match a schema and pass checks before it is saved. If it doesn't, it is retried, then flagged." },
    { title: "No duplicates", body: "A company is stored once, by its website's domain, so a lead found twice is updated, not counted again." },
    { title: "Access per task", body: "Each task gets a token that works for that task only, and an agent sees only the tools its job needs." },
    { title: "A guard on every step", body: "On the runner, every command and file change passes a guard first. A step that spends money or could wipe a disk waits for a person." },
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
 * The team on the home page, read from the live Team screen on `asOf` (the agents are titled
 * "Agent" there). One agent per market; every agent takes every customer, and each opens five new
 * client files a week (the live seat count is components/Seats.tsx, from the app). First names only.
 *
 * `face` is a picture in /public: the founder's channel avatar, Sam's portrait, each agent's HQ
 * portrait. `mail` is an inbox reversed and base64-encoded, so the address never sits in the page
 * as plain text; the visitor clicks to show it (components/RevealEmail.tsx). To encode one:
 *   node -e "console.log(Buffer.from('name@domain'.split('').reverse().join('')).toString('base64'))"
 */
export const team = {
  asOf: "16 December 2026",
  founder: { face: "/social/youtube.jpg", mail: "aGNldC5zY2ltYW55ZHhvZmRlckByZWRudW9m" },
  assistant: { name: "Sam", role: "Assistant", face: "/sam/sam-256.webp", mail: "aGNldC5zY2ltYW55ZHhvZmRlckBtYXM=" },
  // All four work Australian commercial solar, each running a patch of Melbourne end to end
  // (the founder's call, 16 Dec 2026: no split jobs). `market` is the patch.
  markets: [
    { market: "Dandenong", agent: "Victor", face: "/agents/victor.webp", mail: "bW9jLndlcmN4b2ZkZXJAcm90Y2l2", role: "Dandenong South and Dandenong" },
    { market: "Bayside industrial", agent: "Claire", face: "/agents/claire.webp", mail: "bW9jLndlcmN4b2ZkZXJAZXJpYWxj", role: "Braeside, Moorabbin, Heatherton, Carrum Downs" },
    { market: "Outer east", agent: "Oliver", face: "/agents/oliver.webp", mail: "bW9jLmRhdXFzeG9mZGVyQHJldmlsbw==", role: "Knoxfield, Scoresby, Hallam, Bayswater" },
    { market: "North", agent: "Jack", face: "/agents/jack.webp", mail: "bW9jLmRhdXFzeG9mZGVyQGtjYWo=", role: "Campbellfield, Thomastown, Keilor Park, Tullamarine" },
  ],
} as const;

/** New client files each agent opens a week. Same as CLIENTS_PER_WEEK in redfox-app lib/client-rules.ts. */
export const CLIENTS_PER_WEEK = 5;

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
      "Four agents on Australian commercial solar",
      "One installer per city, starting with one city",
      "First held appointment free, then pay per held appointment",
    ],
  },
  open: {
    label: "Not decided yet",
    note: "No dates",
    items: [
      { title: "More cities", body: "We open the next city only once the first one works. We won't give a date before we know." },
      { title: "Bigger systems", body: "30 to 100 kW rooftops today. Larger commercial systems come later, if installers ask for them." },
      { title: "What gets built next", body: "It changes with what we learn from the first installers." },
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
