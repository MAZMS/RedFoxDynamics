import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    "/",
    "/MelbourneSolar/",
    "/product/",
    "/pricing/",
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
    priority: path === "/" ? 1 : path === "/MelbourneSolar/" ? 0.9 : 0.7,
  }));
}
