import Link from "next/link";
import { legalName, site } from "@/lib/site";
import { Wordmark } from "./Logo";

const columns = [
  {
    title: "Product",
    links: [
      { label: "How it works", href: "/product/" },
      { label: "Architecture", href: "/product/#architecture" },
      ...(site.pricingLive ? [{ label: "Pricing", href: "/pricing/" }] : []),
      { label: "Status", href: "/roadmap/" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about/" },
      { label: "Join the waitlist", href: site.trialUrl },
      { label: "Sign in", href: `${site.appUrl}/login` },
      { label: "Contact", href: "/access/" },
      ...(site.linkedin ? [{ label: "LinkedIn", href: site.linkedin }] : []),
      ...site.founder.channels.map((c) => ({ label: c.label, href: c.href })),
    ],
  },
  {
    title: "Legal",
    links: [
      { label: "Sending policy", href: "/sending-policy/" },
      { label: "Privacy", href: "/privacy/" },
      { label: "Terms", href: "/terms/" },
    ],
  },
];

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="border-t border-line">
      <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
          <div className="max-w-xs">
            <Link href="/" aria-label="Redfox Dynamics home">
              <Wordmark />
            </Link>
            <p className="mt-4 text-sm leading-6 text-muted">{site.tagline}</p>
            <a
              href={`mailto:${site.email}`}
              className="mt-4 inline-block font-mono text-[13px] text-fg underline decoration-line-strong underline-offset-4 hover:decoration-fg"
            >
              {site.email}
            </a>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">{col.title}</p>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link href={l.href} className="text-sm text-muted transition-colors hover:text-fg">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-line pt-6 font-mono text-[11px] text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {legalName}. All rights reserved.
          </p>
          {/* The platform, not the agents: their own thinking runs on the runner (lib/content.ts). */}
          <p>The platform runs on Google Cloud · Gemini on Vertex AI</p>
        </div>
      </div>

      {/* The name, very large and outlined, cut off by the bottom of the page. */}
      <div aria-hidden="true" className="overflow-hidden">
        <p className="outline-type mega -mb-[0.16em] text-center">REDFOX</p>
      </div>
      {/* Marks the end of the page: when it is on screen, Motion.tsx shows anything still waiting. */}
      <span aria-hidden="true" data-page-end className="block h-px" />
    </footer>
  );
}
