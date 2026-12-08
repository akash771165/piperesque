import type { MetadataRoute } from "next";

import { getAllBlogData } from "@/lib/blog/get-all-blog-data";
import { siteConfig } from "@/lib/config/site";
import { services } from "@/lib/data/services";
import { cities } from "@/lib/data/cities";
import { locations } from "@/lib/data/locations";
import { ENTERPRISE_SERVICES } from "@/data/services";
import { HOUSTON_AREAS } from "@/data/areas";

const baseUrl = siteConfig.website.replace(/\/+$/, "");

/**
 * Every 301-redirected URL in next.config.ts MUST stay excluded from sitemap.ts
 * so Googlebot crawls ONLY canonical winner URLs.
 */
const REDIRECTED_PATHS = new Set<string>([
  // Consolidated suburb/area duplicates
  "/areas/cypress",
  "/location/cypress",
  "/areas/spring",
  "/service-areas/spring",
  "/location/spring",
  "/areas/katy",
  "/areas/sugar-land",
  "/areas/pearland",
  "/areas/pasadena",
  "/areas/the-heights",
  "/areas/bellaire",
  "/areas/humble",
  "/areas/baytown",

  // Consolidated Houston service duplicates
  "/services/24-7-emergency-plumber",
  "/location/houston/emergency-plumbing",
  "/location/houston",
  "/location/houston/sewer-line-repair",
  "/location/houston/water-heater-repair",
  "/services/slab-leak-detection",

  // Consolidated emergency blog duplicates
  "/blog/24-hour-plumber-houston-tx",
  "/blog/24-hour-emergency-plumber-houston",
  "/blog/best-plumber-houston-tx",

  // Deleted city service-area pages
  "/service-areas/tomball",
  "/service-areas/conroe",
  "/service-areas/league-city",
]);

const PRIORITY_WINNER_PATHS = new Set<string>([
  "/service-areas/cypress",
  "/services/emergency-plumbing",
  "/services/sewer-line-repair",
  "/services/slab-leak-repair",
  "/services/water-heater-repair",
  "/services/gas-water-heater-repair",
  "/location/spring/drain-cleaning",
]);

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const blogs = getAllBlogData();
  const seenUrls = new Set<string>();
  const entries: MetadataRoute.Sitemap = [];

  const pushCanonical = (
    path: string,
    opts: {
      lastModified?: Date;
      changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
      priority: number;
    }
  ) => {
    const normalizedPath = path === "/" ? "/" : path.replace(/\/+$/, "");
    if (REDIRECTED_PATHS.has(normalizedPath)) return;
    const fullUrl = normalizedPath === "/" ? `${baseUrl}/` : `${baseUrl}${normalizedPath}`;
    if (seenUrls.has(fullUrl)) return;
    seenUrls.add(fullUrl);
    entries.push({
      url: fullUrl,
      lastModified: opts.lastModified ?? now,
      changeFrequency: opts.changeFrequency,
      priority: PRIORITY_WINNER_PATHS.has(normalizedPath) ? 0.95 : opts.priority,
    });
  };

  // 1. Core Static & Linkable Asset Pages
  pushCanonical("/", { changeFrequency: "daily", priority: 1.0 });
  pushCanonical("/houston-plumbing-cost-guide", { changeFrequency: "weekly", priority: 0.95 });
  pushCanonical("/services", { changeFrequency: "weekly", priority: 0.9 });
  pushCanonical("/areas", { changeFrequency: "weekly", priority: 0.85 });
  pushCanonical("/service-areas", { changeFrequency: "weekly", priority: 0.9 });
  pushCanonical("/blog", { changeFrequency: "weekly", priority: 0.8 });
  pushCanonical("/about", { changeFrequency: "monthly", priority: 0.65 });
  pushCanonical("/contact", { changeFrequency: "monthly", priority: 0.7 });
  pushCanonical("/privacy-policy", { changeFrequency: "yearly", priority: 0.3 });
  pushCanonical("/terms", { changeFrequency: "yearly", priority: 0.3 });

  // 2. Canonical Priority & Enterprise Service Pages (excluding 301-redirected duplicates)
  for (const service of ENTERPRISE_SERVICES) {
    pushCanonical(`/services/${service.slug}`, {
      changeFrequency: "weekly",
      priority: 0.9,
    });
  }

  for (const service of services) {
    pushCanonical(`/services/${service.slug}`, {
      changeFrequency: "weekly",
      priority: service.slug === "emergency-plumbing" || service.slug === "sewer-line-repair" || service.slug === "slab-leak-repair" ? 0.95 : 0.85,
    });
  }

  // 3. Canonical Service Area City Pages (excludes /service-areas/spring which 301s to /location/spring/drain-cleaning)
  for (const city of cities) {
    pushCanonical(`/service-areas/${city.slug}`, {
      changeFrequency: city.slug === "cypress" ? "weekly" : "monthly",
      priority: city.slug === "cypress" ? 0.95 : 0.8,
    });
  }

  // 4. Non-Duplicate Greater Houston Area Pages (only /areas/* slugs that do NOT 301 to /service-areas/*)
  for (const area of HOUSTON_AREAS) {
    pushCanonical(`/areas/${area.slug}`, {
      changeFrequency: "weekly",
      priority: area.slug === "houston-metro" ? 0.9 : 0.8,
    });
  }

  // 5. Canonical Location + Service Matrix Pages (excludes redirected /location/houston/{emergency-plumbing,sewer-line-repair,water-heater-repair})
  const coreLocationServices = [
    "emergency-plumbing",
    "sewer-line-repair",
    "drain-cleaning",
    "leak-detection",
    "water-heater-repair",
    "pipe-repair",
  ];

  const allHoustonLocationServices = [
    ...coreLocationServices,
    "toilet-repair",
    "faucet-repair",
    "commercial-plumbing",
    "residential-plumbing",
    "expansion-tank-repair",
    "polybutylene-pipe-replacement",
    "slab-leak-repair",
    "hydro-jetting",
    "trenchless-sewer-repair",
    "sewer-camera-inspection",
    "gas-line-repair",
  ];

  for (const loc of locations) {
    const allowedServices =
      loc.slug === "houston" ? allHoustonLocationServices : coreLocationServices;
    for (const serviceSlug of allowedServices) {
      pushCanonical(`/location/${loc.slug}/${serviceSlug}`, {
        changeFrequency: loc.slug === "spring" && serviceSlug === "drain-cleaning" ? "weekly" : "monthly",
        priority: loc.slug === "houston" ? 0.8 : 0.75,
      });
    }
  }

  // 6. Canonical Blog Guides (excludes 301-redirected duplicates)
  for (const blog of blogs) {
    const publishedDate = new Date(blog.publishedAt);
    pushCanonical(`/blog/${blog.slug}`, {
      lastModified: Number.isNaN(publishedDate.getTime()) ? now : publishedDate,
      changeFrequency: "monthly",
      priority: 0.75,
    });
  }

  return entries;
}
