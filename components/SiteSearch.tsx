"use client";

import Script from "next/script";
import { site } from "@/lib/site";
import { buttonClass } from "./ui";

// Google Agent Search widget (app "Redfox site search" in GCP project redfox-dynamics-site).
// The widget runs with public access for redfoxdynamics.tech, so a static page needs no backend:
// Google's script upgrades <gen-search-widget> and opens it when the trigger is clicked.
// The script loads at browser idle time so it never delays the page.
const TRIGGER_ID = "siteSearchTrigger";

declare module "react" {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace JSX {
    interface IntrinsicElements {
      "gen-search-widget": React.DetailedHTMLProps<React.HTMLAttributes<HTMLElement>, HTMLElement> & {
        configId: string;
        triggerId: string;
      };
    }
  }
}

export function SiteSearch() {
  if (!site.searchWidgetConfigId) return null;
  return (
    <>
      <button
        id={TRIGGER_ID}
        type="button"
        aria-label="Search the site"
        className={buttonClass("ghost", "sm", "max-sm:px-2")}
      >
        <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
          <circle cx="7" cy="7" r="4.5" stroke="currentColor" strokeWidth="1.5" />
          <path d="m10.5 10.5 3 3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
        <span className="max-sm:hidden">Search</span>
      </button>
      <gen-search-widget configId={site.searchWidgetConfigId} triggerId={TRIGGER_ID} />
      <Script src="https://cloud.google.com/ai/gen-app-builder/client?hl=en_US" strategy="lazyOnload" />
    </>
  );
}
