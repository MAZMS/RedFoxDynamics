// Everything the /MelbourneSolar/ page says about Melbourne, in one place. Every number has its
// source next to it, from Redfox's own research (Dec 2026, "Australia first solar city 2026").
// The patches match the four agents' jobs in redfox-app (workspace 7, department "Melbourne").

/** Where each suburb is, as [longitude, latitude], to place it on the map by its real bearing and distance from the CBD. */
export const CBD: [number, number] = [144.9631, -37.8136];

export type Patch = {
  id: string;
  agent: string;
  face: string;
  name: string;
  /** The suburbs, with their postcodes and where they are. */
  places: { name: string; postcode: string; at: [number, number] }[];
  /** Manufacturing, wholesale and transport/warehousing businesses with 5+ staff (and 20+), ABS June 2025. */
  firms: number;
  bigFirms: number;
  note: string;
};

export const patches: readonly Patch[] = [
  {
    id: "dandenong",
    agent: "Victor",
    face: "/agents/victor.webp",
    name: "Dandenong",
    places: [
      { name: "Dandenong South", postcode: "3175", at: [145.2105, -38.0215] },
      { name: "Dandenong", postcode: "3175", at: [145.2149, -37.9875] },
    ],
    firms: 787,
    bigFirms: 340,
    note: "The densest industrial area we checked in any Australian city, and one of the lowest amounts of business solar per factory.",
  },
  {
    id: "bayside",
    agent: "Claire",
    face: "/agents/claire.webp",
    name: "Bayside industrial",
    places: [
      { name: "Moorabbin", postcode: "3189", at: [145.058, -37.938] },
      { name: "Heatherton", postcode: "3202", at: [145.093, -37.957] },
      { name: "Braeside", postcode: "3195", at: [145.118, -37.991] },
      { name: "Carrum Downs", postcode: "3201", at: [145.18, -38.093] },
    ],
    firms: 530,
    bigFirms: 186,
    note: "Kingston has the least business solar per industrial business of any council we found.",
  },
  {
    id: "east",
    agent: "Oliver",
    face: "/agents/oliver.webp",
    name: "Outer east",
    places: [
      { name: "Bayswater", postcode: "3153", at: [145.268, -37.842] },
      { name: "Knoxfield", postcode: "3180", at: [145.249, -37.89] },
      { name: "Scoresby", postcode: "3179", at: [145.233, -37.9] },
      { name: "Hallam", postcode: "3803", at: [145.271, -38.004] },
    ],
    firms: 627,
    bigFirms: 247,
    note: "Bigger firms: in Knoxfield, Scoresby and Hallam, 45% have 20 or more staff.",
  },
  {
    id: "north",
    agent: "Jack",
    face: "/agents/jack.webp",
    name: "North",
    places: [
      { name: "Coolaroo", postcode: "3048", at: [144.93, -37.656] },
      { name: "Campbellfield", postcode: "3061", at: [144.958, -37.683] },
      { name: "Thomastown", postcode: "3074", at: [145.014, -37.682] },
      { name: "Tullamarine", postcode: "3043", at: [144.88, -37.701] },
      { name: "Keilor Park", postcode: "3042", at: [144.853, -37.721] },
    ],
    firms: 746,
    bigFirms: 226,
    note: "The manufacturing belt north of the city, and warehousing by the airport.",
  },
];

export const ABS_SOURCE = {
  label: "ABS, Counts of Australian Businesses, June 2025",
  href: "https://www.abs.gov.au/statistics/economy/business-indicators/counts-australian-businesses-including-entries-and-exits/jul2021-jun2025",
};

/** The big five cities on two measures. Lower solar per floorspace means more roofs still bare. */
export const cityCompare = {
  cities: ["Melbourne", "Sydney", "Brisbane", "Perth", "Adelaide"],
  metrics: [
    {
      id: "stock",
      label: "Industrial floorspace",
      unit: "million m²",
      values: [30.2, 23.6, 14.0, 7.7, 5.7],
      digits: 1,
      read: "Melbourne has the most industrial floorspace in Australia.",
      source: { label: "JLL, industrial vacancy, Q3 2026", href: "https://www.jll.com/en-au/insights/market-dynamics/latest-industrial-vacancy-rates-across-australia" },
    },
    {
      id: "solar",
      label: "Business solar per million m² of industrial floorspace",
      unit: "MW",
      values: [22, 34, 41, 38, 70],
      digits: 0,
      read: "And the least business solar on it: more roofs still bare than in any other big city.",
      source: { label: "Redfox, from APVI (15–100 kW systems) and JLL", href: "https://pv-map.apvi.org.au/historical" },
    },
  ],
} as const;

/** Victoria's discount for 30–200 kW business solar. Always link the official page; it can change. */
export const veu = {
  points: [
    { big: "30–200 kW", small: "Business systems Victoria discounts, since 29 September 2025" },
    { big: "Up to $25,000", small: "Off the upfront cost of a 100 kW system, says Solar Victoria" },
    { big: "Up to 35%", small: "Off, with the federal rebate on top" },
  ],
  note: "Only providers accredited under Victorian Energy Upgrades can offer it. Amounts change with certificate prices: we check the official page before we quote any number to anyone.",
  source: { label: "Solar Victoria", href: "https://www.solar.vic.gov.au/discounted-solar-help-victorian-businesses-cut-costs" },
};

/** What we need from the installer who claims Melbourne. */
export const needFromYou = [
  { title: "Your ABN and postcodes", body: "The postcodes you serve. We lock them to you and book only inside them." },
  { title: "A rep and a calendar", body: "Someone who can run a quote call or a site visit, and the calendar we book into." },
  { title: "30 to 100 kW work", body: "Commercial rooftops you already install, with a project or two we can point to." },
  { title: "VEU accreditation, ideally", body: "If you're accredited, prospects get Victoria's discount through you. That's the opening line." },
];

/** The life of one booking, for the timeline. `at` is hours from the meeting's start. */
export const bookingLife = [
  { at: -72, label: "Booked", body: "A qualified decision-maker said yes to a quote meeting. It lands in your calendar with the bill and the record of the conversation." },
  { at: -24, label: "Confirmed", body: "The day before, we confirm with them in the same email thread, and tell you in your client file." },
  { at: 0, label: "Meeting starts", body: "Your rep runs the quote call or site visit. If they don't show, you flag it from your file: the no-show button opens at the start." },
  { at: 0.5, label: "Held", body: "30 minutes in, with no no-show flagged, the meeting counts as held." },
  { at: 24, label: "Billable", body: "24 hours to flag it as not qualified. After that it's billable. Flagged ones are replaced free." },
  { at: 96, label: "Invoiced", body: "Held meetings go on Friday's invoice, in AUD, due in 5 days." },
] as const;

/** The checks behind "held". All must be true for a meeting to be billable. */
export const heldChecks = [
  { id: "dm", label: "A decision-maker attended", hint: "Owner, managing director, operations or facilities manager.", miss: "nobody who decides was there" },
  { id: "site", label: "The site fits", hint: "In your postcodes, no panels on the roof, owned or on a long lease with consent.", miss: "the site doesn't fit" },
  { id: "bill", label: "The bill fits", hint: "AUD $1,000 or more a month, and they sent it.", miss: "the bill doesn't fit" },
  { id: "intent", label: "They asked for a quote", hint: "In writing or on a recorded call.", miss: "they never asked for a quote" },
] as const;
