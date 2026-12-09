import type { MetadataRoute } from "next";

import { getAllBlogData } from "@/lib/blog/get-all-blog-data";
import { siteConfig } from "@/lib/config/site";
import { services } from "@/lib/data/services";
import { cities } from "@/lib/data/cities";
import { locations } from "@/lib/data/locations";
import { ENTERPRISE_SERVICES } from "@/data/services";

const baseUrl = siteConfig.website.replace(/\/+$/, "");

/**
 * Manual site-wide fallback date (ISO YYYY-MM-DD).
 * Update manually on meaningful template/content deploys — never use new Date().toISOString().
 */
const SITE_LAST_UPDATED = "2026-12-09";

/**
 * Constant per-URL lastmod map for priority pages and hubs.
 */
const URL_LAST_MODIFIED: Record<string, string> = {
  "/": "2026-12-09",
  "/services": "2026-12-09",
  "/service-areas": "2026-12-09",
  "/houston-plumbing-cost-guide": "2026-12-09",
  "/blog": "2026-12-09",
  "/about": "2026-12-04",
  "/contact": "2026-12-04",
  "/services/emergency-plumbing": "2026-12-09",
  "/services/sewer-line-repair": "2026-12-09",
  "/services/slab-leak-repair": "2026-12-09",
  "/services/water-heater-repair": "2026-12-06",
  "/services/gas-water-heater-repair": "2026-12-06",
  "/services/leak-detection": "2026-12-09",
  "/services/drain-cleaning": "2026-12-09",
  "/services/expansion-tank-repair": "2026-12-09",
  "/services/gas-line-repair": "2026-12-09",
  "/services/commercial-plumbing": "2026-12-09",
  "/service-areas/cypress": "2026-12-09",
  "/location/spring/drain-cleaning": "2026-12-09",
  "/location/richmond/emergency-plumbing": "2026-12-09",
};

/**
 * Every 301-redirected or non-canonical URL MUST stay excluded from sitemap.ts
 * so crawlers index ONLY canonical winner URLs.
 */
const EXCLUDED_PATHS = new Set<string>([
  // Utility / legal / non-target hubs
  "/areas",
  "/areas/houston-metro",
  "/service-areas/houston",
  "/privacy-policy",
  "/terms",

  // Consolidated suburb/area duplicates
  "/areas/cypress",
  "/areas/memorial",
  "/areas/spring",
  "/areas/katy",
  "/areas/sugar-land",
  "/areas/pearland",
  "/areas/pasadena",
  "/areas/the-heights",
  "/areas/bellaire",
  "/areas/humble",
  "/areas/baytown",
  "/service-areas/spring",
  "/service-areas/tomball",
  "/service-areas/conroe",
  "/service-areas/league-city",
  "/location/houston",
  "/location/cypress",
  "/location/spring",
  "/location/katy",
  "/location/sugar-land",
  "/location/pearland",
  "/location/pasadena",
  "/location/richmond",
  "/location/missouri-city",
  "/location/the-woodlands",
  "/location/tomball",
  "/location/conroe",
  "/location/league-city",

  // Consolidated Houston service duplicates
  "/services/24-7-emergency-plumber",
  "/services/slab-leak-detection",

  // Consolidated / redirected blog posts
  "/blog/24-hour-plumber-houston-tx",
  "/blog/24-hour-emergency-plumber-houston",
  "/blog/best-plumber-houston-tx",
  "/blog/gas-line-repair-houston-tx",
  "/blog/commercial-plumbing-houston-tx",
  "/blog/emergency-plumber-houston-cost-guide",
  "/blog/emergency-plumber-houston-cost-2026",
  "/blog/faucet-repair-houston-tx",
  "/blog/garbage-disposal-repair-houston-tx",
  "/blog/toilet-repair-houston-tx",
  "/blog/shower-repair-houston-tx",
  "/blog/bathtub-repair-houston-tx",
  "/blog/emergency-drain-cleaning-houston-tx",
  "/blog/burst-pipe-repair-houston",
]);

/**
 * Only these 9 primary suburb slugs emit /location/{slug}/{service} pages.
 * Excludes `houston` (owned by /services/*) and inner-loop/neighborhood areas
 * (`huntwick-forest`, `hedwig-village`, `memorial-city`, `the-heights`, `west-university`),
 * which keep their canonical /service-areas/{area} pages.
 */
const ALLOWED_LOCATION_SLUGS = new Set<string>([
  "katy",
  "sugar-land",
  "cypress",
  "spring",
  "pearland",
  "pasadena",
  "richmond",
  "missouri-city",
  "the-woodlands",
]);

const CORE_LOCATION_SERVICES = [
  "emergency-plumbing",
  "sewer-line-repair",
  "drain-cleaning",
  "leak-detection",
  "water-heater-repair",
  "pipe-repair",
] as const;

function resolveLastModified(path: string, explicitDate?: string): string {
  if (explicitDate && /^\d{4}-\d{2}-\d{2}/.test(explicitDate)) {
    return explicitDate.slice(0, 10);
  }
  return URL_LAST_MODIFIED[path] ?? SITE_LAST_UPDATED;
}

export default function sitemap(): MetadataRoute.Sitemap {
  const blogs = getAllBlogData();
  const seenUrls = new Set<string>();
  const entries: MetadataRoute.Sitemap = [];

  const pushCanonical = (path: string, explicitDate?: string) => {
    const normalizedPath = path === "/" ? "/" : path.replace(/\/+$/, "");
    if (EXCLUDED_PATHS.has(normalizedPath)) return;
    if (normalizedPath.startsWith("/areas/")) return;
    if (normalizedPath.startsWith("/location/houston/")) return;

    const fullUrl =
      normalizedPath === "/" ? `${baseUrl}/` : `${baseUrl}${normalizedPath}`;
    if (seenUrls.has(fullUrl)) return;
    seenUrls.add(fullUrl);

    entries.push({
      url: fullUrl,
      lastModified: resolveLastModified(normalizedPath, explicitDate),
    });
  };

  // 1. Core Static & Linkable Hub Pages (excludes /areas, /privacy-policy, /terms)
  pushCanonical("/");
  pushCanonical("/houston-plumbing-cost-guide");
  pushCanonical("/services");
  pushCanonical("/service-areas");
  pushCanonical("/blog");
  pushCanonical("/about");
  pushCanonical("/contact");

  // 2. Canonical Houston Service Pages (/services/* owns Houston-wide intent)
  for (const service of ENTERPRISE_SERVICES) {
    pushCanonical(`/services/${service.slug}`);
  }

  for (const service of services) {
    pushCanonical(`/services/${service.slug}`);
  }

  // 3. Canonical Service Area City & Neighborhood Pages (excludes /service-areas/houston and redirected slugs)
  for (const city of cities) {
    if (city.slug === "houston") continue;
    pushCanonical(`/service-areas/${city.slug}`);
  }

  // 4. Canonical Suburb Location + Service Pages (9 primary suburbs only)
  for (const loc of locations) {
    if (!ALLOWED_LOCATION_SLUGS.has(loc.slug)) continue;
    for (const serviceSlug of CORE_LOCATION_SERVICES) {
      pushCanonical(`/location/${loc.slug}/${serviceSlug}`);
    }
  }

  // 5. Canonical Blog Guides (uses blog publishedAt date when valid, excludes redirected slugs)
  for (const blog of blogs) {
    pushCanonical(`/blog/${blog.slug}`, blog.publishedAt);
  }

  return entries;
}
