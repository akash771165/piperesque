import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { getAllBlogData } from "@/lib/blog/get-all-blog-data";
import { getBlogData } from "@/lib/blog/get-blog-data";
import { isValidSlug } from "@/lib/blog/slug";
import { cities } from "@/lib/data/cities";
import { locations } from "@/lib/data/locations";
import { services } from "@/lib/data/services";
import {
  enforceAffiliateCompliance,
  normalizePagePath,
  readClosedLoopRevenueStore,
  readSeoOverridesStore,
  resolveDataStorePath,
  type PageSeoOverride,
  type SeoOverridesStore,
} from "@/lib/growth/closed-loop-store";
import {
  getStorageMode,
  readJsonWithServerlessFallback,
  resolveTmpMirrorPath,
  writeJsonWithServerlessFallback,
  type StorageMode,
} from "@/lib/growth/serverless-storage";
import { createSupabaseAdminClient, getSupabaseConfigStatus } from "@/lib/leads/supabase-server";
import { resolveAdminStorePath } from "@/lib/admin/auth";
import { sanitizeCanonicalUrl, type AdminRole } from "@/lib/admin/validation";

export interface AdminAuditEntry {
  id: string;
  timestamp: string;
  actorId: string;
  actorEmail: string;
  actorRole: AdminRole | "system";
  action: string;
  resourceType:
    | "auth"
    | "seo"
    | "blog"
    | "service"
    | "location"
    | "service_area"
    | "user"
    | "citation_backlink";
  resourceId: string;
  summary: string;
  ip: string;
}

interface AdminAuditStoreFile {
  version: 1;
  entries: AdminAuditEntry[];
}

export interface ManagedPageCatalogItem {
  path: string;
  section: "core" | "service" | "location" | "service_area" | "blog";
  label: string;
  defaultTitle: string;
  defaultDescription: string;
  override: PageSeoOverride | null;
}

export interface AdminContentOverride {
  entityType: "service" | "location" | "service_area";
  slug: string;
  headline: string;
  summary: string;
  phoneCta?: string;
  isPublished: boolean;
  updatedAt: string;
  updatedBy: string;
}

interface AdminContentOverridesFile {
  version: 1;
  items: Record<string, AdminContentOverride>;
}

export interface AdminBlogSummary {
  slug: string;
  title: string;
  description: string;
  category: string;
  author: string;
  publishedAt: string;
  readingTime: string;
  storageType: "json_cms" | "legacy_ts";
  keywords: string[];
  introduction: string[];
  sections: Array<{ heading: string; paragraphs: string[] }>;
  faqs: Array<{ question: string; answer: string }>;
  seoTitle?: string;
  seoDescription?: string;
  canonicalUrl?: string;
}

export interface AdminLeadRecord {
  id: string;
  createdAt: string;
  source: "supabase_form" | "leadsmart_webhook" | "site_intent" | "dashboard_simulation";
  channel: "form" | "call";
  name: string;
  phone: string;
  email: string;
  cityOrZip: string;
  service: string;
  status: string;
  revenue: number;
  isTest: boolean;
}

const MAX_AUDIT_ENTRIES = 500;

export function appendAdminAuditLog(
  entry: Omit<AdminAuditEntry, "id" | "timestamp">,
  rootDir: string = process.cwd()
): { entry: AdminAuditEntry; storageMode: StorageMode } {
  const filePath = resolveAdminStorePath("admin-audit-logs.json", rootDir);
  const { data } = readJsonWithServerlessFallback<Partial<AdminAuditStoreFile>>(filePath, {
    rootDir,
  });
  const existing = Array.isArray(data?.entries) ? data.entries : [];

  const created: AdminAuditEntry = {
    ...entry,
    id: `aud_${crypto.randomBytes(6).toString("hex")}`,
    timestamp: new Date().toISOString(),
  };

  const nextStore: AdminAuditStoreFile = {
    version: 1,
    entries: [created, ...existing].slice(0, MAX_AUDIT_ENTRIES),
  };

  const { storageMode } = writeJsonWithServerlessFallback(filePath, nextStore, {
    rootDir,
  });
  return { entry: created, storageMode };
}

export function readAdminAuditLogs(
  limit = 100,
  rootDir: string = process.cwd()
): AdminAuditEntry[] {
  const filePath = resolveAdminStorePath("admin-audit-logs.json", rootDir);
  const { data } = readJsonWithServerlessFallback<Partial<AdminAuditStoreFile>>(filePath, {
    rootDir,
  });
  const entries = Array.isArray(data?.entries) ? data.entries : [];
  return entries.slice(0, Math.min(Math.max(1, limit), MAX_AUDIT_ENTRIES));
}

export function listManagedPagesCatalog(
  rootDir: string = process.cwd()
): {
  items: ManagedPageCatalogItem[];
  overridesCount: number;
  lastOptimizedAt: string | null;
} {
  const seoStore = readSeoOverridesStore(rootDir);
  const items: ManagedPageCatalogItem[] = [];
  const seen = new Set<string>();

  const pushItem = (
    pagePath: string,
    section: ManagedPageCatalogItem["section"],
    label: string,
    defaultTitle: string,
    defaultDescription: string
  ) => {
    const normalized = normalizePagePath(pagePath);
    if (!normalized || seen.has(normalized)) return;
    seen.add(normalized);
    items.push({
      path: normalized,
      section,
      label,
      defaultTitle,
      defaultDescription,
      override: seoStore.pages[normalized] ?? null,
    });
  };

  // Core static pages
  pushItem(
    "/",
    "core",
    "Homepage",
    "24/7 Emergency Plumber Houston TX | Fast Local Dispatch",
    "Need a 24/7 emergency plumber in Houston, TX? Licensed local technicians for burst pipes, sewer backups, leaks & water heaters. Call (877) 587-3986 now."
  );
  pushItem(
    "/services",
    "core",
    "Services Hub",
    "Houston Plumbing Services | 24/7 Emergency & Repair",
    "Explore licensed local plumbing services across Houston, TX including emergency dispatch, sewer line repair, drain cleaning & water heaters. Call (877) 587-3986."
  );
  pushItem(
    "/service-areas",
    "core",
    "Service Areas Hub",
    "Houston & Surrounding Service Areas | Local Plumbers",
    "24/7 emergency plumbing dispatch across Houston, Cypress, Katy, Sugar Land, Pearland & Spring, TX. Fast local technicians available. Call (877) 587-3986."
  );
  pushItem(
    "/contact",
    "core",
    "Contact & Dispatch",
    "Contact PipeResque Houston | 24/7 Emergency Dispatch",
    "Reach our Houston, TX plumbing dispatch team 24/7 for urgent leaks, sewer backups & service requests across Greater Houston. Call (877) 587-3986."
  );
  pushItem(
    "/about",
    "core",
    "About PipeResque",
    "About PipeResque | Houston Local Plumbing Network",
    "Learn how PipeResque connects Houston homeowners with licensed local technicians for 24/7 emergency plumbing and same-day repairs. Call (877) 587-3986."
  );

  // Core services
  for (const svc of services) {
    pushItem(
      `/services/${svc.slug}`,
      "service",
      svc.title,
      svc.seoTitle || svc.title,
      svc.metaDescription || svc.description
    );
  }

  // Service areas
  for (const city of cities) {
    pushItem(
      `/service-areas/${city.slug}`,
      "service_area",
      `${city.name}, ${city.state}`,
      `24/7 Emergency Plumber ${city.name}, TX | Fast Local Service`,
      `Need a licensed plumber in ${city.name}, TX? Fast local response for burst pipes, drains, leaks & water heaters. Call (877) 587-3986 now.`
    );
  }

  // Key location + service landing pages (Houston + top suburbs)
  const coreLocationServices = [
    "emergency-plumbing",
    "sewer-line-repair",
    "drain-cleaning",
    "leak-detection",
    "water-heater-repair",
    "pipe-repair",
  ];
  for (const loc of locations.slice(0, 12)) {
    for (const svcSlug of coreLocationServices) {
      const svc = services.find((s) => s.slug === svcSlug);
      pushItem(
        `/location/${loc.slug}/${svcSlug}`,
        "location",
        `${loc.city} · ${svc?.shortTitle ?? svcSlug}`,
        `24/7 ${svc?.shortTitle ?? svcSlug} ${loc.city}, TX | Call Now`,
        `Fast local ${svc?.shortTitle.toLowerCase() ?? svcSlug} dispatch in ${loc.city}, TX by licensed technicians. Same-day service available. Call (877) 587-3986.`
      );
    }
  }

  // Blogs
  for (const blog of getAllBlogData()) {
    pushItem(
      `/blog/${blog.slug}`,
      "blog",
      blog.title,
      blog.title,
      blog.description
    );
  }

  // Include any additional existing overrides not already listed
  for (const [pagePath, entry] of Object.entries(seoStore.pages)) {
    if (!seen.has(pagePath)) {
      const section: ManagedPageCatalogItem["section"] = pagePath.startsWith("/services")
        ? "service"
        : pagePath.startsWith("/location")
          ? "location"
          : pagePath.startsWith("/service-areas")
            ? "service_area"
            : pagePath.startsWith("/blog")
              ? "blog"
              : "core";
      pushItem(pagePath, section, pagePath, entry.title, entry.description);
    }
  }

  return {
    items,
    overridesCount: Object.keys(seoStore.pages).length,
    lastOptimizedAt: seoStore.lastOptimizedAt,
  };
}

export function upsertAdminSeoOverride(
  input: {
    page: string;
    title: string;
    description: string;
    canonicalUrl?: string;
    h1?: string;
    noindex?: boolean;
    topQuery?: string;
  },
  actorEmail: string,
  rootDir: string = process.cwd()
): { override: PageSeoOverride; complianceModified: boolean; storageMode: StorageMode } {
  const normalizedPage = normalizePagePath(input.page);
  if (!normalizedPage) {
    throw new Error("Invalid page path.");
  }

  const rawTitle = input.title.trim();
  const rawDescription = input.description.trim();
  const cleanTitle = enforceAffiliateCompliance(rawTitle);
  const cleanDescription = enforceAffiliateCompliance(rawDescription);
  const cleanH1 = input.h1?.trim()
    ? enforceAffiliateCompliance(input.h1.trim())
    : undefined;
  const canonicalUrl = sanitizeCanonicalUrl(input.canonicalUrl);

  const complianceModified =
    cleanTitle !== rawTitle ||
    cleanDescription !== rawDescription ||
    (Boolean(input.h1?.trim()) && cleanH1 !== input.h1?.trim());

  const currentStore = readSeoOverridesStore(rootDir);
  const existing = currentStore.pages[normalizedPage];
  const nowIso = new Date().toISOString();

  const nextOverride: PageSeoOverride = {
    page: normalizedPage,
    title: cleanTitle,
    description: cleanDescription,
    ...(canonicalUrl ? { canonicalUrl } : {}),
    ...(cleanH1 ? { h1: cleanH1 } : {}),
    ...(typeof input.noindex === "boolean" ? { noindex: input.noindex } : {}),
    updatedBy: actorEmail,
    topQuery: input.topQuery?.trim() || existing?.topQuery || "",
    previousCtr: existing?.previousCtr ?? 0,
    impressions: existing?.impressions ?? 0,
    position: existing?.position ?? 0,
    optimizedAt: nowIso,
  };

  const nextStore: SeoOverridesStore = {
    ...currentStore,
    lastOptimizedAt: nowIso,
    pages: {
      ...currentStore.pages,
      [normalizedPage]: nextOverride,
    },
  };

  const filePath = resolveDataStorePath("seo-overrides.json", rootDir);
  const { storageMode } = writeJsonWithServerlessFallback(filePath, nextStore, {
    rootDir,
  });

  return {
    override: nextOverride,
    complianceModified,
    storageMode,
  };
}

export function deleteAdminSeoOverride(
  pagePath: string,
  rootDir: string = process.cwd()
): { deleted: boolean; storageMode: StorageMode } {
  const normalizedPage = normalizePagePath(pagePath);
  if (!normalizedPage) {
    throw new Error("Invalid page path.");
  }

  const currentStore = readSeoOverridesStore(rootDir);
  if (!currentStore.pages[normalizedPage]) {
    return { deleted: false, storageMode: getStorageMode({ rootDir }) };
  }

  const nextPages = { ...currentStore.pages };
  delete nextPages[normalizedPage];

  const nextStore: SeoOverridesStore = {
    ...currentStore,
    lastOptimizedAt: new Date().toISOString(),
    pages: nextPages,
  };

  const filePath = resolveDataStorePath("seo-overrides.json", rootDir);
  const { storageMode } = writeJsonWithServerlessFallback(filePath, nextStore, {
    rootDir,
  });
  return { deleted: true, storageMode };
}

export function readAdminContentOverrides(
  rootDir: string = process.cwd()
): Record<string, AdminContentOverride> {
  const filePath = resolveAdminStorePath("admin-content-overrides.json", rootDir);
  const { data } = readJsonWithServerlessFallback<Partial<AdminContentOverridesFile>>(
    filePath,
    { rootDir }
  );
  return data?.items && typeof data.items === "object" ? data.items : {};
}

export function upsertAdminContentOverride(
  input: {
    entityType: "service" | "location" | "service_area";
    slug: string;
    headline: string;
    summary: string;
    phoneCta?: string;
    isPublished: boolean;
  },
  actorEmail: string,
  rootDir: string = process.cwd()
): { override: AdminContentOverride; storageMode: StorageMode } {
  const key = `${input.entityType}:${input.slug}`;
  const current = readAdminContentOverrides(rootDir);
  const nextItem: AdminContentOverride = {
    entityType: input.entityType,
    slug: input.slug,
    headline: enforceAffiliateCompliance(input.headline.trim()),
    summary: enforceAffiliateCompliance(input.summary.trim()),
    ...(input.phoneCta?.trim()
      ? { phoneCta: enforceAffiliateCompliance(input.phoneCta.trim()) }
      : {}),
    isPublished: input.isPublished,
    updatedAt: new Date().toISOString(),
    updatedBy: actorEmail,
  };

  const nextFile: AdminContentOverridesFile = {
    version: 1,
    items: {
      ...current,
      [key]: nextItem,
    },
  };

  const filePath = resolveAdminStorePath("admin-content-overrides.json", rootDir);
  const { storageMode } = writeJsonWithServerlessFallback(filePath, nextFile, {
    rootDir,
  });
  return { override: nextItem, storageMode };
}

function resolveSafeBlogJsonPath(slug: string, rootDir: string = process.cwd()): string {
  if (!isValidSlug(slug)) {
    throw new Error("Invalid blog slug format.");
  }
  const baseDir = path.resolve(rootDir, "content", "blogs");
  const resolved = path.resolve(baseDir, `${slug}.json`);
  if (!resolved.startsWith(`${baseDir}${path.sep}`)) {
    throw new Error("Blog path escapes allowed directory.");
  }
  return resolved;
}

export function listAdminBlogPosts(rootDir: string = process.cwd()): AdminBlogSummary[] {
  const allCards = getAllBlogData();
  const blogsDir = path.resolve(rootDir, "content", "blogs");

  return allCards.map((card) => {
    const detail = getBlogData(card.slug);
    const jsonPath = path.resolve(blogsDir, `${card.slug}.json`);
    const isJson = fs.existsSync(jsonPath);

    return {
      slug: card.slug,
      title: detail?.title || card.title,
      description: detail?.description || card.description,
      category: detail?.category || card.category,
      author:
        typeof detail?.author === "string"
          ? detail.author
          : detail?.author?.name || "PipeResque Editorial",
      publishedAt: detail?.publishedAt || card.publishedAt || "",
      readingTime: detail?.readingTime || card.readingTime || "5 min read",
      storageType: isJson ? "json_cms" : "legacy_ts",
      keywords: detail?.keywords ?? card.keywords ?? [],
      introduction: detail?.introduction ?? [],
      sections: (detail?.sections ?? []).map((s) => ({
        heading: s.title || "",
        paragraphs: Array.isArray(s.content) ? s.content : [],
      })),
      faqs: detail?.faqs ?? [],
      seoTitle: detail?.seo?.title,
      seoDescription: detail?.seo?.description,
      canonicalUrl: detail?.seo?.canonical,
    };
  });
}

export function upsertAdminBlogPost(
  input: {
    slug: string;
    title: string;
    description: string;
    category: string;
    author: string;
    readingTime: string;
    keywords: string[];
    introduction: string[];
    sections: Array<{ heading: string; paragraphs: string[] }>;
    faqs: Array<{ question: string; answer: string }>;
    seoTitle?: string;
    seoDescription?: string;
    canonicalUrl?: string;
  },
  actorEmail: string,
  rootDir: string = process.cwd()
): { slug: string; storageMode: StorageMode } {
  const filePath = resolveSafeBlogJsonPath(input.slug, rootDir);
  const existing = getBlogData(input.slug);
  const nowIso = new Date().toISOString();
  const canonical = sanitizeCanonicalUrl(input.canonicalUrl);

  const payload = {
    slug: input.slug,
    title: enforceAffiliateCompliance(input.title.trim()),
    description: enforceAffiliateCompliance(input.description.trim()),
    category: input.category.trim(),
    author: input.author.trim(),
    image: existing?.image || "/images/blog/default.jpg",
    imageAlt: enforceAffiliateCompliance(input.title.trim()),
    publishedAt: existing?.publishedAt || nowIso.slice(0, 10),
    updatedAt: nowIso.slice(0, 10),
    updatedBy: actorEmail,
    readingTime: input.readingTime.trim(),
    keywords: input.keywords,
    introduction: input.introduction.map((p) => enforceAffiliateCompliance(p)),
    sections: input.sections.map((s) => ({
      title: enforceAffiliateCompliance(s.heading),
      content: s.paragraphs.map((p) => enforceAffiliateCompliance(p)),
    })),
    faqs: input.faqs.map((f) => ({
      question: enforceAffiliateCompliance(f.question),
      answer: enforceAffiliateCompliance(f.answer),
    })),
    callToAction: {
      title: "24/7 Emergency Plumbing Dispatch in Houston, TX",
      description:
        "Speak with our dispatch team for fast local response from licensed technicians.",
      button: "Call (877) 587-3986 Now",
      phone: "+1-877-587-3986",
    },
    seo: {
      title: input.seoTitle?.trim()
        ? enforceAffiliateCompliance(input.seoTitle.trim())
        : enforceAffiliateCompliance(input.title.trim()),
      description: input.seoDescription?.trim()
        ? enforceAffiliateCompliance(input.seoDescription.trim())
        : enforceAffiliateCompliance(input.description.trim()),
      ...(canonical ? { canonical } : {}),
    },
  };

  const { storageMode } = writeJsonWithServerlessFallback(filePath, payload, {
    rootDir,
  });

  return { slug: input.slug, storageMode };
}

export function deleteAdminBlogPost(
  slug: string,
  rootDir: string = process.cwd()
): { deleted: boolean; reason?: string } {
  const filePath = resolveSafeBlogJsonPath(slug, rootDir);
  let removed = false;

  if (fs.existsSync(filePath)) {
    fs.unlinkSync(filePath);
    removed = true;
  }

  try {
    const tmpPath = resolveTmpMirrorPath(filePath, rootDir);
    if (fs.existsSync(tmpPath)) {
      fs.unlinkSync(tmpPath);
      removed = true;
    }
  } catch {
    // Ignore tmp check failure
  }

  if (!removed) {
    return {
      deleted: false,
      reason: "Legacy TypeScript blog posts are read-only in code; only JSON CMS posts can be deleted.",
    };
  }

  return { deleted: true };
}

export async function listAdminLeads(
  rootDir: string = process.cwd()
): Promise<{
  leads: AdminLeadRecord[];
  supabaseConnected: boolean;
  totals: {
    totalLeads: number;
    qualifiedCalls: number;
    formInquiries: number;
    totalRevenue: number;
  };
}> {
  const records: AdminLeadRecord[] = [];
  let supabaseConnected = false;

  // 1. Query Supabase PostgreSQL referral_leads when configured
  const supaStatus = getSupabaseConfigStatus();
  if (supaStatus.configured) {
    const client = createSupabaseAdminClient();
    if (client) {
      try {
        const { data, error } = await client
          .from("referral_leads")
          .select(
            "lead_reference_id, created_at, full_name, phone, email, zip_code, service_category, qualification_status, referral_status, revenue_amount"
          )
          .order("created_at", { ascending: false })
          .limit(100);

        if (!error && Array.isArray(data)) {
          supabaseConnected = true;
          for (const row of data) {
            records.push({
              id: String(row.lead_reference_id || ""),
              createdAt: String(row.created_at || ""),
              source: "supabase_form",
              channel: "form",
              name: String(row.full_name || "Website Inquiry"),
              phone: String(row.phone || ""),
              email: String(row.email || ""),
              cityOrZip: String(row.zip_code || "Houston"),
              service: String(row.service_category || "Plumbing"),
              status: String(row.qualification_status || row.referral_status || "NEW"),
              revenue: Number(row.revenue_amount || 0),
              isTest: false,
            });
          }
        }
      } catch {
        // Non-fatal: continue returning closed-loop store leads
      }
    }
  }

  // 2. Merge closed-loop webhook / call conversion records
  const revStore = readClosedLoopRevenueStore(rootDir);
  for (const log of revStore.logs) {
    records.push({
      id: log.callId || log.id,
      createdAt: log.timestamp,
      source: log.source,
      channel: log.channel,
      name: log.isTest ? "[TEST] Simulated Caller" : log.channel === "call" ? "Inbound Call Lead" : "Web Form Lead",
      phone: log.callId ? `Call #${log.callId}` : "—",
      email: "—",
      cityOrZip: log.zip ? `${log.city} (${log.zip})` : log.city,
      service: log.service,
      status: log.status,
      revenue: log.payout,
      isTest: Boolean(log.isTest),
    });
  }

  records.sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const nonTest = records.filter((r) => !r.isTest);
  return {
    leads: records.slice(0, 150),
    supabaseConnected,
    totals: {
      totalLeads: nonTest.length,
      qualifiedCalls: nonTest.filter((r) => r.channel === "call").length,
      formInquiries: nonTest.filter((r) => r.channel === "form").length,
      totalRevenue: Number(
        nonTest.reduce((sum, r) => sum + (Number.isFinite(r.revenue) ? r.revenue : 0), 0).toFixed(2)
      ),
    },
  };
}
