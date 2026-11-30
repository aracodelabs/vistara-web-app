# Vistara SEO Plan and Status

Goal: rank Vistara on page 1 (ideally top 3) in Google Qatar for searches such as "cleaning services in Qatar", "cleaning company Doha" and "شركة تنظيف في قطر", in both organic results and the Google Maps "Map Pack".

No agency can guarantee position #1. Google decides rankings, and competitors have years of reviews and links. Local cleaning businesses in Qatar rank on three things, and this plan covers all three:

1. A technically clean, bilingual (EN/AR) website with strong local content.
2. A complete, active Google Business Profile with many genuine reviews.
3. Mentions and links from trusted Qatar websites and directories.

---

## 1. Current status (website code)

### Done

| Area | What was done | Where |
| --- | --- | --- |
| Metadata | Title, description, canonical, hreflang (en, ar, x-default), OpenGraph and Twitter tags on every public page | `src/lib/seo.ts` |
| Admin SEO control | Titles, descriptions and OG images edited in **Admin > SEO** now override page defaults (`seo_metadata` table) | `buildPageMetadata({ pageKey })` |
| Service SEO fields | `seo_title_en/ar` and `seo_description_en/ar` on each service now control that service page | `src/app/[locale]/services/[slug]/page.tsx` |
| Service titles | Default titles target local searches, for example "Sofa Cleaning in Doha, Qatar" / "تنظيف الكنب والمجالس في الدوحة، قطر" | same |
| Home title | Fixed duplicate "\| Vistara Qatar" suffix | `title.absolute` |
| OG images | Full Blob URLs no longer get the site URL prefixed twice | `toAbsoluteUrl()` |
| LocalBusiness schema | `HouseCleaning` + `LocalBusiness` with `@id`, areas served, languages, social profiles. Phone, email and street address are added **only when they are real values**, never placeholders | `src/lib/structured-data.ts` |
| Service schema | `Service` linked to the business through `provider: { @id }` | service page |
| FAQ schema | `FAQPage` on `/faq` and on every service page | `buildFaqSchema()` |
| Breadcrumb schema | Already present | `Breadcrumbs.tsx` |
| Contact data | Footer and contact page read **Admin > Settings** (`website_settings`), with fallback to `src/config/site.ts` | `getPublicSiteSettings()` |
| Conversion links | `tel:` and `mailto:` links (enabled once real values are set), WhatsApp number from settings | Footer, contact page |
| Map | Google Maps embed on contact page, shown when `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL` is set | contact page |
| Sitemap | Both locales with hreflang, service `lastModified` from DB `updated_at` | `src/app/sitemap.ts` |
| Robots | Allows site, blocks `/api/` and `/admin/` | `src/app/robots.ts` |
| Manifest | Web app manifest | `src/app/manifest.ts` |

### To do (code)

- [ ] Fill in real business details (see section 5), then set `businessSchema.geo` and `businessSchema.openingHours` in `src/config/site.ts`.
- [ ] Set `NEXT_PUBLIC_SITE_URL` to the final live domain in Vercel.
- [ ] Set `NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL` (Google Maps > Share > Embed a map > copy the `src` URL).
- [ ] Per-locale share image (`opengraph-image`), 1200x630, with logo and "Cleaning Services in Qatar".
- [ ] Descriptive alt text for service images, for example "Professional sofa cleaning in a Doha apartment".
- [ ] Sticky "Call" / "WhatsApp" bar on mobile.
- [ ] Lighthouse mobile audit: target SEO 100, Performance 90+, LCP under 2.5s.
- [ ] Location pages, pricing page and blog (section 2).

---

## 2. Keywords and content

### Target keywords

Arabic searches are a large share of Qatar traffic, so every keyword needs an English and an Arabic page.

| Type | English | Arabic |
| --- | --- | --- |
| Main | cleaning services Qatar, cleaning company Doha, home cleaning Doha | شركة تنظيف قطر, شركة تنظيف في الدوحة, خدمات تنظيف المنازل |
| Service | villa cleaning Doha, deep cleaning Qatar, sofa cleaning Doha, carpet cleaning Doha, mattress cleaning, water tank cleaning Qatar, move in move out cleaning, office cleaning Doha | تنظيف فلل, تنظيف عميق, تنظيف كنب, تنظيف سجاد, تنظيف خزانات المياه, تنظيف مكاتب |
| Location | cleaning services Lusail, The Pearl, West Bay, Al Wakrah, Al Rayyan | شركة تنظيف لوسيل, اللؤلؤة, الوكرة, الريان |
| Intent | maid service hourly Doha, cleaning price Qatar | أسعار شركات التنظيف في قطر |

### Pages to build or improve

1. **Home page**: H1 should include "Cleaning Services in Qatar" / "خدمات التنظيف في قطر". Add a 600+ word section covering why Vistara, areas served, price overview and process.
2. **14 service pages**: expand each to 800 to 1200 unique words: what is included, price guide, duration, areas, FAQs, before/after photos, clear call to action. Arabic must be written natively, not machine translated. Content lives in `src/data/services-content.ts`.
3. **Location pages** (new route `src/app/[locale]/areas/[city]/page.tsx`): Doha, Lusail, The Pearl, West Bay, Al Wakrah, Al Rayyan, then Al Khor, Msheireb and others. Each page needs unique content (local building types, landmarks, a local review) and links to services. Do not publish near-identical template pages; Google treats them as thin content.
4. **Pricing page** (`/pricing`): price ranges per service. People search for prices, and it converts well.
5. **Blog** (`/blog`): 2 to 4 posts per month in EN and AR. Ideas:
   - Deep cleaning checklist for Qatar summer dust
   - How often should you clean your water tank in Qatar?
   - Move-out cleaning: getting your deposit back in Doha
   - Cleaning your home after a sandstorm
   - Sofa and majlis care guide
6. **Internal links**: home links to services and areas; service pages link to related services and areas; blog posts link to the matching service page.

---

## 3. Google Business Profile and local SEO

This controls the Map Pack, which appears above normal results for "cleaning services near me" and "cleaning company Doha". Start immediately; verification can take 1 to 3 weeks.

- [ ] Create and verify the Google Business Profile.
  - Primary category: **House cleaning service**
  - Secondary: Commercial cleaning service, Carpet cleaning service, Upholstery cleaning service, Window cleaning service
- [ ] Add every service, all service areas, hours, phone, WhatsApp and website link.
- [ ] Upload real photos (team, vans, before/after) and add new ones every week.
- [ ] Post weekly updates (offers, before/after, seasonal tips).
- [ ] Keep **name, address and phone exactly the same** on the website, GBP and every directory.
- [ ] Apple Business Connect (Apple Maps) and Bing Places listings.

### Reviews (the biggest Map Pack factor)

- [ ] After every job, send the customer a WhatsApp message with the direct Google review link. Store the link in **Admin > Settings > Google review URL**.
- [ ] Target: 50+ genuine reviews in the first 3 months, then steady new reviews every week.
- [ ] Reply to every review, positive or negative, in the reviewer's language.
- Never buy or fake reviews. Google removes them and can suspend the profile.

---

## 4. Authority and backlinks (from month 2)

- **Directories and citations**: Qatar Living, Qatar Yellow Pages, Yello.qa, ServiceMarket, Hotfrog, plus Facebook, Instagram and LinkedIn business pages.
- **Partnerships**: real estate agencies, property managers and building management in The Pearl, Lusail and West Bay (listing on their "recommended vendors" pages).
- **Local PR**: Doha News, ILoveQatar, Marhaba and similar sites (cleaning guides, seasonal offers, community stories).
- Avoid paid link schemes and bulk backlink packages. They can lead to a Google penalty.

---

## 5. Needed from the client

| Item | Used for |
| --- | --- |
| Business phone and WhatsApp number | Website, schema, GBP |
| Business email | Website, schema |
| Office address and Google Maps pin | Website, schema, GBP, map embed |
| Opening hours | Website, schema, GBP |
| Commercial Registration (CR) number | Footer, trust |
| Instagram, Facebook, LinkedIn links | Website, schema `sameAs` |
| Real photos (team, equipment, before/after) | Website, GBP |
| Prices or price ranges per service | Pricing page, service pages |
| Access to Google Business Profile, Search Console, domain DNS | Setup and verification |

Phone, email, address, hours, WhatsApp and social links are entered in **Admin > Settings**. No code change is needed.

---

## 6. Measurement and reporting

Set up in week 1:

- [ ] Google Search Console: verify the domain, submit `/sitemap.xml`.
- [ ] Bing Webmaster Tools: import from Search Console.
- [ ] Google Analytics 4 with conversion events: WhatsApp click, phone click, quote form submit.
- [ ] Weekly rank tracking for about 30 keywords (EN + AR) from a Qatar location.

Monthly client report: keyword positions, Search Console clicks and impressions, GBP calls / direction requests / website clicks, new reviews, leads received.

### Validation checklist after each release

- View source on home, a service page and (later) an area page in both `/en` and `/ar`: title, description, canonical and hreflang are correct.
- Run [Rich Results Test](https://search.google.com/test/rich-results) and [Schema Validator](https://validator.schema.org/) for LocalBusiness, Service, FAQPage and BreadcrumbList.
- Change a title in Admin > SEO and confirm it appears on the live page.
- Search Console URL inspection shows the page as indexed with no errors.

---

## 7. Expected timeline

| Period | Expected result |
| --- | --- |
| Month 1 | Technical fixes live, site indexed, GBP verified, directories started |
| Months 2 to 3 | Long-tail and area keywords on page 1 (for example "sofa cleaning The Pearl", "water tank cleaning Doha") |
| Months 4 to 6 | Competing for main terms like "cleaning services Qatar"; Map Pack position depends mostly on reviews and GBP activity |
| Ongoing | Content, reviews and links compound over time |

Google Ads can run in parallel for immediate top placement while organic rankings grow.
