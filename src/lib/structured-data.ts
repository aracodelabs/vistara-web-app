import { SITE_CONFIG } from "@/config/site";
import {
  isPlaceholderValue,
  type PublicSiteSettings,
} from "@/lib/site-settings";

/** Stable @id so Service schemas can reference the business instead of repeating it. */
export function businessId(locale: "en" | "ar"): string {
  return `${SITE_CONFIG.siteUrl}/${locale}#business`;
}

function real(value: string | undefined | null): string | undefined {
  if (!value || !value.trim() || isPlaceholderValue(value)) return undefined;
  return value.trim();
}

/**
 * LocalBusiness (HouseCleaning) schema. Fields that still hold placeholder
 * values are left out, so Google never sees fake NAP data.
 */
export function buildLocalBusinessSchema(
  settings: PublicSiteSettings,
  locale: "en" | "ar"
) {
  const isAr = locale === "ar";
  const phone = real(settings.phone);
  const email = real(settings.email);
  const street = real(isAr ? settings.address.ar : settings.address.en);
  const sameAs = [
    ...Object.values(settings.socialLinks),
    settings.googleReviewUrl,
  ].filter((url): url is string => Boolean(real(url)));
  const { geo, openingHours, priceRange } = SITE_CONFIG.businessSchema;

  return {
    "@context": "https://schema.org",
    "@type": ["HouseCleaning", "LocalBusiness"],
    "@id": businessId(locale),
    name: isAr ? settings.companyName.ar : settings.companyName.en,
    alternateName: isAr ? settings.companyName.en : settings.companyName.ar,
    url: `${SITE_CONFIG.siteUrl}/${locale}`,
    logo: `${SITE_CONFIG.siteUrl}/images/vistara-logo.png`,
    image: `${SITE_CONFIG.siteUrl}/images/hero-villa.jpg`,
    description: isAr
      ? "شركة تنظيف في قطر تقدم خدمات تنظيف الفلل والشقق والمكاتب والتنظيف العميق وتنظيف الكنب والسجاد وخزانات المياه في الدوحة ولوسيل واللؤلؤة."
      : "Professional cleaning company in Qatar offering villa, apartment, office, deep, sofa, carpet and water tank cleaning across Doha, Lusail and The Pearl.",
    ...(phone ? { telephone: phone } : {}),
    ...(email ? { email } : {}),
    address: {
      "@type": "PostalAddress",
      ...(street ? { streetAddress: street } : {}),
      addressLocality: isAr ? "الدوحة" : "Doha",
      addressCountry: "QA",
    },
    ...(geo
      ? {
          geo: {
            "@type": "GeoCoordinates",
            latitude: geo.latitude,
            longitude: geo.longitude,
          },
        }
      : {}),
    ...(openingHours.length > 0
      ? {
          openingHoursSpecification: openingHours.map((h) => ({
            "@type": "OpeningHoursSpecification",
            dayOfWeek: h.days,
            opens: h.opens,
            closes: h.closes,
          })),
        }
      : {}),
    ...(priceRange ? { priceRange } : {}),
    areaServed: [
      { "@type": "Country", name: isAr ? "قطر" : "Qatar" },
      ...settings.serviceAreas.map((a) => ({
        "@type": "City",
        name: isAr ? a.ar : a.en,
      })),
    ],
    availableLanguage: ["English", "Arabic"],
    ...(sameAs.length > 0 ? { sameAs } : {}),
  };
}

export function buildFaqSchema(
  items: Array<{ question: string; answer: string }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: items.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: { "@type": "Answer", text: item.answer },
    })),
  };
}
