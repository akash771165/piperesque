import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { readGscRowsFromDataStores } from "@/lib/growth/gsc-opportunities";
import {
  DEFAULT_GSC_SITE_URL,
  resolveSafeStorePath,
  selectTopHighImpressionLowCtrQueries,
  type GscTopQueriesStore,
  type RawGscQueryRow,
} from "@/lib/services/gsc";

export const MAX_REVENUE_LOGS = 250;
export const MAX_GSC_PAGES = 500;

export interface RevenueLogEntry {
  id: string;
  timestamp: string;
  eventType: "conversion" | "intent";
  channel: "call" | "form";
  payout: number;
  status: string;
  city: string;
  service: string;
  page?: string;
  source: "leadsmart_webhook" | "site_intent" | "dashboard_simulation";
}

export interface ClosedLoopRevenueStore {
  lastUpdated: string | null;
  qualifiedLeads: number;
  revenue: number;
  soldCalls: number;
  soldForms: number;
  callIntents: number;
  formIntents: number;
  dailyQualifiedLeads: Record<string, number>;
  dailyRevenue: Record<string, number>;
  logs: RevenueLogEntry[];
}

export interface GscPageMetric {
  page: string;
  topQuery: string;
  clicks: number;
  impressions: number;
  ctr: number; // stored as percentage 0..100 (e.g. 1.51 means 1.51%)
  position: number;
}

export interface GscDailyMetric {
  date: string; // ISO YYYY-MM-DD
  clicks: number;
  impressions: number;
  ctr: number; // stored as percentage 0..100 (e.g. 2.15 means 2.15%)
  position?: number;
}

export interface GscPerformanceStore {
  lastSyncedAt: string | null;
  source: "post_sync" | "google_search_console_api" | "local_cache" | "none";
  totals: {
    clicks: number;
    impressions: number;
    avgCtr: number; // percentage 0..100
  };
  pages: GscPageMetric[];
  dailyHistory?: GscDailyMetric[];
}

export interface PageSeoOverride {
  page: string;
  title: string;
  description: string;
  topQuery: string;
  previousCtr: number;
  impressions: number;
  position: number;
  optimizedAt: string;
}

export interface TrendingServiceHighlight {
  service: string;
  serviceSlug: string;
  city: string;
  citySlug: string;
  conversions: number;
  revenue: number;
  badgeText: string;
  updatedAt: string;
}

export interface SeoOverridesStore {
  lastOptimizedAt: string | null;
  pages: Record<string, PageSeoOverride>;
  topServices: Array<{ service: string; conversions: number; revenue: number }>;
  topCities: Array<{ city: string; conversions: number; revenue: number }>;
  trendingHighlight: TrendingServiceHighlight | null;
}

const KNOWN_SERVICE_SLUGS: Record<string, { label: string; slug: string }> = {
  "emergency plumbing": {
    label: "Emergency Plumbing",
    slug: "emergency-plumbing",
  },
  "sewer line repair": {
    label: "Sewer Line Repair",
    slug: "sewer-line-repair",
  },
  "water heater repair": {
    label: "Water Heater Repair",
    slug: "water-heater-repair",
  },
  "drain cleaning": {
    label: "Drain Cleaning",
    slug: "drain-cleaning",
  },
  "leak detection": {
    label: "Leak Detection",
    slug: "leak-detection",
  },
  "pipe repair": {
    label: "Pipe Repair",
    slug: "pipe-repair",
  },
  "toilet repair": {
    label: "Toilet Repair",
    slug: "toilet-repair",
  },
  "faucet repair": {
    label: "Faucet Repair",
    slug: "faucet-repair",
  },
  "residential plumbing": {
    label: "Residential Plumbing",
    slug: "residential-plumbing",
  },
  "commercial plumbing": {
    label: "Commercial Plumbing",
    slug: "commercial-plumbing",
  },
};

const KNOWN_CITY_SLUGS: Record<string, { label: string; slug: string }> = {
  houston: { label: "Houston", slug: "houston" },
  katy: { label: "Katy", slug: "katy" },
  "sugar land": { label: "Sugar Land", slug: "sugar-land" },
  cypress: { label: "Cypress", slug: "cypress" },
  spring: { label: "Spring", slug: "spring" },
  pearland: { label: "Pearland", slug: "pearland" },
  pasadena: { label: "Pasadena", slug: "pasadena" },
  richmond: { label: "Richmond", slug: "richmond" },
  "missouri city": { label: "Missouri City", slug: "missouri-city" },
  "the woodlands": { label: "The Woodlands", slug: "the-woodlands" },
  humble: { label: "Humble", slug: "humble" },
  league: { label: "League City", slug: "league-city" },
  "league city": { label: "League City", slug: "league-city" },
  baytown: { label: "Baytown", slug: "baytown" },
};

function sanitizeText(raw: unknown, maxLen = 160, fallback = ""): string {
  if (typeof raw !== "string") return fallback;
  const cleaned = raw
    .replace(/[\r\n\t]+/g, " ")
    .replace(/[\u0000-\u001F\u007F]/g, "")
    .replace(/[<>]/g, "")
    .replace(/\s{2,}/g, " ")
    .trim();
  if (!cleaned) return fallback;
  return cleaned.length <= maxLen ? cleaned : cleaned.slice(0, maxLen).trim();
}

function toFiniteNonNegative(value: unknown, fallback = 0): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return n;
}

export function normalizePagePath(rawPage: unknown): string | null {
  if (typeof rawPage !== "string") return null;
  const trimmed = rawPage.trim();
  if (!trimmed) return null;

  let pathname: string;
  if (trimmed.startsWith("/")) {
    pathname = trimmed.split("?")[0].split("#")[0];
  } else {
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        return null;
      }
      pathname = parsed.pathname || "/";
    } catch {
      return null;
    }
  }

  // Collapse multiple slashes and remove trailing slash except root "/"
  pathname = pathname.replace(/\/{2,}/g, "/");
  if (pathname.length > 1 && pathname.endsWith("/")) {
    pathname = pathname.slice(0, -1);
  }
  if (!pathname.startsWith("/") || pathname.includes("..")) {
    return null;
  }
  return pathname.slice(0, 200);
}

/**
 * Strictly confines JSON store paths inside `<rootDir>/data/`.
 */
export function resolveDataStorePath(
  fileName: "revenue-store.json" | "gsc-store.json" | "seo-overrides.json",
  rootDir: string = process.cwd()
): string {
  const baseDir = path.resolve(rootDir, "data");
  const resolved = path.resolve(baseDir, fileName);
  if (!resolved.startsWith(`${baseDir}${path.sep}`)) {
    throw new Error(`Invalid data store path: ${fileName}`);
  }
  return resolved;
}

function writeJsonAtomically(filePath: string, payload: unknown): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  const tmpPath = `${filePath}.${process.pid}.${Date.now()}.${crypto
    .randomBytes(4)
    .toString("hex")}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(payload, null, 2)}\n`, "utf-8");
  fs.renameSync(tmpPath, filePath);
}

export function createDefaultRevenueStore(): ClosedLoopRevenueStore {
  return {
    lastUpdated: null,
    qualifiedLeads: 0,
    revenue: 0,
    soldCalls: 0,
    soldForms: 0,
    callIntents: 0,
    formIntents: 0,
    dailyQualifiedLeads: {},
    dailyRevenue: {},
    logs: [],
  };
}

export function createDefaultGscStore(): GscPerformanceStore {
  return {
    lastSyncedAt: null,
    source: "none",
    totals: {
      clicks: 0,
      impressions: 0,
      avgCtr: 0,
    },
    pages: [],
    dailyHistory: [],
  };
}

export function createDefaultSeoOverridesStore(): SeoOverridesStore {
  return {
    lastOptimizedAt: null,
    pages: {},
    topServices: [],
    topCities: [],
    trendingHighlight: null,
  };
}

/**
 * Ensures `<rootDir>/data` and `revenue-store.json`, `gsc-store.json`, and
 * `seo-overrides.json` exist with valid JSON so filesystem reads/writes never
 * fail with ENOENT or JSON parse errors in preview or production.
 */
export function ensureClosedLoopDataStores(
  rootDir: string = process.cwd()
): {
  revenueStore: ClosedLoopRevenueStore;
  gscStore: GscPerformanceStore;
  overrides: SeoOverridesStore;
} {
  const dataDir = path.resolve(rootDir, "data");
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
  } catch {
    // Gracefully continue if directory creation is restricted
  }

  const ensureValidFile = <T>(
    fileName: "revenue-store.json" | "gsc-store.json" | "seo-overrides.json",
    createDefault: () => T
  ): void => {
    try {
      const filePath = resolveDataStorePath(fileName, rootDir);
      if (!fs.existsSync(filePath)) {
        writeJsonAtomically(filePath, createDefault());
        return;
      }
      const raw = fs.readFileSync(filePath, "utf-8");
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== "object") {
        writeJsonAtomically(filePath, createDefault());
      }
    } catch {
      try {
        const filePath = resolveDataStorePath(fileName, rootDir);
        writeJsonAtomically(filePath, createDefault());
      } catch {
        // Never throw unhandled errors during auto-init
      }
    }
  };

  ensureValidFile("revenue-store.json", createDefaultRevenueStore);
  ensureValidFile("gsc-store.json", createDefaultGscStore);
  ensureValidFile("seo-overrides.json", createDefaultSeoOverridesStore);

  const revenueStore = readClosedLoopRevenueStore(rootDir);
  const { store: gscStore } = loadEffectiveGscPages(rootDir);
  const overrides = readSeoOverridesStore(rootDir);

  return { revenueStore, gscStore, overrides };
}

export function readClosedLoopRevenueStore(
  rootDir: string = process.cwd()
): ClosedLoopRevenueStore {
  try {
    const filePath = resolveDataStorePath("revenue-store.json", rootDir);
    if (!fs.existsSync(filePath)) {
      return createDefaultRevenueStore();
    }
    const parsed = JSON.parse(
      fs.readFileSync(filePath, "utf-8")
    ) as Partial<ClosedLoopRevenueStore>;
    if (!parsed || typeof parsed !== "object") {
      return createDefaultRevenueStore();
    }
    return {
      lastUpdated:
        typeof parsed.lastUpdated === "string" ? parsed.lastUpdated : null,
      qualifiedLeads: Math.round(toFiniteNonNegative(parsed.qualifiedLeads)),
      revenue: Number(toFiniteNonNegative(parsed.revenue).toFixed(2)),
      soldCalls: Math.round(toFiniteNonNegative(parsed.soldCalls)),
      soldForms: Math.round(toFiniteNonNegative(parsed.soldForms)),
      callIntents: Math.round(toFiniteNonNegative(parsed.callIntents)),
      formIntents: Math.round(toFiniteNonNegative(parsed.formIntents)),
      dailyQualifiedLeads:
        parsed.dailyQualifiedLeads &&
        typeof parsed.dailyQualifiedLeads === "object"
          ? parsed.dailyQualifiedLeads
          : {},
      dailyRevenue:
        parsed.dailyRevenue && typeof parsed.dailyRevenue === "object"
          ? parsed.dailyRevenue
          : {},
      logs: Array.isArray(parsed.logs)
        ? parsed.logs.slice(0, MAX_REVENUE_LOGS)
        : [],
    };
  } catch {
    return createDefaultRevenueStore();
  }
}

export function recordLeadSmartConversion(
  input: {
    type: "call" | "form";
    payout: number;
    status?: string;
    city?: string;
    service?: string;
    page?: string;
    source?: "leadsmart_webhook" | "dashboard_simulation";
    timestamp?: string;
    incrementIntent?: boolean;
  },
  rootDir: string = process.cwd()
): { store: ClosedLoopRevenueStore; entry: RevenueLogEntry } {
  const store = readClosedLoopRevenueStore(rootDir);
  const timestamp = input.timestamp || new Date().toISOString();
  const dateKey = timestamp.slice(0, 10);

  const channel: "call" | "form" = input.type === "form" ? "form" : "call";
  const payout = Number(toFiniteNonNegative(input.payout).toFixed(2));
  const status = sanitizeText(input.status, 40, "sold").toLowerCase();
  const city = resolveCanonicalCity(input.city).label;
  const service = resolveCanonicalService(input.service).label;
  const page = normalizePagePath(input.page) ?? undefined;

  const isQualifiedSale =
    status !== "rejected" &&
    status !== "duplicate" &&
    status !== "unqualified" &&
    status !== "spam";

  const entry: RevenueLogEntry = {
    id: `ls-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`,
    timestamp,
    eventType: "conversion",
    channel,
    payout: isQualifiedSale ? payout : 0,
    status,
    city,
    service,
    ...(page ? { page } : {}),
    source: input.source ?? "leadsmart_webhook",
  };

  if (input.incrementIntent) {
    if (channel === "call") {
      store.callIntents += 1;
    } else {
      store.formIntents += 1;
    }
  }

  if (isQualifiedSale) {
    store.qualifiedLeads += 1;
    store.revenue = Number((store.revenue + payout).toFixed(2));
    if (channel === "call") {
      store.soldCalls += 1;
    } else {
      store.soldForms += 1;
    }
    store.dailyQualifiedLeads[dateKey] =
      (store.dailyQualifiedLeads[dateKey] ?? 0) + 1;
    store.dailyRevenue[dateKey] = Number(
      ((store.dailyRevenue[dateKey] ?? 0) + payout).toFixed(2)
    );
  }

  store.lastUpdated = timestamp;
  store.logs = [entry, ...store.logs].slice(0, MAX_REVENUE_LOGS);

  const filePath = resolveDataStorePath("revenue-store.json", rootDir);
  writeJsonAtomically(filePath, store);

  return { store, entry };
}

export function recordSiteIntent(
  input: {
    type: "call" | "form";
    city?: string;
    service?: string;
    page?: string;
    event?: string;
    timestamp?: string;
  },
  rootDir: string = process.cwd()
): { store: ClosedLoopRevenueStore; entry: RevenueLogEntry } {
  const store = readClosedLoopRevenueStore(rootDir);
  const timestamp = input.timestamp || new Date().toISOString();
  const channel: "call" | "form" = input.type === "form" ? "form" : "call";
  const page = normalizePagePath(input.page) ?? "/";

  const inferredService = input.service
    ? resolveCanonicalService(input.service).label
    : inferServiceFromPage(page);
  const inferredCity = input.city
    ? resolveCanonicalCity(input.city).label
    : inferCityFromPage(page);

  const entry: RevenueLogEntry = {
    id: `int-${Date.now().toString(36)}-${crypto.randomBytes(3).toString("hex")}`,
    timestamp,
    eventType: "intent",
    channel,
    payout: 0,
    status: sanitizeText(input.event, 48, `${channel}_intent`),
    city: inferredCity,
    service: inferredService,
    page,
    source: "site_intent",
  };

  if (channel === "call") {
    store.callIntents += 1;
  } else {
    store.formIntents += 1;
  }
  store.lastUpdated = timestamp;
  store.logs = [entry, ...store.logs].slice(0, MAX_REVENUE_LOGS);

  const filePath = resolveDataStorePath("revenue-store.json", rootDir);
  writeJsonAtomically(filePath, store);

  return { store, entry };
}

function normalizeIsoDateKey(rawDate: unknown): string | null {
  if (typeof rawDate !== "string") return null;
  const match = rawDate.trim().match(/^(\d{4}-\d{2}-\d{2})/);
  if (!match) return null;
  const parsed = new Date(`${match[1]}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  return match[1];
}

function normalizeDailyHistoryList(rawList: unknown): GscDailyMetric[] {
  if (!Array.isArray(rawList)) return [];
  const byDate = new Map<string, GscDailyMetric>();
  for (const item of rawList.slice(0, 365)) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const dateKey = normalizeIsoDateKey(rec.date);
    if (!dateKey) continue;
    const clicks = Math.round(toFiniteNonNegative(rec.clicks));
    const impressions = Math.round(toFiniteNonNegative(rec.impressions));
    const ctr = normalizeCtrPercent(rec.ctr, clicks, impressions);
    const pos = toFiniteNonNegative(rec.position, 0);
    byDate.set(dateKey, {
      date: dateKey,
      clicks,
      impressions,
      ctr,
      ...(pos > 0 ? { position: Number(pos.toFixed(1)) } : {}),
    });
  }
  return Array.from(byDate.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-90);
}

export function readGscPerformanceStore(
  rootDir: string = process.cwd()
): GscPerformanceStore {
  try {
    const filePath = resolveDataStorePath("gsc-store.json", rootDir);
    if (!fs.existsSync(filePath)) {
      return createDefaultGscStore();
    }
    const parsed = JSON.parse(
      fs.readFileSync(filePath, "utf-8")
    ) as Partial<GscPerformanceStore>;
    if (!parsed || typeof parsed !== "object") {
      return createDefaultGscStore();
    }
    const pages = Array.isArray(parsed.pages) ? parsed.pages : [];
    const dailyHistory = normalizeDailyHistoryList(parsed.dailyHistory);
    const totals =
      pages.length > 0
        ? computeGscTotals(pages)
        : dailyHistory.length > 0
          ? computeGscTotals(
              dailyHistory.map((d) => ({
                page: "/",
                topQuery: "",
                clicks: d.clicks,
                impressions: d.impressions,
                ctr: d.ctr,
                position: d.position ?? 0,
              }))
            )
          : computeGscTotals([]);
    return {
      lastSyncedAt:
        typeof parsed.lastSyncedAt === "string" ? parsed.lastSyncedAt : null,
      source: parsed.source ?? "none",
      totals,
      pages,
      ...(dailyHistory.length > 0 ? { dailyHistory } : {}),
    };
  } catch {
    return createDefaultGscStore();
  }
}

export function normalizeCtrPercent(
  rawCtr: unknown,
  clicks: number,
  impressions: number
): number {
  const num = typeof rawCtr === "number" ? rawCtr : Number(rawCtr);
  if (Number.isFinite(num) && num >= 0) {
    // Handle Google Search Console API fractional CTR (0..1) vs percentage (0..100)
    if (num > 0 && num <= 1) {
      if (impressions > 0) {
        const computedPct = (clicks / impressions) * 100;
        // If fractional value * 100 is closer to computedPct than raw num, convert to %
        if (Math.abs(num * 100 - computedPct) <= Math.abs(num - computedPct)) {
          return Number((num * 100).toFixed(2));
        }
      } else {
        return Number((num * 100).toFixed(2));
      }
    }
    return Number(Math.min(100, num).toFixed(2));
  }
  if (impressions > 0) {
    return Number(((clicks / impressions) * 100).toFixed(2));
  }
  return 0;
}

export function computeGscTotals(pages: GscPageMetric[]): {
  clicks: number;
  impressions: number;
  avgCtr: number;
} {
  let clicks = 0;
  let impressions = 0;
  for (const page of pages) {
    clicks += Math.round(toFiniteNonNegative(page.clicks));
    impressions += Math.round(toFiniteNonNegative(page.impressions));
  }
  const avgCtr =
    impressions > 0 ? Number(((clicks / impressions) * 100).toFixed(2)) : 0;
  return { clicks, impressions, avgCtr };
}

export function saveGscPerformanceMetrics(
  rawPages: Array<{
    page: string;
    topQuery?: string;
    clicks?: number;
    impressions?: number;
    ctr?: number;
    position?: number;
  }>,
  source: GscPerformanceStore["source"] = "post_sync",
  rootDir: string = process.cwd(),
  options?: {
    mergeWithExisting?: boolean;
    dailyHistory?: Array<{
      date: string;
      clicks?: number;
      impressions?: number;
      ctr?: number;
      position?: number;
    }>;
  }
): GscPerformanceStore {
  const existing = options?.mergeWithExisting
    ? readGscPerformanceStore(rootDir)
    : createDefaultGscStore();

  const byPage = new Map<string, GscPageMetric>();
  for (const item of existing.pages) {
    byPage.set(item.page, item);
  }

  for (const raw of rawPages.slice(0, MAX_GSC_PAGES)) {
    const normalizedPath = normalizePagePath(raw.page);
    if (!normalizedPath) continue;

    const clicks = Math.round(toFiniteNonNegative(raw.clicks));
    const impressions = Math.round(toFiniteNonNegative(raw.impressions));
    const ctr = normalizeCtrPercent(raw.ctr, clicks, impressions);
    const position = Number(toFiniteNonNegative(raw.position).toFixed(1));
    const topQuery = sanitizeText(raw.topQuery, 140, "");

    byPage.set(normalizedPath, {
      page: normalizedPath,
      topQuery,
      clicks,
      impressions,
      ctr,
      position,
    });
  }

  const pages = Array.from(byPage.values())
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, MAX_GSC_PAGES);

  const byDate = new Map<string, GscDailyMetric>();
  for (const entry of existing.dailyHistory ?? []) {
    byDate.set(entry.date, entry);
  }
  if (Array.isArray(options?.dailyHistory)) {
    for (const rawDay of normalizeDailyHistoryList(options.dailyHistory)) {
      byDate.set(rawDay.date, rawDay);
    }
  }
  const dailyHistory = Array.from(byDate.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-90);

  const totals =
    pages.length > 0
      ? computeGscTotals(pages)
      : dailyHistory.length > 0
        ? computeGscTotals(
            dailyHistory.map((d) => ({
              page: "/",
              topQuery: "",
              clicks: d.clicks,
              impressions: d.impressions,
              ctr: d.ctr,
              position: d.position ?? 0,
            }))
          )
        : computeGscTotals([]);

  const store: GscPerformanceStore = {
    lastSyncedAt: new Date().toISOString(),
    source,
    totals,
    pages,
    ...(dailyHistory.length > 0 ? { dailyHistory } : {}),
  };

  const filePath = resolveDataStorePath("gsc-store.json", rootDir);
  writeJsonAtomically(filePath, store);
  return store;
}

export function readSeoOverridesStore(
  rootDir: string = process.cwd()
): SeoOverridesStore {
  try {
    const filePath = resolveDataStorePath("seo-overrides.json", rootDir);
    if (!fs.existsSync(filePath)) {
      return createDefaultSeoOverridesStore();
    }
    const parsed = JSON.parse(
      fs.readFileSync(filePath, "utf-8")
    ) as Partial<SeoOverridesStore>;
    if (!parsed || typeof parsed !== "object") {
      return createDefaultSeoOverridesStore();
    }
    const rawPages =
      parsed.pages && typeof parsed.pages === "object" ? parsed.pages : {};
    const sanitizedPages: Record<string, PageSeoOverride> = {};
    for (const [key, entry] of Object.entries(rawPages)) {
      if (!entry || typeof entry !== "object") continue;
      sanitizedPages[key] = {
        ...entry,
        title: enforceAffiliateCompliance(entry.title),
        description: enforceAffiliateCompliance(entry.description),
      };
    }
    const sanitizedHighlight = parsed.trendingHighlight
      ? {
          ...parsed.trendingHighlight,
          badgeText: enforceAffiliateCompliance(
            parsed.trendingHighlight.badgeText
          ),
        }
      : null;
    return {
      lastOptimizedAt:
        typeof parsed.lastOptimizedAt === "string"
          ? parsed.lastOptimizedAt
          : null,
      pages: sanitizedPages,
      topServices: Array.isArray(parsed.topServices) ? parsed.topServices : [],
      topCities: Array.isArray(parsed.topCities) ? parsed.topCities : [],
      trendingHighlight: sanitizedHighlight,
    };
  } catch {
    return createDefaultSeoOverridesStore();
  }
}

/**
 * Applies `enforceAffiliateCompliance` to every stored Title Tag, Meta
 * Description, and trending badge in `data/seo-overrides.json` and writes the
 * sanitized JSON back to disk atomically.
 */
export function sanitizeSeoOverridesFile(
  rootDir: string = process.cwd()
): {
  store: SeoOverridesStore;
  totalPagesChecked: number;
  sanitizedCount: number;
} {
  const filePath = resolveDataStorePath("seo-overrides.json", rootDir);
  if (!fs.existsSync(filePath)) {
    const empty = createDefaultSeoOverridesStore();
    return { store: empty, totalPagesChecked: 0, sanitizedCount: 0 };
  }

  const rawParsed = JSON.parse(
    fs.readFileSync(filePath, "utf-8")
  ) as Partial<SeoOverridesStore>;
  const rawPages =
    rawParsed && rawParsed.pages && typeof rawParsed.pages === "object"
      ? rawParsed.pages
      : {};

  let sanitizedCount = 0;
  const sanitizedPages: Record<string, PageSeoOverride> = {};

  for (const [key, entry] of Object.entries(rawPages)) {
    if (!entry || typeof entry !== "object") continue;
    const cleanTitle = enforceAffiliateCompliance(entry.title ?? "");
    const cleanDescription = enforceAffiliateCompliance(entry.description ?? "");
    if (cleanTitle !== entry.title || cleanDescription !== entry.description) {
      sanitizedCount += 1;
    }
    sanitizedPages[key] = {
      ...entry,
      title: cleanTitle,
      description: cleanDescription,
    };
  }

  let sanitizedHighlight = rawParsed?.trendingHighlight ?? null;
  if (sanitizedHighlight && typeof sanitizedHighlight.badgeText === "string") {
    const cleanBadge = enforceAffiliateCompliance(sanitizedHighlight.badgeText);
    if (cleanBadge !== sanitizedHighlight.badgeText) {
      sanitizedCount += 1;
    }
    sanitizedHighlight = {
      ...sanitizedHighlight,
      badgeText: cleanBadge,
    };
  }

  const nextStore: SeoOverridesStore = {
    lastOptimizedAt:
      typeof rawParsed?.lastOptimizedAt === "string"
        ? rawParsed.lastOptimizedAt
        : null,
    pages: sanitizedPages,
    topServices: Array.isArray(rawParsed?.topServices)
      ? rawParsed.topServices
      : [],
    topCities: Array.isArray(rawParsed?.topCities) ? rawParsed.topCities : [],
    trendingHighlight: sanitizedHighlight,
  };

  writeJsonAtomically(filePath, nextStore);

  return {
    store: nextStore,
    totalPagesChecked: Object.keys(sanitizedPages).length,
    sanitizedCount,
  };
}

/**
 * Safely reads an auto-optimized page title/description override from
 * `data/seo-overrides.json`, returning null if none exists so `generateMetadata`
 * falls back cleanly to default page metadata.
 */
export function getPageSeoOverride(
  pagePath: string,
  rootDir: string = process.cwd()
): PageSeoOverride | null {
  const normalized = normalizePagePath(pagePath);
  if (!normalized) return null;
  const store = readSeoOverridesStore(rootDir);
  return store.pages[normalized] ?? null;
}

export function getTrendingServiceHighlight(
  rootDir: string = process.cwd()
): TrendingServiceHighlight | null {
  const store = readSeoOverridesStore(rootDir);
  return store.trendingHighlight;
}

function titleCase(input: string): string {
  return input
    .split(/\s+/)
    .filter(Boolean)
    .map((word) => {
      if (word.toUpperCase() === "TX" || word.toUpperCase() === "AC") {
        return word.toUpperCase();
      }
      return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
    })
    .join(" ");
}

export function resolveCanonicalService(raw?: string): {
  label: string;
  slug: string;
} {
  const cleaned = sanitizeText(raw, 80, "Emergency Plumbing").toLowerCase();
  for (const [key, value] of Object.entries(KNOWN_SERVICE_SLUGS)) {
    if (cleaned.includes(key) || cleaned.includes(value.slug)) {
      return value;
    }
  }
  if (cleaned.includes("sewer")) return KNOWN_SERVICE_SLUGS["sewer line repair"];
  if (cleaned.includes("water heater") || cleaned.includes("hot water")) {
    return KNOWN_SERVICE_SLUGS["water heater repair"];
  }
  if (cleaned.includes("drain") || cleaned.includes("clog")) {
    return KNOWN_SERVICE_SLUGS["drain cleaning"];
  }
  if (cleaned.includes("leak") || cleaned.includes("slab")) {
    return KNOWN_SERVICE_SLUGS["leak detection"];
  }
  if (cleaned.includes("pipe") || cleaned.includes("burst")) {
    return KNOWN_SERVICE_SLUGS["pipe repair"];
  }
  return KNOWN_SERVICE_SLUGS["emergency plumbing"];
}

export function resolveCanonicalCity(raw?: string): {
  label: string;
  slug: string;
} {
  const cleaned = sanitizeText(raw, 60, "Houston").toLowerCase();
  for (const [key, value] of Object.entries(KNOWN_CITY_SLUGS)) {
    if (cleaned.includes(key) || cleaned.includes(value.slug)) {
      return value;
    }
  }
  return KNOWN_CITY_SLUGS.houston;
}

function inferServiceFromPage(pagePath: string): string {
  const lower = pagePath.toLowerCase();
  for (const value of Object.values(KNOWN_SERVICE_SLUGS)) {
    if (lower.includes(value.slug)) {
      return value.label;
    }
  }
  return "Emergency Plumbing";
}

function inferCityFromPage(pagePath: string): string {
  const lower = pagePath.toLowerCase();
  for (const value of Object.values(KNOWN_CITY_SLUGS)) {
    if (value.slug !== "houston" && lower.includes(value.slug)) {
      return value.label;
    }
  }
  return "Houston";
}

/**
 * Strictly sanitizes marketing copy, meta titles, and meta descriptions to
 * comply with Pay-Per-Call & Affiliate network policies:
 * - Strips/replaces unsubstantiated superlatives & restricted claims
 *   ("free estimate(s)", "best in town", "#1 plumber", "cheapest",
 *   "lowest price(s)", "senior discount(s)", "guaranteed").
 * - Strips all `$` dollar pricing mentions (e.g., "$99", "$50 off", "$75/hr").
 */
export function enforceAffiliateCompliance(text: string): string {
  if (typeof text !== "string" || !text.trim()) {
    return "";
  }

  let cleaned = text
    // Replace "free estimate(s)" (including truncated "free estimat...") with compliant phrasing
    .replace(
      /\b(?:get|request)\s+(?:a\s+)?free\s+estimat\w*\b/gi,
      "request same-day service"
    )
    .replace(/\b(?:&|and)\s+free\s+estimat\w*\b/gi, "& same-day service")
    .replace(/\bor\s+(?:a\s+)?free\s+estimat\w*\b/gi, "or same-day service")
    .replace(/\bfree\s+estimat\w*\b/gi, "same-day service")
    // Strip/replace unsubstantiated superlatives & prohibited affiliate claims
    .replace(/\bbest\s+in\s+town\b/gi, "local")
    .replace(
      /#\s*1\s+(?:rated\s+)?(?:plumber|plumbers|plumbing(?:\s+company|\s+service|\s+services)?)\b/gi,
      "local licensed plumbers"
    )
    .replace(/\bcheapest\b/gi, "fast local")
    .replace(/\blowest\s+prices?\b/gi, "local service")
    .replace(/\b(?:with\s+|for\s+|&\s+|and\s+)?senior\s+discounts?\b/gi, "")
    .replace(/\bguaranteed\b/gi, "")
    // Strip dollar pricing expressions (e.g. "only $99", "save $50 off", "$79.99/hr", "$49+")
    .replace(
      /(?:\b(?:only|just|from|starting\s+at|save|up\s+to|for)\s+)?\$\s*\d[\d,]*(?:\.\d{1,2})?(?:\s*(?:\+|off|flat(?:\s+rate)?|per\s+\w+|\/(?:hr|hour|visit|call|service)))?/gi,
      ""
    )
    // Strip any stray dollar signs remaining in marketing copy
    .replace(/\$/g, "");

  // Clean up duplicate phrases and punctuation artifacts left after stripping
  cleaned = cleaned
    .replace(
      /\bsame-day service(?:\s*(?:&|and|,)\s*same-day service)+\b/gi,
      "same-day service"
    )
    .replace(/\s*&\s*(?=[.,!?;:]|$)/g, "")
    .replace(/\s*\b(?:and|or|with|for)\s*(?=[.,!?;:]|$)/gi, "")
    .replace(/\|\s*\|/g, "|")
    .replace(/,\s*,+/g, ",")
    .replace(/\s+([.,!?;:])/g, "$1")
    .replace(/^[\s,|&:-]+/, "")
    .replace(/[\s,|&-]+$/, "")
    .replace(/\s{2,}/g, " ")
    .trim();

  return cleaned;
}

/**
 * Generates an upgraded, high-CTR emergency Houston plumbing Meta Title (<60 chars)
 * & Meta Description (145-155 chars) template for pages with impressions > 100
 * and CTR < 2.5%, strictly sanitized via `enforceAffiliateCompliance`.
 */
export function buildHighCtrPlumbingMetadata(metric: GscPageMetric): {
  title: string;
  description: string;
} {
  const serviceLabel = inferServiceFromPage(metric.page);
  const cityLabel = inferCityFromPage(metric.page);
  const cleanQuery = enforceAffiliateCompliance(
    sanitizeText(metric.topQuery, 70, "")
  );

  const cityPattern = new RegExp(
    `\\b(${cityLabel.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}|houston|tx|texas|near me|cost|price|pricing)\\b`,
    "gi"
  );
  const strippedQuery = cleanQuery
    .replace(cityPattern, " ")
    .replace(/\s{2,}/g, " ")
    .trim();
  const queryTitle = strippedQuery ? titleCase(strippedQuery) : serviceLabel;

  const focusTopic =
    queryTitle && queryTitle.length >= 6 && queryTitle.length <= 24
      ? queryTitle
      : serviceLabel;

  const titleCandidates = [
    `24/7 ${focusTopic} ${cityLabel}, TX | Fast Dispatch`,
    `24/7 ${serviceLabel} ${cityLabel}, TX | Fast Dispatch`,
    `24/7 ${serviceLabel} ${cityLabel}, TX | Call Now`,
    `${serviceLabel} ${cityLabel}, TX | PipeResque`,
  ].map((candidate) => enforceAffiliateCompliance(candidate));

  const selectedTitle =
    titleCandidates.find((candidate) => candidate.length <= 60) ??
    enforceAffiliateCompliance(`${serviceLabel} ${cityLabel}, TX`).slice(0, 60);

  const topicLower = focusTopic.toLowerCase();
  const serviceLower = serviceLabel.toLowerCase();
  const descriptionCandidates = [
    `Need fast ${topicLower} in ${cityLabel}, TX? Connect for 24/7 emergency dispatch & same-day service with licensed local technicians. Call (877) 587-3986 now.`,
    `Need fast ${topicLower} in ${cityLabel}, TX? Get 24/7 emergency dispatch & same-day service from licensed local technicians. Call (877) 587-3986 now.`,
    `Need fast ${topicLower} in ${cityLabel}, TX? 24/7 emergency dispatch & same-day service from licensed local technicians. Call (877) 587-3986.`,
    `Need ${serviceLower} in ${cityLabel}, TX? Connect for 24/7 emergency dispatch & same-day service with licensed local technicians. Call (877) 587-3986 now.`,
    `Need ${serviceLower} in ${cityLabel}, TX? Get 24/7 emergency dispatch & same-day service from licensed local technicians. Call (877) 587-3986 now.`,
    `24/7 ${serviceLower} in ${cityLabel}, TX. Fast local response & same-day service from licensed local technicians in Houston & nearby areas. Call (877) 587-3986.`,
  ].map((candidate) => enforceAffiliateCompliance(candidate));

  const idealDescription =
    descriptionCandidates.find(
      (candidate) => candidate.length >= 145 && candidate.length <= 155
    ) ??
    descriptionCandidates.find((candidate) => candidate.length <= 155) ??
    enforceAffiliateCompliance(
      `Need ${serviceLower} in ${cityLabel}, TX? 24/7 emergency dispatch & same-day service from licensed local technicians. Call (877) 587-3986 now.`
    );

  return {
    title: sanitizeText(
      enforceAffiliateCompliance(selectedTitle),
      60,
      `24/7 ${serviceLabel} ${cityLabel}, TX | Call Now`
    ),
    description: sanitizeText(
      enforceAffiliateCompliance(idealDescription),
      155,
      `Need ${serviceLower} in ${cityLabel}, TX? Get 24/7 emergency dispatch & same-day service from licensed local technicians. Call (877) 587-3986 now.`
    ),
  };
}

/**
 * Loads effective GSC page metrics: prefers `data/gsc-store.json`, and if empty
 * seeds from persisted local Search Console query cache (`content/growth/cache/`)
 * without fabricating any rows.
 */
export function loadEffectiveGscPages(
  rootDir: string = process.cwd()
): { store: GscPerformanceStore; seededFromCache: boolean } {
  const current = readGscPerformanceStore(rootDir);
  if (current.pages.length > 0) {
    return { store: current, seededFromCache: false };
  }

  const cached = readGscRowsFromDataStores(rootDir);
  if (!cached || cached.rows.length === 0) {
    return { store: current, seededFromCache: false };
  }

  const byPage = new Map<
    string,
    {
      page: string;
      topQuery: string;
      topQueryImpressions: number;
      clicks: number;
      impressions: number;
      weightedPos: number;
    }
  >();

  for (const row of cached.rows) {
    const pagePath = normalizePagePath(row.page);
    if (!pagePath) continue;
    const impressions = Math.round(toFiniteNonNegative(row.impressions));
    const clicks = Math.round(toFiniteNonNegative(row.clicks));
    const position = toFiniteNonNegative(row.position);
    const existing = byPage.get(pagePath);

    if (!existing) {
      byPage.set(pagePath, {
        page: pagePath,
        topQuery: sanitizeText(row.query, 140, ""),
        topQueryImpressions: impressions,
        clicks,
        impressions,
        weightedPos: position * Math.max(1, impressions),
      });
    } else {
      existing.clicks += clicks;
      existing.impressions += impressions;
      existing.weightedPos += position * Math.max(1, impressions);
      if (impressions > existing.topQueryImpressions && row.query) {
        existing.topQuery = sanitizeText(row.query, 140, existing.topQuery);
        existing.topQueryImpressions = impressions;
      }
    }
  }

  const aggregated: GscPageMetric[] = Array.from(byPage.values()).map((entry) => ({
    page: entry.page,
    topQuery: entry.topQuery,
    clicks: entry.clicks,
    impressions: entry.impressions,
    ctr:
      entry.impressions > 0
        ? Number(((entry.clicks / entry.impressions) * 100).toFixed(2))
        : 0,
    position:
      entry.impressions > 0
        ? Number((entry.weightedPos / entry.impressions).toFixed(1))
        : 0,
  }));

  if (aggregated.length === 0) {
    return { store: current, seededFromCache: false };
  }

  const saved = saveGscPerformanceMetrics(aggregated, "local_cache", rootDir);
  return { store: saved, seededFromCache: true };
}

/**
 * Parses and imports real Google Search Console JSON pasted or uploaded from
 * the dashboard (supports arrays, `{ rows }`, `{ pages }`, `{ data: { rows } }`,
 * and raw GSC Search Analytics `{ rows: [{ keys: [query, page], ... }] }`).
 * Updates `data/gsc-store.json` and, when query rows are present, refreshes
 * `content/growth/gsc-opportunities.json` so all dashboard widgets stay unified.
 */
export function importRawGscJson(
  rawInput: unknown,
  rootDir: string = process.cwd(),
  options?: { replace?: boolean }
): {
  store: GscPerformanceStore;
  importedRowCount: number;
  opportunitiesUpdated: boolean;
} {
  let rawRows: unknown[] = [];
  let explicitDailyRows: unknown[] = [];

  if (Array.isArray(rawInput)) {
    rawRows = rawInput;
  } else if (rawInput && typeof rawInput === "object") {
    const obj = rawInput as Record<string, unknown>;
    if (Array.isArray(obj.dailyHistory)) {
      explicitDailyRows = obj.dailyHistory;
    } else if (Array.isArray(obj.daily)) {
      explicitDailyRows = obj.daily;
    }

    if (Array.isArray(obj.pages)) {
      rawRows = obj.pages;
    } else if (Array.isArray(obj.rows)) {
      rawRows = obj.rows;
    } else if (
      obj.data &&
      typeof obj.data === "object" &&
      Array.isArray((obj.data as Record<string, unknown>).rows)
    ) {
      rawRows = (obj.data as Record<string, unknown>).rows as unknown[];
    } else if (
      obj.data &&
      typeof obj.data === "object" &&
      Array.isArray((obj.data as Record<string, unknown>).pages)
    ) {
      rawRows = (obj.data as Record<string, unknown>).pages as unknown[];
    } else if (typeof obj.page === "string" || typeof obj.date === "string") {
      rawRows = [obj];
    }
  }

  if (rawRows.length === 0 && explicitDailyRows.length === 0) {
    throw new Error(
      "No valid GSC rows found. Provide an array of rows or an object containing `rows`, `pages`, or `dailyHistory`."
    );
  }

  const byPage = new Map<
    string,
    {
      page: string;
      topQuery: string;
      topQueryImpressions: number;
      clicks: number;
      impressions: number;
      weightedPos: number;
    }
  >();
  const byDate = new Map<
    string,
    { clicks: number; impressions: number; weightedPos: number; rawCtr?: unknown }
  >();
  const queryRows: RawGscQueryRow[] = [];

  const ingestDailyRecord = (
    dateKey: string,
    clicks: number,
    impressions: number,
    position: number,
    rawCtr?: unknown
  ) => {
    const existingDay = byDate.get(dateKey);
    if (!existingDay) {
      byDate.set(dateKey, {
        clicks,
        impressions,
        weightedPos: position * Math.max(1, impressions),
        rawCtr,
      });
    } else {
      existingDay.clicks += clicks;
      existingDay.impressions += impressions;
      existingDay.weightedPos += position * Math.max(1, impressions);
    }
  };

  for (const item of explicitDailyRows.slice(0, 365)) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;
    const keyDate =
      normalizeIsoDateKey(rec.date) ??
      (Array.isArray(rec.keys) ? normalizeIsoDateKey(rec.keys[0]) : null);
    if (!keyDate) continue;
    ingestDailyRecord(
      keyDate,
      Math.round(toFiniteNonNegative(rec.clicks)),
      Math.round(toFiniteNonNegative(rec.impressions)),
      Number(toFiniteNonNegative(rec.position).toFixed(1)),
      rec.ctr
    );
  }

  for (const item of rawRows.slice(0, MAX_GSC_PAGES * 4)) {
    if (!item || typeof item !== "object") continue;
    const rec = item as Record<string, unknown>;

    let rawPage: unknown = rec.page ?? rec.url ?? rec.landingPage;
    let rawQuery: unknown = rec.topQuery ?? rec.query ?? rec.keyword;
    let dateKey: string | null = normalizeIsoDateKey(rec.date);

    // Support raw Google Search Console Search Analytics API `keys: [query, page]` or `keys: ["YYYY-MM-DD"]`
    if (Array.isArray(rec.keys) && rec.keys.length > 0) {
      for (const k of rec.keys) {
        if (typeof k !== "string") continue;
        const parsedDate = normalizeIsoDateKey(k);
        if (!dateKey && parsedDate) {
          dateKey = parsedDate;
        } else if (!rawPage && (k.startsWith("http") || k.startsWith("/"))) {
          rawPage = k;
        } else if (!rawQuery && !parsedDate) {
          rawQuery = k;
        }
      }
    }

    const clicks = Math.round(toFiniteNonNegative(rec.clicks));
    const impressions = Math.round(toFiniteNonNegative(rec.impressions));
    const position = Number(toFiniteNonNegative(rec.position).toFixed(1));

    if (dateKey) {
      ingestDailyRecord(dateKey, clicks, impressions, position, rec.ctr);
    }

    const pagePath = normalizePagePath(rawPage);
    if (!pagePath) continue;

    const query = sanitizeText(rawQuery, 140, "");

    if (query) {
      const ctrFraction =
        impressions > 0
          ? clicks / impressions
          : normalizeCtrPercent(rec.ctr, clicks, impressions) / 100;
      queryRows.push({
        query,
        page: pagePath,
        clicks,
        impressions,
        ctr: ctrFraction,
        position,
      });
    }

    const existing = byPage.get(pagePath);
    if (!existing) {
      byPage.set(pagePath, {
        page: pagePath,
        topQuery: query,
        topQueryImpressions: impressions,
        clicks,
        impressions,
        weightedPos: position * Math.max(1, impressions),
      });
    } else {
      existing.clicks += clicks;
      existing.impressions += impressions;
      existing.weightedPos += position * Math.max(1, impressions);
      if (impressions > existing.topQueryImpressions && query) {
        existing.topQuery = query;
        existing.topQueryImpressions = impressions;
      }
    }
  }

  const aggregated: GscPageMetric[] = Array.from(byPage.values()).map((entry) => ({
    page: entry.page,
    topQuery: entry.topQuery,
    clicks: entry.clicks,
    impressions: entry.impressions,
    ctr:
      entry.impressions > 0
        ? Number(((entry.clicks / entry.impressions) * 100).toFixed(2))
        : 0,
    position:
      entry.impressions > 0
        ? Number((entry.weightedPos / entry.impressions).toFixed(1))
        : 0,
  }));

  const aggregatedDaily: GscDailyMetric[] = Array.from(byDate.entries())
    .map(([date, entry]) => ({
      date,
      clicks: entry.clicks,
      impressions: entry.impressions,
      ctr: normalizeCtrPercent(entry.rawCtr, entry.clicks, entry.impressions),
      ...(entry.impressions > 0 && entry.weightedPos > 0
        ? { position: Number((entry.weightedPos / entry.impressions).toFixed(1)) }
        : {}),
    }))
    .sort((a, b) => a.date.localeCompare(b.date));

  if (aggregated.length === 0 && aggregatedDaily.length === 0) {
    throw new Error(
      "Could not extract any valid page paths or daily date rows from the provided GSC JSON. Include `page` URLs/paths or ISO `date` rows."
    );
  }

  const store = saveGscPerformanceMetrics(aggregated, "post_sync", rootDir, {
    mergeWithExisting: options?.replace !== true,
    dailyHistory: aggregatedDaily.length > 0 ? aggregatedDaily : undefined,
  });

  // Also refresh content/growth/gsc-opportunities.json when query rows are present
  let opportunitiesUpdated = false;
  if (queryRows.length > 0) {
    try {
      const growthDir = path.resolve(rootDir, "content/growth");
      const oppPath = resolveSafeStorePath("gsc-opportunities.json", growthDir);
      const topQueries = selectTopHighImpressionLowCtrQueries(queryRows, 3);
      if (topQueries.length > 0) {
        const nowIso = new Date().toISOString();
        const today = nowIso.slice(0, 10);
        const oppStore: GscTopQueriesStore = {
          status: "LIVE",
          source: "google_search_console_api",
          siteUrl: DEFAULT_GSC_SITE_URL,
          updatedAt: nowIso,
          dateRange: { startDate: today, endDate: today },
          asOfDate: today,
          totalQueriesAnalyzed: queryRows.length,
          topLimit: 3,
          criteria: {
            primaryMinImpressions: 100,
            primaryMaxCtr: 0.02,
            fallbackMinImpressions: 10,
            fallbackMaxCtr: 0.03,
          },
          queries: topQueries,
          auditNotice:
            "Updated via verified Search Console JSON import from the Growth Engine Dashboard.",
        };
        writeJsonAtomically(oppPath, oppStore);
        opportunitiesUpdated = true;
      }
    } catch {
      // Non-fatal if content/growth directory is unavailable
    }
  }

  return {
    store,
    importedRowCount: aggregated.length + aggregatedDaily.length,
    opportunitiesUpdated,
  };
}

/**
 * Closed-loop auto-optimizer:
 * 1. Analyzes `data/gsc-store.json` (seeding from persisted local GSC cache if empty).
 *    Any page with `impressions > 100` and `ctr < 2.5%` receives an upgraded
 *    high-CTR emergency Houston plumbing Meta Title & Description in `data/seo-overrides.json`.
 * 2. Analyzes `data/revenue-store.json` to identify the top-converting plumbing
 *    service & Houston area and updates `trendingHighlight` for the homepage hero
 *    and sticky call bar.
 */
export function runSiteAutoOptimizer(
  rootDir: string = process.cwd()
): {
  overrides: SeoOverridesStore;
  gscStore: GscPerformanceStore;
  revenueStore: ClosedLoopRevenueStore;
  optimizedPageCount: number;
  optimizedPages: PageSeoOverride[];
} {
  const { store: gscStore } = loadEffectiveGscPages(rootDir);
  const revenueStore = readClosedLoopRevenueStore(rootDir);
  const existingOverrides = readSeoOverridesStore(rootDir);
  const nowIso = new Date().toISOString();

  const updatedPages: Record<string, PageSeoOverride> = {
    ...existingOverrides.pages,
  };
  const newlyOptimized: PageSeoOverride[] = [];

  for (const metric of gscStore.pages) {
    if (metric.impressions > 100 && metric.ctr < 2.5) {
      const upgraded = buildHighCtrPlumbingMetadata(metric);
      const override: PageSeoOverride = {
        page: metric.page,
        title: upgraded.title,
        description: upgraded.description,
        topQuery: metric.topQuery,
        previousCtr: metric.ctr,
        impressions: metric.impressions,
        position: metric.position,
        optimizedAt: nowIso,
      };
      updatedPages[metric.page] = override;
      newlyOptimized.push(override);
    }
  }

  // Analyze revenue-store.json conversions first, falling back to intent logs
  const conversionLogs = revenueStore.logs.filter(
    (entry) => entry.eventType === "conversion" && entry.status !== "rejected"
  );
  const analysisPool =
    conversionLogs.length > 0 ? conversionLogs : revenueStore.logs;

  const serviceStats = new Map<
    string,
    { service: string; conversions: number; revenue: number }
  >();
  const cityStats = new Map<
    string,
    { city: string; conversions: number; revenue: number }
  >();

  for (const log of analysisPool) {
    const canonicalService = resolveCanonicalService(log.service).label;
    const canonicalCity = resolveCanonicalCity(log.city).label;
    const weight = log.eventType === "conversion" ? 1 : 1;

    const svc = serviceStats.get(canonicalService) ?? {
      service: canonicalService,
      conversions: 0,
      revenue: 0,
    };
    svc.conversions += weight;
    svc.revenue = Number((svc.revenue + (log.payout || 0)).toFixed(2));
    serviceStats.set(canonicalService, svc);

    const city = cityStats.get(canonicalCity) ?? {
      city: canonicalCity,
      conversions: 0,
      revenue: 0,
    };
    city.conversions += weight;
    city.revenue = Number((city.revenue + (log.payout || 0)).toFixed(2));
    cityStats.set(canonicalCity, city);
  }

  const topServices = Array.from(serviceStats.values())
    .sort((a, b) => b.revenue - a.revenue || b.conversions - a.conversions)
    .slice(0, 5);

  const topCities = Array.from(cityStats.values())
    .sort((a, b) => b.revenue - a.revenue || b.conversions - a.conversions)
    .slice(0, 5);

  let trendingHighlight: TrendingServiceHighlight | null =
    existingOverrides.trendingHighlight;

  if (topServices.length > 0) {
    const winningService = resolveCanonicalService(topServices[0].service);
    const winningCity = resolveCanonicalCity(topCities[0]?.city ?? "Houston");
    trendingHighlight = {
      service: winningService.label,
      serviceSlug: winningService.slug,
      city: winningCity.label,
      citySlug: winningCity.slug,
      conversions: topServices[0].conversions,
      revenue: topServices[0].revenue,
      badgeText: `Trending in ${winningCity.label}: ${winningService.label}`,
      updatedAt: nowIso,
    };
  } else if (gscStore.pages.length > 0) {
    // Fallback to highest-impression Houston service page from real GSC data when no leads are logged yet
    const topDemandPage = [...gscStore.pages]
      .filter((p) => p.page.startsWith("/services/") || p.page.startsWith("/location/"))
      .sort((a, b) => b.impressions - a.impressions)[0] ?? gscStore.pages[0];
    if (topDemandPage) {
      const winningService = resolveCanonicalService(
        inferServiceFromPage(topDemandPage.page)
      );
      const winningCity = resolveCanonicalCity(
        inferCityFromPage(topDemandPage.page)
      );
      trendingHighlight = {
        service: winningService.label,
        serviceSlug: winningService.slug,
        city: winningCity.label,
        citySlug: winningCity.slug,
        conversions: topDemandPage.clicks,
        revenue: 0,
        badgeText: `High-Demand in ${winningCity.label}: ${winningService.label}`,
        updatedAt: nowIso,
      };
    }
  }

  const nextOverrides: SeoOverridesStore = {
    lastOptimizedAt: nowIso,
    pages: updatedPages,
    topServices,
    topCities,
    trendingHighlight,
  };

  const filePath = resolveDataStorePath("seo-overrides.json", rootDir);
  writeJsonAtomically(filePath, nextOverrides);

  return {
    overrides: nextOverrides,
    gscStore,
    revenueStore,
    optimizedPageCount: newlyOptimized.length,
    optimizedPages: newlyOptimized,
  };
}
