import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import { getActiveServices } from "@/lib/services";
import { getNavigationVisibility } from "@/lib/site-settings";
import { routing } from "@/i18n/routing";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const nav = await getNavigationVisibility();
  const staticPaths = [
    "",
    ...(nav.about ? ["/about"] : []),
    ...(nav.services ? ["/services"] : []),
    ...(nav.contact ? ["/contact"] : []),
    ...(nav.quote ? ["/quote"] : []),
    ...(nav.reviews ? ["/testimonials"] : []),
    ...(nav.faq ? ["/faq"] : []),
    "/privacy-policy",
    "/terms-and-conditions",
  ];

  let serviceSlugs: string[] = [];
  const serviceUpdatedAt = new Map<string, Date>();
  try {
    const active = await getActiveServices();
    serviceSlugs = active.map((s) => `/services/${s.slug}`);
    for (const s of active) {
      if (s.updated_at) {
        serviceUpdatedAt.set(`/services/${s.slug}`, new Date(s.updated_at));
      }
    }
  } catch {
    serviceSlugs = [];
  }

  const allPaths = [...staticPaths, ...serviceSlugs];
  const now = new Date();

  const entries: MetadataRoute.Sitemap = [];

  for (const path of allPaths) {
    for (const locale of routing.locales) {
      entries.push({
        url: `${SITE_CONFIG.siteUrl}/${locale}${path}`,
        lastModified: serviceUpdatedAt.get(path) ?? now,
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1.0 : path.startsWith("/services/") ? 0.85 : 0.7,
        alternates: {
          languages: {
            en: `${SITE_CONFIG.siteUrl}/en${path}`,
            ar: `${SITE_CONFIG.siteUrl}/ar${path}`,
          },
        },
      });
    }
  }

  return entries;
}
