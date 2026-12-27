import type { MetadataRoute } from "next";
import { sites } from "@/lib/data";
import { trails } from "@/lib/trails";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-27");
  const staticPages = ["", "/registry", "/trails", "/method", "/privacy", "/terms"].map(
    (path) => ({
      url: `${siteUrl}${path}`,
      lastModified,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.8,
    }),
  );
  const trailPages = trails.map((t) => ({
    url: `${siteUrl}/trails/${t.slug}`,
    lastModified,
    changeFrequency: "monthly" as const,
    priority: 0.7,
  }));
  const sitePages = sites.map((s) => ({
    url: `${siteUrl}/sites/${s.id}`,
    lastModified,
    changeFrequency: "yearly" as const,
    priority: 0.6,
  }));
  return [...staticPages, ...trailPages, ...sitePages];
}
