import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";
import { ROLES } from "@/lib/skills/roles";
import { SKILLS } from "@/lib/skills/taxonomy";
import { skillSlug } from "@/lib/analysis/skill-analysis";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE.url.replace(/\/$/, "");
  const now = new Date();

  const staticRoutes = ["", "/market", "/roles", "/skills", "/ai-advantage", "/compare", "/profile", "/methodology"].map(
    (path) => ({
      url: `${base}${path}`,
      lastModified: now,
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : 0.7,
    }),
  );

  const roleRoutes = ROLES.map((r) => ({
    url: `${base}/roles/${r.slug}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  const skillRoutes = SKILLS.map((s) => ({
    url: `${base}/skills/${skillSlug(s.name)}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.5,
  }));

  return [...staticRoutes, ...roleRoutes, ...skillRoutes];
}
