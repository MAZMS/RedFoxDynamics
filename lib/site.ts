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

  // Private alpha. Every "Claim Melbourne" button leads to the Melbourne page's claim section, with the
  // installer form and each agent's email behind "Show email". The old waitlist endpoint stays for WaitlistForm.
  alpha: true,
  rentUrl: "/MelbourneSolar/#claim",
  waitlistUrl: "/MelbourneSolar/#claim",
  waitlistApi: "https://app.redfoxdynamics.tech/api/waitlist",
  // Sam, the live demo, is paused during the private alpha (DEMO_OPEN=0 on the app).
  demoLive: false,

  // What Redfox is (16 Dec 2026): AI sales agents that book meetings and check they were held, one city
  // and one niche at a time. The home page says this; each live market gets its own page. The first
  // and only live market: commercial solar installers in Melbourne (/MelbourneSolar/). No prices on the site.
  tagline: "Meetings that actually happen.",
  description:
    "Redfox runs AI sales agents that find the right businesses, reach the people who decide, book the meeting and check it was held. One city and one niche at a time, and clients pay only for meetings that happen. Live now: commercial solar in Melbourne.",
  // The first city Redfox works (one at a time). Empty: the site says "your city".
  firstCity: "Melbourne",
  // The live market's own page.
  market: { city: "Melbourne", niche: "Commercial solar", href: "/MelbourneSolar/" },

  // TODO: registered business name, if different from "Redfox Dynamics". Shown on /about and legal pages.
  legalName: "",
  // Shown on /about and in the privacy policy contact line.
  // Country only, by choice: no city on public pages.
  location: "Philippines",
  // Jurisdiction named in the Terms' governing-law clause.
  governingLaw: "the Republic of the Philippines",
  // Funding stage, shown on /about. What is true today only: no planned round and no date here
  // unless it is certain (the founder's call, 15 Dec 2026: no predictions on the site).
  stage: "Bootstrapped.",

  // The old software plans (lib/content.ts `tiers`, `pricingNotes`). Off: Redfox now sells leads, $5 per
  // hot lead after 10 free (lib/content.ts `quotaPricing`, shown on the home page and /pricing/ whatever
  // this says). Leave it off unless the software plans come back.
  pricingLive: false,

  // Managed Sending Infrastructure, the optional add-on on /pricing: one pack is a new sending domain plus
  // Google Workspace inboxes that Redfox buys, sets up and connects. To change the price, change it here AND
  // PACK.price in redfox-app lib/plan.ts, and create the matching PayPal plan (redfox-app scripts/paypal-setup.mjs).
  // live: false keeps every mention of it off the site until a real pack purchase has worked end to end.
  managedSending: { price: 29, inboxesPerPack: 3, warmupDays: 14, endings: ".com", live: false },

  // Self-serve trial (closed): the old trial buttons lead to the Melbourne claim section instead.
  trialDays: 14,
  trialUrl: "/MelbourneSolar/#claim",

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

  // Real screenshots of HQ in the live app (founder workspace), in /public/screenshots/. Nothing is
  // drawn or blurred on them: each one is framed so that no city, address or prospect is in the picture
  // (the app prints "Redfox HQ · <city>" on the globe and on the office's back wall).
  // Each frame on the site only appears once its `src` is set, so leave it empty to take a picture off.
  // `width` and `height` are the PNG's own size in pixels. After changing a file, run
  // scripts/optimize-screenshots.mjs and commit what it writes.
  screenshots: {
    // Inside HQ: the team at their desks, by room. The hero picture on the home page.
    floor: { src: "/screenshots/floor.png", width: 2138, height: 1308 },
    // HQ with the chat open: the assistant's update to the boss. Shown on /product.
    chat: { src: "/screenshots/chat.png", width: 2214, height: 1045 },
    // There is no screenshot of the app's world view on the site: the home page draws its own globe
    // that visitors can turn (components/MarketGlobe.tsx). If one is ever captured again, note that
    // the app draws the HQ building and its city label through the globe even when HQ is on the far
    // side: they only leave the picture when the view is zoomed in and centred well north of HQ.
    // The four close-ups in the home page's pinned story (public/screenshots/story/). Set to true
    // once all four exist; until then the steps are shown without the pinned stage.
    story: true,
  },
} as const;

// "Status" is the page at /roadmap/. It used to be a dated roadmap; it now says what runs today and
// what isn't decided, so the menu calls it what it is. The address stays, because the Terms link to it.
export const nav = [
  { label: "Melbourne Solar", href: "/MelbourneSolar/" },
  { label: "How it works", href: "/product/" },
  { label: "Pricing", href: "/pricing/" },
  { label: "Status", href: "/roadmap/" },
  { label: "About", href: "/about/" },
];

export const legalName = site.legalName || site.name;
