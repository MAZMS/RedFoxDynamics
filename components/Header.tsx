"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { nav, site } from "@/lib/site";
import { Wordmark } from "./Logo";
import { SiteSearch } from "./SiteSearch";
import { ButtonLink, cx } from "./ui";

function isActive(pathname: string, href: string) {
  if (href.includes("#")) return false;
  const strip = (p: string) => p.replace(/\/+$/, "") || "/";
  return strip(pathname) === strip(href);
}

export function Header() {
  const pathname = usePathname() ?? "/";
  // Mobile menu. Each menu link closes it on click, so no route-change effect is needed.
  const [open, setOpen] = useState(false);

  return (
    <header
      // Named so page-to-page transitions leave the header in place (see ::view-transition-* in globals.css).
      style={{ viewTransitionName: "site-header" }}
      className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-md supports-[backdrop-filter]:bg-bg/70"
    >
      {/* Fills left to right as the page scrolls (CSS scroll timeline; hidden where unsupported). */}
      <span aria-hidden="true" className="scroll-progress" />
      <div className="mx-auto flex h-16 w-full max-w-6xl items-center gap-4 px-4 sm:px-6 lg:gap-8 lg:px-10">
        <Link href="/" aria-label="Redfox Dynamics home" className="shrink-0">
          <Wordmark compact />
        </Link>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cx(
                      "relative rounded-md px-3 py-2 text-[13px] transition-colors",
                      active ? "text-fg" : "text-muted hover:text-fg",
                    )}
                  >
                    {item.label}
                    {active ? (
                      <span className="absolute inset-x-3 -bottom-[13px] h-px bg-accent" aria-hidden="true" />
                    ) : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <SiteSearch />
          <ButtonLink href={`${site.appUrl}/login`} variant="ghost" size="sm" className="max-sm:hidden">
            Sign in
          </ButtonLink>
          <ButtonLink href={site.trialUrl} size="sm">
            Join the waitlist
          </ButtonLink>
          <button
            type="button"
            className="-mr-2 inline-flex h-9 w-9 items-center justify-center rounded-md text-muted hover:text-fg lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 16 16" className="h-4 w-4" fill="none" aria-hidden="true">
              {open ? (
                <path d="m3.5 3.5 9 9m0-9-9 9" stroke="currentColor" strokeWidth="1.5" />
              ) : (
                <path d="M2 5h12M2 11h12" stroke="currentColor" strokeWidth="1.5" />
              )}
            </svg>
          </button>
        </div>
      </div>

      <nav
        id="mobile-nav"
        aria-label="Mobile"
        className={cx("border-t border-line bg-bg lg:hidden", open ? "block" : "hidden")}
      >
        <ul className="mx-auto max-w-6xl px-4 py-2 sm:px-6">
          {[...nav, { label: "Sign in", href: `${site.appUrl}/login` }].map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                onClick={() => setOpen(false)}
                className="flex items-center justify-between border-b border-line py-3.5 text-[15px] text-fg last:border-b-0"
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
