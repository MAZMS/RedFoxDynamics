import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Motion } from "@/components/Motion";
import { tiers } from "@/lib/content";
import { legalName, site } from "@/lib/site";
import "./globals.css";

// next/font downloads these at build time and serves them from this domain:
// no requests to Google Fonts from the visitor's browser.
const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name}: ${site.tagline.replace(/\.$/, "")}`,
    template: `%s · ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  authors: [{ name: site.founder.name, url: site.founder.github }],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    url: "/",
    siteName: site.name,
    title: `${site.name}: ${site.tagline}`,
    description: site.description,
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    creator: site.founder.channels.find((c) => c.label === "X")?.handle,
    title: `${site.name}: ${site.tagline}`,
    description: site.description,
  },
};

export const viewport: Viewport = {
  themeColor: "#050505",
  colorScheme: "dark",
};

const organization = {
  "@type": "Organization",
  "@id": `${site.url}/#organization`,
  name: site.name,
  legalName,
  url: site.url,
  logo: `${site.url}/icon.svg`,
  email: site.email,
  foundingDate: site.founded,
  founder: {
    "@type": "Person",
    name: site.founder.name,
    jobTitle: site.founder.role,
    sameAs: [site.founder.github, site.founder.linkedin, ...site.founder.channels.map((c) => c.href)].filter(Boolean),
  },
  sameAs: [site.linkedin, site.youtube, site.founder.github].filter(Boolean),
};

// The product. Its plans are listed as offers only while prices are published (site.pricingLive):
// an offer in structured data is a price claim, the same as one on the page.
const software = {
  "@type": "SoftwareApplication",
  name: site.productName,
  applicationCategory: "BusinessApplication",
  operatingSystem: "Web",
  description: site.description,
  url: site.url,
  publisher: { "@id": `${site.url}/#organization` },
  ...(site.pricingLive
    ? {
        offers: tiers
          .filter((t) => t.price.startsWith("$"))
          .map((t) => ({
            "@type": "Offer",
            name: t.name,
            price: t.price.replace(/[^0-9.]/g, ""),
            priceCurrency: "USD",
            category: "subscription",
            url: `${site.url}/pricing/`,
          })),
      }
    : {}),
};

const structuredData = { "@context": "https://schema.org", "@graph": [organization, software] };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-scroll-behavior: lets Next jump to the top on navigation even though in-page links
    // scroll smoothly (globals.css), so a new page never fades in mid-scroll.
    <html lang="en" data-scroll-behavior="smooth" className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
      <body className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="sr-only z-50 rounded-md bg-fg px-3 py-2 text-sm text-bg focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
        >
          Skip to content
        </a>
        <Header />
        <main id="main" className="flex-1">
          {children}
        </main>
        <Footer />
        <Motion />
        <script
          type="application/ld+json"
          // Static, build-time JSON built from lib/site.ts.
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </body>
    </html>
  );
}
