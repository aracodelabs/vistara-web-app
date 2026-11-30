import { cache } from "react";
import { eq } from "drizzle-orm";
import { SITE_CONFIG } from "@/config/site";
import { getDb } from "@/db";
import { websiteSettings } from "@/db/schema";
import {
  DEFAULT_NAVIGATION_VISIBILITY,
  normalizeNavigationVisibility,
  type NavigationVisibility,
} from "./navigation-visibility";

if (typeof window !== "undefined") {
  throw new Error("site-settings is server-only");
}

export async function getNavigationVisibility(): Promise<NavigationVisibility> {
  try {
    const db = getDb();
    const [row] = await db
      .select({
        navigation_visibility: websiteSettings.navigation_visibility,
      })
      .from(websiteSettings)
      .where(eq(websiteSettings.key, "primary"))
      .limit(1);

    return normalizeNavigationVisibility(row?.navigation_visibility);
  } catch {
    return { ...DEFAULT_NAVIGATION_VISIBILITY };
  }
}

export type PublicSiteSettings = {
  companyName: { en: string; ar: string };
  email: string;
  phone: string;
  whatsappNumber: string;
  address: { en: string; ar: string };
  businessHours: { en: string; ar: string };
  serviceAreas: Array<{ slug: string; en: string; ar: string }>;
  socialLinks: { instagram?: string; facebook?: string; linkedin?: string };
  googleReviewUrl: string;
};

function fallbackSiteSettings(): PublicSiteSettings {
  const c = SITE_CONFIG.contactPlaceholders;
  return {
    companyName: { ...SITE_CONFIG.brandFullName },
    email: c.email,
    phone: c.displayPhone,
    whatsappNumber: SITE_CONFIG.whatsappNumber,
    address: { ...c.address },
    businessHours: { ...c.businessHours },
    serviceAreas: SITE_CONFIG.serviceAreas.map((a) => ({ ...a })),
    socialLinks: { ...SITE_CONFIG.socialLinks },
    googleReviewUrl: SITE_CONFIG.googleReviewUrl,
  };
}

/**
 * Public contact/NAP details. Admin-edited `website_settings` win; the static
 * SITE_CONFIG values are used when the DB is unavailable or a field is empty.
 */
export const getPublicSiteSettings = cache(
  async (): Promise<PublicSiteSettings> => {
    const fallback = fallbackSiteSettings();
    if (!process.env.DATABASE_URL) return fallback;

    try {
      const db = getDb();
      const [row] = await db
        .select()
        .from(websiteSettings)
        .where(eq(websiteSettings.key, "primary"))
        .limit(1);
      if (!row) return fallback;

      const pick = (value: string | null | undefined, def: string) =>
        value && value.trim() ? value.trim() : def;

      return {
        companyName: {
          en: pick(row.company_name_en, fallback.companyName.en),
          ar: pick(row.company_name_ar, fallback.companyName.ar),
        },
        email: pick(row.company_email, fallback.email),
        phone: pick(row.contact_phone, fallback.phone),
        whatsappNumber: pick(
          row.whatsapp_number?.replace(/\D/g, ""),
          fallback.whatsappNumber
        ),
        address: {
          en: pick(row.address_en, fallback.address.en),
          ar: pick(row.address_ar, fallback.address.ar),
        },
        businessHours: {
          en: pick(row.business_hours_en, fallback.businessHours.en),
          ar: pick(row.business_hours_ar, fallback.businessHours.ar),
        },
        serviceAreas:
          Array.isArray(row.service_areas) && row.service_areas.length > 0
            ? row.service_areas
            : fallback.serviceAreas,
        socialLinks: { ...fallback.socialLinks, ...(row.social_links ?? {}) },
        googleReviewUrl: pick(row.google_review_url, fallback.googleReviewUrl),
      };
    } catch {
      return fallback;
    }
  }
);

/** Digits-only phone for tel: links, e.g. "+974 5555 1234" -> "+97455551234". */
export function toTelHref(phone: string): string | null {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 7) return null;
  return `tel:+${digits}`;
}

/** True when a value is still an unfilled placeholder (not safe to publish in schema). */
export function isPlaceholderValue(value: string): boolean {
  return /placeholder|X{3,}|عنصر نائب|قابل للتعديل/i.test(value) || /^(974)?0+$/.test(value.replace(/\D/g, ""));
}
