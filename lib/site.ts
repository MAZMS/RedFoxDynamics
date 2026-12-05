// Facts about the company that appear across the site. Edit here, not in the pages.
//
// Fields marked TODO are deliberately empty because they must be real, verifiable details.
// While a field is empty, the part of the page that depends on it is simply not rendered
// (no placeholder text ever reaches the live site). Fill them in before applying anywhere.

export const site = {
  name: "Redfox Dynamics",
  productName: "Redfox",
  domain: "redfoxdynamics.tech",
  url: "https://redfoxdynamics.tech",
  email: "founder@redfoxdynamics.tech",
  founded: "2026",

  tagline: "Autonomous outbound intelligence for B2B revenue teams.",
  description:
    "Redfox finds accounts in your market, researches each one, runs cold email across multiple inboxes inside safe sending limits, and routes replies worth answering to a person. Built on Google Cloud and Gemini.",

  // TODO: registered business name as it appears on your registration (e.g. a sole-proprietor
  // trade name or a company name). Shown on /about and in the legal pages. Empty: uses `name`.
  legalName: "",
  // TODO: city and country the business operates from, e.g. "Manila, Philippines". Shown on /about.
  location: "",
  // TODO: the jurisdiction whose law governs the Terms, e.g. "the Republic of the Philippines".
  // Empty: the governing-law clause is left out of /terms.
  governingLaw: "",

  // TODO: base URL of the live web app, e.g. "https://app.redfoxdynamics.tech".
  // Set: /login forwards the user to `${appUrl}/login?email=...`.
  // Empty: /login shows a sign-in form that explains beta workspaces are invite-only.
  appUrl: "",

  founder: {
    name: "Mohammad Al-Ziyad Samsal",
    role: "Founder & Lead Engineer",
    github: "https://github.com/MAZMS",
    // TODO: full public LinkedIn profile URL. Empty: the LinkedIn link is not shown.
    linkedin: "",
    // TODO: optional headshot, e.g. "/founder.jpg" placed in /public. Empty: shows initials.
    photo: "",
  },

  // TODO: real, unedited screenshots of the working MVP. Put the files in /public/screenshots/
  // and set the paths here, e.g. "/screenshots/dashboard.png". Empty: the frame shows a
  // neutral "capture pending" state.
  screenshots: {
    dashboard: "",
    account: "",
  },
} as const;

export const nav = [
  { label: "Product", href: "/#product" },
  { label: "Architecture", href: "/#architecture" },
  { label: "Roadmap", href: "/roadmap/" },
  { label: "Pricing", href: "/pricing/" },
  { label: "About", href: "/about/" },
] as const;

export const legalName = site.legalName || site.name;
