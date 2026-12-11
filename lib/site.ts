// Facts about the company that appear across the site. Edit here, not in the pages.
//
// Optional fields left empty are not rendered: the part of the page that depends on them is
// simply left out, so the site never shows placeholder text.

export const site = {
  name: "Redfox Dynamics",
  productName: "Redfox",
  domain: "redfoxdynamics.tech",
  url: "https://redfoxdynamics.tech",
  email: "founder@redfoxdynamics.tech",
  founded: "2026",
  // Company Page on LinkedIn.
  linkedin: "https://www.linkedin.com/company/redfox-dynamics/",
  // Company channel on YouTube (a separate channel from the founder's own, listed below).
  youtube: "https://www.youtube.com/@redfox-dynamics",
  // "Fog of War", the film about what Redfox does. It plays on the home page, just above the
  // live demo (components/FilmEmbed.tsx). The video must be Public or Unlisted on YouTube to play
  // there. Leave youtubeId empty to take the film off the page.
  // live: false keeps the film section off the page until the film is public on YouTube (Sun 13 Dec,
  // 23:00 PHT) and Z says to show it.
  film: { title: "Fog of War", youtubeId: "ft3VGQXEwj0", length: "72 seconds", live: false },

  // Private alpha (from 12 Dec 2026): sign-ups are closed and the buttons that said "Try it free" join
  // the waitlist instead. The waitlist is stored by the app (redfox-app app/api/waitlist).
  alpha: true,
  waitlistUrl: "/#waitlist",
  waitlistApi: "https://app.redfoxdynamics.tech/api/waitlist",
  // Sam, the live demo, is paused during the private alpha (DEMO_OPEN=0 on the app).
  demoLive: false,

  tagline: "Find, research and email your next B2B customers.",
  description:
    "Redfox is B2B outbound software. It builds a list of companies in your market, reads each company's website with Gemini, emails them from your own inboxes at a safe pace, and flags the replies that need a person.",

  // TODO: registered business name, if different from "Redfox Dynamics". Shown on /about and legal pages.
  legalName: "",
  // Shown on /about and in the privacy policy contact line.
  // Country only, by choice: no city on public pages.
  location: "Philippines",
  // Jurisdiction named in the Terms' governing-law clause.
  governingLaw: "the Republic of the Philippines",
  // Funding stage, shown on /about.
  stage: "Bootstrapped. Raising a pre-seed round in 2027.",

  // Managed Sending Infrastructure, the optional add-on on /pricing: one pack is a new sending domain plus
  // Google Workspace inboxes that Redfox buys, sets up and connects. To change the price, change it here AND
  // PACK.price in redfox-app lib/plan.ts, and create the matching PayPal plan (redfox-app scripts/paypal-setup.mjs).
  // live: false keeps every mention of it off the site until a real pack purchase has worked end to end.
  managedSending: { price: 29, inboxesPerPack: 3, warmupDays: 14, endings: ".com", live: false },

  // Self-serve trial (closed during the private alpha): the trial buttons point at the waitlist.
  trialDays: 14,
  trialUrl: "/#waitlist",

  // Base URL of the live web app. /login forwards to `${appUrl}/login?email=...`.
  // Leave empty to make /login explain beta access instead.
  appUrl: "https://app.redfoxdynamics.tech",

  // Google Agent Search widget config (app "Redfox site search", GCP project redfox-dynamics-site,
  // public access for redfoxdynamics.tech). Searches are paid by the $1,000 GenAI App Builder
  // trial credit on the billing account. Leave empty to hide the Search button.
  // Hidden until Google finishes the first crawl (an empty search looks broken). To turn it back on,
  // set it to "00e48ecb-5a1b-4400-9a1c-fd5f1e6a2815".
  searchWidgetConfigId: "",

  founder: {
    name: "MAZMS",
    role: "Founder & Lead Engineer",
    bio: "Self-taught: learned to code in lockdown, before ChatGPT. Freelanced, then started Redfox in 2026. Builds and runs every part of it.",
    github: "https://github.com/MAZMS",
    // Public LinkedIn profile.
    linkedin: "https://www.linkedin.com/in/mazms/",
    // TODO (optional): headshot in /public, e.g. "/founder.jpg". Empty: shows a monogram.
    photo: "",
    // Where the founder posts the build. Each card shows that account's own profile picture,
    // copied into /public/social/ (download it again if the picture changes).
    channels: [
      { label: "YouTube", handle: "@mazmsdev", href: "https://www.youtube.com/@mazmsdev", avatar: "/social/youtube.jpg" },
      { label: "X", handle: "@mazmsdev", href: "https://x.com/mazmsdev", avatar: "/social/x.jpg" },
    ],
  },

  // Real screenshots of the live app (founder workspace, 10 Dec 2026), in /public/screenshots/.
  // Only change made: the prospect's staff email addresses on the account record are blurred.
  // Each frame on the site only appears once its path is set.
  screenshots: {
    dashboard: "/screenshots/dashboard.png", // researched accounts with fit scores and status
    account: "/screenshots/account.png", // Tubo's record: research, draft email, fit score
  },
} as const;

export const nav = [
  { label: "Product", href: "/product/" },
  { label: "Pricing", href: "/pricing/" },
  { label: "Roadmap", href: "/roadmap/" },
  { label: "About", href: "/about/" },
] as const;

export const legalName = site.legalName || site.name;
