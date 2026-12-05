// Facts about the company that appear across the site. Edit here, not in the pages.
//
// Fields marked TODO are deliberately empty because they must be real, verifiable details.
// While a field is empty, the part of the page that depends on it is simply not rendered
// (no placeholder ever reaches the live site: Google rejects sites that look like placeholders).

export const site = {
  name: "Redfox Dynamics",
  productName: "Redfox",
  domain: "redfoxdynamics.tech",
  url: "https://redfoxdynamics.tech",
  email: "founder@redfoxdynamics.tech",
  founded: "2026",

  tagline: "Find, research and email your next B2B customers.",
  description:
    "Redfox is B2B outbound software. It builds a list of companies in your market, reads each company's website with Gemini, emails them from your own inboxes at a safe pace, and flags the replies that need a person.",

  // TODO: registered business name, if different from "Redfox Dynamics". Shown on /about and legal pages.
  legalName: "",
  // TODO: city and country, e.g. "Manila, Philippines". Shown on /about.
  location: "",
  // TODO: jurisdiction for the Terms, e.g. "the Republic of the Philippines". Empty: clause omitted.
  governingLaw: "",
  // TODO (optional, helps the "plans to seek venture funding" criterion): one plain line about
  // funding, e.g. "Bootstrapped. Raising a pre-seed round in 2027." Shown on /about when set.
  stage: "",

  // TODO: base URL of the live web app, e.g. "https://app.redfoxdynamics.tech".
  // Set: /login forwards to `${appUrl}/login?email=...`. Empty: /login explains beta access.
  appUrl: "",

  founder: {
    name: "MAZMS",
    role: "Founder & Lead Engineer",
    bio: "Builds and runs Redfox end to end: the data pipeline, the Gemini integration, the sending system and the web app.",
    github: "https://github.com/MAZMS",
    // TODO: public LinkedIn profile URL. Empty: link hidden.
    linkedin: "",
    // TODO (optional): headshot in /public, e.g. "/founder.jpg". Empty: shows a monogram.
    photo: "",
  },

  // TODO: real, unedited screenshots of the working MVP, placed in /public/screenshots/.
  // Each frame on the site only appears once its path is set.
  screenshots: {
    dashboard: "", // e.g. "/screenshots/dashboard.png": accounts list with scores
    account: "", // e.g. "/screenshots/account.png": one account record
  },
} as const;

export const nav = [
  { label: "Product", href: "/product/" },
  { label: "Pricing", href: "/pricing/" },
  { label: "Roadmap", href: "/roadmap/" },
  { label: "About", href: "/about/" },
] as const;

export const legalName = site.legalName || site.name;
