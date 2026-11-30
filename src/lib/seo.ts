import { cache } from "react";
import { eq } from "drizzle-orm";
import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";
import { getDb } from "@/db";
import { seoMetadata, type SeoMetadataRecord } from "@/db/schema";

export const DEFAULT_OG_IMAGE = "/images/hero-villa.jpg";

/** Absolute URL for an image that may be a site-relative path or a full (e.g. Blob) URL. */
export function toAbsoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  const path = pathOrUrl.startsWith("/") ? pathOrUrl : `/${pathOrUrl}`;
  return `${SITE_CONFIG.siteUrl}${path}`;
}

/** Admin-managed overrides from the `seo_metadata` table, keyed by page_key. */
const getSeoOverride = cache(
  async (pageKey: string): Promise<SeoMetadataRecord | null> => {
    if (!process.env.DATABASE_URL) return null;
    try {
      const db = getDb();
      const [row] = await db
        .select()
        .from(seoMetadata)
        .where(eq(seoMetadata.page_key, pageKey))
        .limit(1);
      return row ?? null;
    } catch {
      return null;
    }
  }
);

function nonEmpty(value: string | null | undefined): string | undefined {
  return value && value.trim() ? value.trim() : undefined;
}

export async function buildPageMetadata({
  locale,
  path,
  title,
  description,
  image = DEFAULT_OG_IMAGE,
  pageKey,
  absoluteTitle = false,
}: {
  locale: "en" | "ar";
  path: string;
  title: string;
  description: string;
  image?: string;
  /** When set, admin SEO values for this page_key override the defaults. */
  pageKey?: string;
  /** Use the title as-is, skipping the "%s | Vistara Qatar" layout template. */
  absoluteTitle?: boolean;
}): Promise<Metadata> {
  const override = pageKey ? await getSeoOverride(pageKey) : null;
  const isAr = locale === "ar";

  const finalTitle =
    nonEmpty(isAr ? override?.title_ar : override?.title_en) ?? title;
  const finalDescription =
    nonEmpty(isAr ? override?.description_ar : override?.description_en) ??
    description;
  const finalImage = toAbsoluteUrl(nonEmpty(override?.og_image) ?? image);

  const cleanPath = path === "/" ? "" : path;
  const canonicalUrl = `${SITE_CONFIG.siteUrl}/${locale}${cleanPath}`;
  const enUrl = `${SITE_CONFIG.siteUrl}/en${cleanPath}`;
  const arUrl = `${SITE_CONFIG.siteUrl}/ar${cleanPath}`;

  return {
    title: absoluteTitle ? { absolute: finalTitle } : finalTitle,
    description: finalDescription,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        en: enUrl,
        ar: arUrl,
        "x-default": enUrl,
      },
    },
    openGraph: {
      type: "website",
      locale: isAr ? "ar_QA" : "en_QA",
      alternateLocale: isAr ? ["en_QA"] : ["ar_QA"],
      url: canonicalUrl,
      siteName: isAr
        ? SITE_CONFIG.brandFullName.ar
        : SITE_CONFIG.brandFullName.en,
      title: finalTitle,
      description: finalDescription,
      images: [
        {
          url: finalImage,
          width: 1200,
          height: 630,
          alt: finalTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: finalTitle,
      description: finalDescription,
      images: [finalImage],
    },
  };
}
