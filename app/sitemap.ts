import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  // /pricing/ is listed only while prices are published (site.pricingLive).
  const routes = [
    "/",
    "/product/",
    ...(site.pricingLive ? ["/pricing/"] : []),
    "/roadmap/",
    "/about/",
    "/access/",
    "/sending-policy/",
    "/privacy/",
    "/terms/",
  ];
  return routes.map((path) => ({
    url: `${site.url}${path}`,
    changeFrequency: path === "/" ? "weekly" : "monthly",
    priority: path === "/" ? 1 : 0.7,
  }));
}
