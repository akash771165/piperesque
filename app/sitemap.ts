import type { MetadataRoute } from "next";

import { getAllBlogData } from "@/lib/blog/get-all-blog-data";
import { siteConfig } from "@/lib/config/site";
import { services } from "@/lib/data/services";
import { cities } from "@/lib/data/cities";
import { locations } from "@/lib/data/locations";
import { ENTERPRISE_SERVICES } from "@/data/services";
import { HOUSTON_AREAS } from "@/data/areas";

const baseUrl = siteConfig.website.replace(/\/+$/, "");

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const blogs = getAllBlogData();

  // 1. Core Static & Linkable Asset Pages
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${baseUrl}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${baseUrl}/houston-plumbing-cost-guide`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    },
    {
      url: `${baseUrl}/services`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/areas`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/service-areas`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.85,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.65,
    },
    {
      url: `${baseUrl}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${baseUrl}/privacy-policy`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
    {
      url: `${baseUrl}/terms`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  // 2. 8 High-Ticket Commercial & Emergency Service Pages (Top Priority)
  const enterpriseServiceSlugs = new Set(ENTERPRISE_SERVICES.map((s) => s.slug));
  const enterpriseServicePages: MetadataRoute.Sitemap = ENTERPRISE_SERVICES.map(
    (service) => ({
      url: `${baseUrl}/services/${service.slug}`,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 0.95,
    })
  );

  // 3. 16 Greater Houston Hyper-Local Area Pages
  const areaPages: MetadataRoute.Sitemap = HOUSTON_AREAS.map((area) => ({
    url: `${baseUrl}/areas/${area.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: area.slug === "houston-metro" ? 0.95 : 0.9,
  }));

  // 4. Additional Legacy Service Pages (Deduplicated)
  const legacyServicePages: MetadataRoute.Sitemap = services
    .filter((service) => !enterpriseServiceSlugs.has(service.slug))
    .map((service) => ({
      url: `${baseUrl}/services/${service.slug}`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: service.slug === "emergency-plumbing" ? 0.9 : 0.8,
    }));

  // 5. Legacy Service Area City Pages
  const cityPages: MetadataRoute.Sitemap = cities.map((city) => ({
    url: `${baseUrl}/service-areas/${city.slug}`,
    lastModified: now,
    changeFrequency: "monthly",
    priority: 0.75,
  }));

  // 6. Location + Service Matrix Pages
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

  const locationServicePages: MetadataRoute.Sitemap = [];
  for (const loc of locations) {
    const allowedServices =
      loc.slug === "houston" ? allHoustonLocationServices : coreLocationServices;
    for (const serviceSlug of allowedServices) {
      locationServicePages.push({
        url: `${baseUrl}/location/${loc.slug}/${serviceSlug}`,
        lastModified: now,
        changeFrequency: "monthly",
        priority: loc.slug === "houston" ? 0.85 : 0.7,
      });
    }
  }

  // 7. Blog Guides (excluding 301-redirected cannibalized URLs)
  const redirectedBlogSlugs = new Set([
    "best-plumber-houston-tx",
    "24-hour-plumber-houston-tx",
    "24-hour-emergency-plumber-houston",
  ]);

  const blogPages: MetadataRoute.Sitemap = blogs
    .filter((blog) => !redirectedBlogSlugs.has(blog.slug))
    .map((blog) => {
      const publishedDate = new Date(blog.publishedAt);
      return {
        url: `${baseUrl}/blog/${blog.slug}`,
        lastModified: Number.isNaN(publishedDate.getTime()) ? now : publishedDate,
        changeFrequency: "monthly",
        priority: 0.7,
      };
    });

  return [
    ...staticPages,
    ...enterpriseServicePages,
    ...areaPages,
    ...legacyServicePages,
    ...cityPages,
    ...locationServicePages,
    ...blogPages,
  ];
}
