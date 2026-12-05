import crypto from "node:crypto";
import path from "node:path";
import { readGscRowsFromDataStores } from "@/lib/growth/gsc-opportunities";
import {
  existsWithServerlessFallback,
  getStorageMode,
  readJsonWithServerlessFallback,
  writeJsonWithServerlessFallback,
  type StorageMode,
} from "@/lib/growth/serverless-storage";
import {
  DEFAULT_GSC_SITE_URL,
  resolveSafeStorePath,
  selectTopHighImpressionLowCtrQueries,
  type GscTopQueriesStore,
  type RawGscQueryRow,
} from "@/lib/services/gsc";

export const MAX_REVENUE_LOGS = 250;
export const MAX_GSC_PAGES = 500;
export const MAX_GSC_QUERIES = 1000;

export interface RevenueLogEntry {
  id: string;
  timestamp: string;
  eventType: "conversion" | "intent";
  channel: "call" | "form";
  payout: number;
  status: string;
  city: string;
  service: string;
  zip?: string;
  callId?: string;
  idempotencyKey?: string;
  page?: string;
  isTest?: boolean;
  tag?: string;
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
  source:
    | "post_sync"
    | "csv_import"
    | "google_search_console_api"
    | "local_cache"
    | "awaiting_real_sync"
    | "none";
  totals: {
    clicks: number;
    impressions: number;
    avgCtr: number; // percentage 0..100
  };
  pages: GscPageMetric[];
  queries?: RawGscQueryRow[];
  dailyHistory?: GscDailyMetric[];
}

export interface PageSeoOverride {
  page: string;
  title: string;
  description: string;
  canonicalUrl?: string;
  h1?: string;
  noindex?: boolean;
  updatedBy?: string;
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

function writeJsonAtomically(
  filePath: string,
  payload: unknown,
  rootDir: string = process.cwd()
): { filePath: string; storageMode: StorageMode } {
  const result = writeJsonWithServerlessFallback(filePath, payload, { rootDir });
  return { filePath: result.filePath, storageMode: result.storageMode };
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
    source: "awaiting_real_sync",
    totals: {
      clicks: 0,
      impressions: 0,
      avgCtr: 0,
    },
    pages: [],
    queries: [],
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
  storageMode: StorageMode;
} {
  let activeStorageMode: StorageMode = getStorageMode({ rootDir });

  const ensureValidFile = <T>(
    fileName: "revenue-store.json" | "gsc-store.json" | "seo-overrides.json",
    createDefault: () => T
  ): void => {
    try {
      const filePath = resolveDataStorePath(fileName, rootDir);
      if (!existsWithServerlessFallback(filePath, { rootDir })) {
        const res = writeJsonAtomically(filePath, createDefault(), rootDir);
        activeStorageMode = res.storageMode;
        return;
      }
      const { data: parsed } = readJsonWithServerlessFallback<unknown>(
        filePath,
        { rootDir }
      );
      if (!parsed || typeof parsed !== "object") {
        const res = writeJsonAtomically(filePath, createDefault(), rootDir);
        activeStorageMode = res.storageMode;
      }
    } catch {
      try {
        const filePath = resolveDataStorePath(fileName, rootDir);
        const res = writeJsonAtomically(filePath, createDefault(), rootDir);
        activeStorageMode = res.storageMode;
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

  return {
    revenueStore,
    gscStore,
    overrides,
    storageMode: activeStorageMode,
  };
}

export function readClosedLoopRevenueStore(
  rootDir: string = process.cwd()
): ClosedLoopRevenueStore {
  try {
    const filePath = resolveDataStorePath("revenue-store.json", rootDir);
    const { data: parsed } = readJsonWithServerlessFallback<
      Partial<ClosedLoopRevenueStore>
    >(filePath, { rootDir });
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
    zip?: string;
    callId?: string;
    idempotencyKey?: string;
    page?: string;
    isTest?: boolean;
    source?: "leadsmart_webhook" | "dashboard_simulation";
    timestamp?: string;
    incrementIntent?: boolean;
  },
  rootDir: string = process.cwd()
): {
  store: ClosedLoopRevenueStore;
  entry: RevenueLogEntry;
  deduplicated: boolean;
  storageMode: StorageMode;
} {
  const store = readClosedLoopRevenueStore(rootDir);
  const timestamp = input.timestamp || new Date().toISOString();
  const dateKey = timestamp.slice(0, 10);

  const channel: "call" | "form" = input.type === "form" ? "form" : "call";
  const payout = Number(toFiniteNonNegative(input.payout).toFixed(2));
  const status = sanitizeText(input.status, 40, "sold").toLowerCase();
  const city = resolveCanonicalCity(input.city).label;
  const service = resolveCanonicalService(input.service).label;
  const zip = sanitizeText(input.zip, 16, "") || undefined;
  const callId = sanitizeText(input.callId, 80, "") || undefined;
  const idempotencyKey =
    sanitizeText(input.idempotencyKey, 120, "") || undefined;
  const page = normalizePagePath(input.page) ?? undefined;
  const source = input.source ?? "leadsmart_webhook";
  const isTest = Boolean(input.isTest || source === "dashboard_simulation");

  // Strict idempotency guard: prevent duplicate webhook postbacks from double-counting
  if (!isTest && (callId || idempotencyKey)) {
    const normalizedCallId = callId?.toLowerCase();
    const normalizedIdem = idempotencyKey?.toLowerCase();
    const existingDuplicate = store.logs.find((log) => {
      if (log.eventType !== "conversion") return false;
      if (
        normalizedCallId &&
        log.callId &&
        log.callId.toLowerCase() === normalizedCallId
      ) {
        return true;
      }
      if (
        normalizedIdem &&
        log.idempotencyKey &&
        log.idempotencyKey.toLowerCase() === normalizedIdem
      ) {
        return true;
      }
      return false;
    });

    if (existingDuplicate) {
      return {
        store,
        entry: existingDuplicate,
        deduplicated: true,
        storageMode: getStorageMode({ rootDir }),
      };
    }
  }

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
    ...(zip ? { zip } : {}),
    ...(callId ? { callId } : {}),
    ...(idempotencyKey ? { idempotencyKey } : {}),
    ...(page ? { page } : {}),
    ...(isTest ? { isTest: true, tag: "[TEST]" } : {}),
    source,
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
  const { storageMode } = writeJsonAtomically(filePath, store, rootDir);

  return { store, entry, deduplicated: false, storageMode };
}

/**
 * Removes all simulated `[TEST]` leads from `data/revenue-store.json` and
 * recalculates totals strictly from remaining live webhook / site intent records.
 */
export function clearTestLeads(
  rootDir: string = process.cwd()
): {
  store: ClosedLoopRevenueStore;
  removedCount: number;
  storageMode: StorageMode;
} {
  const existing = readClosedLoopRevenueStore(rootDir);
  const isSimulated = (entry: RevenueLogEntry): boolean =>
    Boolean(entry.isTest || entry.source === "dashboard_simulation");

  const keptLogs = existing.logs.filter((entry) => !isSimulated(entry));
  const removedCount = existing.logs.length - keptLogs.length;

  const rebuilt = createDefaultRevenueStore();
  for (const log of keptLogs) {
    const dateKey =
      typeof log.timestamp === "string" && log.timestamp.length >= 10
        ? log.timestamp.slice(0, 10)
        : null;
    if (log.eventType === "intent") {
      if (log.channel === "call") rebuilt.callIntents += 1;
      else rebuilt.formIntents += 1;
    } else {
      const isQualifiedSale =
        log.status !== "rejected" &&
        log.status !== "duplicate" &&
        log.status !== "unqualified" &&
        log.status !== "spam";
      if (isQualifiedSale) {
        const payout = Number(toFiniteNonNegative(log.payout).toFixed(2));
        rebuilt.qualifiedLeads += 1;
        rebuilt.revenue = Number((rebuilt.revenue + payout).toFixed(2));
        if (log.channel === "call") rebuilt.soldCalls += 1;
        else rebuilt.soldForms += 1;
        if (dateKey) {
          rebuilt.dailyQualifiedLeads[dateKey] =
            (rebuilt.dailyQualifiedLeads[dateKey] ?? 0) + 1;
          rebuilt.dailyRevenue[dateKey] = Number(
            ((rebuilt.dailyRevenue[dateKey] ?? 0) + payout).toFixed(2)
          );
        }
      }
    }
  }
  rebuilt.logs = keptLogs;
  rebuilt.lastUpdated = keptLogs[0]?.timestamp ?? null;

  const filePath = resolveDataStorePath("revenue-store.json", rootDir);
  const { storageMode } = writeJsonAtomically(filePath, rebuilt, rootDir);

  return { store: rebuilt, removedCount, storageMode };
}

/**
 * Resets `data/revenue-store.json` to a clean zero baseline.
 */
export function resetRevenueStore(
  rootDir: string = process.cwd()
): { store: ClosedLoopRevenueStore; storageMode: StorageMode } {
  const clean = createDefaultRevenueStore();
  const filePath = resolveDataStorePath("revenue-store.json", rootDir);
  const { storageMode } = writeJsonAtomically(filePath, clean, rootDir);
  return { store: clean, storageMode };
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
): {
  store: ClosedLoopRevenueStore;
  entry: RevenueLogEntry;
  storageMode: StorageMode;
} {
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
  const { storageMode } = writeJsonAtomically(filePath, store, rootDir);

  return { store, entry, storageMode };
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
    const { data: parsed } = readJsonWithServerlessFallback<
      Partial<GscPerformanceStore>
    >(filePath, { rootDir });
    if (!parsed || typeof parsed !== "object") {
      return createDefaultGscStore();
    }
    const pages = Array.isArray(parsed.pages) ? parsed.pages : [];
    const queries = Array.isArray(parsed.queries) ? parsed.queries : [];
    const dailyHistory = normalizeDailyHistoryList(parsed.dailyHistory);
    const totals =
      pages.length > 0
        ? computeGscTotals(pages)
        : queries.length > 0
          ? computeGscTotals(
              queries.map((q) => ({
                page: q.page || "/",
                topQuery: q.query,
                clicks: q.clicks,
                impressions: q.impressions,
                ctr: q.ctr <= 1 ? q.ctr * 100 : q.ctr,
                position: q.position,
              }))
            )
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
      source: parsed.source ?? "awaiting_real_sync",
      totals,
      pages,
      ...(queries.length > 0 ? { queries } : {}),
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
    queries?: RawGscQueryRow[];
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

  const byQuery = new Map<string, RawGscQueryRow>();
  for (const existingQ of existing.queries ?? []) {
    if (existingQ?.query) {
      byQuery.set(`${existingQ.query.toLowerCase()}||${existingQ.page ?? ""}`, existingQ);
    }
  }
  if (Array.isArray(options?.queries)) {
    for (const q of options.queries.slice(0, MAX_GSC_QUERIES)) {
      const cleanQuery = sanitizeText(q.query, 160, "");
      if (!cleanQuery) continue;
      const clicks = Math.round(toFiniteNonNegative(q.clicks));
      const impressions = Math.round(toFiniteNonNegative(q.impressions));
      const ctrFrac =
        impressions > 0
          ? clicks / impressions
          : normalizeCtrPercent(q.ctr, clicks, impressions) / 100;
      const position = Number(toFiniteNonNegative(q.position).toFixed(1));
      const page = q.page ? normalizePagePath(q.page) ?? undefined : undefined;
      byQuery.set(`${cleanQuery.toLowerCase()}||${page ?? ""}`, {
        query: cleanQuery,
        ...(page ? { page } : {}),
        clicks,
        impressions,
        ctr: ctrFrac,
        position,
      });
    }
  }
  const queries = Array.from(byQuery.values())
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, MAX_GSC_QUERIES);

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
      : queries.length > 0
        ? computeGscTotals(
            queries.map((q) => ({
              page: q.page || "/",
              topQuery: q.query,
              clicks: q.clicks,
              impressions: q.impressions,
              ctr: q.ctr <= 1 ? q.ctr * 100 : q.ctr,
              position: q.position,
            }))
          )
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
    ...(queries.length > 0 ? { queries } : {}),
    ...(dailyHistory.length > 0 ? { dailyHistory } : {}),
  };

  const filePath = resolveDataStorePath("gsc-store.json", rootDir);
  writeJsonAtomically(filePath, store, rootDir);
  return store;
}

export function readSeoOverridesStore(
  rootDir: string = process.cwd()
): SeoOverridesStore {
  try {
    const filePath = resolveDataStorePath("seo-overrides.json", rootDir);
    const { data: parsed } = readJsonWithServerlessFallback<
      Partial<SeoOverridesStore>
    >(filePath, { rootDir });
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
  const { data: rawParsed } = readJsonWithServerlessFallback<
    Partial<SeoOverridesStore>
  >(filePath, { rootDir });
  if (!rawParsed || typeof rawParsed !== "object") {
    const empty = createDefaultSeoOverridesStore();
    return { store: empty, totalPagesChecked: 0, sanitizedCount: 0 };
  }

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

  writeJsonAtomically(filePath, nextStore, rootDir);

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

function parseCsvNumber(raw: string | undefined): number {
  if (!raw) return 0;
  const cleaned = raw.replace(/[,%\s]+/g, "").trim();
  const num = Number(cleaned);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

function parseCsvLines(csvText: string): string[][] {
  const normalized = csvText.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = "";
  let inQuotes = false;

  for (let i = 0; i < normalized.length; i += 1) {
    const ch = normalized[i];
    if (inQuotes) {
      if (ch === '"') {
        if (normalized[i + 1] === '"') {
          currentCell += '"';
          i += 1;
        } else {
          inQuotes = false;
        }
      } else {
        currentCell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ",") {
      currentRow.push(currentCell.trim());
      currentCell = "";
    } else if (ch === "\n") {
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell.length > 0)) {
        rows.push(currentRow);
      }
      currentRow = [];
      currentCell = "";
    } else {
      currentCell += ch;
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some((cell) => cell.length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

/**
 * Parses Google Search Console CSV exports (`Queries.csv`, `Pages.csv`,
 * `Dates.csv`, or combined Query+Page CSVs) into structured row objects.
 */
export function parseGscCsvText(csvText: string): {
  rows: Array<Record<string, unknown>>;
  detectedKind: "queries" | "pages" | "dates" | "combined";
} {
  const matrix = parseCsvLines(csvText);
  if (matrix.length < 2) {
    throw new Error(
      "CSV must include a header row and at least one data row (e.g., Top queries,Clicks,Impressions,CTR,Position)."
    );
  }

  const headers = matrix[0].map((h) =>
    h.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
  );

  const findHeaderIndex = (candidates: string[]): number =>
    headers.findIndex((h) => candidates.includes(h));

  const queryIdx = findHeaderIndex(["top queries", "query", "queries", "keyword", "search query"]);
  const pageIdx = findHeaderIndex(["top pages", "page", "pages", "url", "landing page"]);
  const dateIdx = findHeaderIndex(["date", "day"]);
  const clicksIdx = findHeaderIndex(["clicks", "click"]);
  const impressionsIdx = findHeaderIndex(["impressions", "impression", "impr"]);
  const ctrIdx = findHeaderIndex(["ctr", "click through rate"]);
  const positionIdx = findHeaderIndex(["position", "avg position", "average position", "pos"]);

  if (queryIdx === -1 && pageIdx === -1 && dateIdx === -1) {
    throw new Error(
      "Unrecognized GSC CSV headers. Expected `Top queries`, `Top pages`, or `Date` along with `Clicks`, `Impressions`, `CTR`, and `Position`."
    );
  }

  const rows: Array<Record<string, unknown>> = [];
  for (const cells of matrix.slice(1, MAX_GSC_QUERIES + 1)) {
    const record: Record<string, unknown> = {};
    if (queryIdx !== -1 && cells[queryIdx]) {
      record.query = cells[queryIdx];
    }
    if (pageIdx !== -1 && cells[pageIdx]) {
      record.page = cells[pageIdx];
    }
    if (dateIdx !== -1 && cells[dateIdx]) {
      record.date = cells[dateIdx];
    }
    if (clicksIdx !== -1) {
      record.clicks = Math.round(parseCsvNumber(cells[clicksIdx]));
    }
    if (impressionsIdx !== -1) {
      record.impressions = Math.round(parseCsvNumber(cells[impressionsIdx]));
    }
    if (ctrIdx !== -1 && cells[ctrIdx]) {
      record.ctr = parseCsvNumber(cells[ctrIdx]);
    }
    if (positionIdx !== -1 && cells[positionIdx]) {
      record.position = Number(parseCsvNumber(cells[positionIdx]).toFixed(1));
    }

    if (record.query || record.page || record.date) {
      rows.push(record);
    }
  }

  if (rows.length === 0) {
    throw new Error("No valid data rows found in the provided GSC CSV.");
  }

  const detectedKind: "queries" | "pages" | "dates" | "combined" =
    queryIdx !== -1 && pageIdx !== -1
      ? "combined"
      : pageIdx !== -1
        ? "pages"
        : dateIdx !== -1
          ? "dates"
          : "queries";

  return { rows, detectedKind };
}

/**
 * Parses and imports real Google Search Console JSON or CSV (`Queries.csv`,
 * `Pages.csv`, `Dates.csv`, arrays, `{ rows }`, `{ pages }`, `{ data: { rows } }`,
 * and raw GSC Search Analytics `{ rows: [{ keys: [query, page], ... }] }`).
 * Updates `data/gsc-store.json` and, when query rows are present, refreshes
 * `content/growth/gsc-opportunities.json` using serverless-safe storage.
 */
export function importRawGscJson(
  rawInput: unknown,
  rootDir: string = process.cwd(),
  options?: { replace?: boolean; sourceOverride?: GscPerformanceStore["source"] }
): {
  store: GscPerformanceStore;
  importedRowCount: number;
  importedPagesCount: number;
  importedQueriesCount: number;
  importedDaysCount: number;
  opportunitiesUpdated: boolean;
  storageMode: StorageMode;
} {
  let effectiveInput: unknown = rawInput;
  let inferredSource: GscPerformanceStore["source"] =
    options?.sourceOverride ?? "post_sync";

  if (typeof rawInput === "string") {
    const trimmed = rawInput.replace(/^\uFEFF/, "").trim();
    if (!trimmed) {
      throw new Error("GSC payload is empty. Paste valid GSC CSV or JSON.");
    }
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
      try {
        effectiveInput = JSON.parse(trimmed);
      } catch {
        throw new Error(
          "Invalid JSON syntax. Please paste valid Google Search Console JSON or CSV."
        );
      }
    } else {
      const parsedCsv = parseGscCsvText(trimmed);
      effectiveInput = { rows: parsedCsv.rows };
      inferredSource = options?.sourceOverride ?? "csv_import";
    }
  }

  let rawRows: unknown[] = [];
  let explicitDailyRows: unknown[] = [];

  if (Array.isArray(effectiveInput)) {
    rawRows = effectiveInput;
  } else if (effectiveInput && typeof effectiveInput === "object") {
    const obj = effectiveInput as Record<string, unknown>;
    if (Array.isArray(obj.dailyHistory)) {
      explicitDailyRows = obj.dailyHistory;
    } else if (Array.isArray(obj.daily)) {
      explicitDailyRows = obj.daily;
    }

    if (Array.isArray(obj.pages)) {
      rawRows = obj.pages;
    } else if (Array.isArray(obj.rows)) {
      rawRows = obj.rows;
    } else if (Array.isArray(obj.queries)) {
      rawRows = obj.queries;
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
    } else if (
      typeof obj.page === "string" ||
      typeof obj.date === "string" ||
      typeof obj.query === "string"
    ) {
      rawRows = [obj];
    }
  }

  if (rawRows.length === 0 && explicitDailyRows.length === 0) {
    throw new Error(
      "No valid GSC rows found. Provide Queries.csv, Pages.csv, Dates.csv, or JSON containing `rows`, `pages`, `queries`, or `dailyHistory`."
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
    const query = sanitizeText(rawQuery, 160, "");

    if (query) {
      const ctrFraction =
        impressions > 0
          ? clicks / impressions
          : normalizeCtrPercent(rec.ctr, clicks, impressions) / 100;
      queryRows.push({
        query,
        ...(pagePath ? { page: pagePath } : {}),
        clicks,
        impressions,
        ctr: ctrFraction,
        position,
      });
    }

    if (!pagePath) continue;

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

  if (
    aggregated.length === 0 &&
    aggregatedDaily.length === 0 &&
    queryRows.length === 0
  ) {
    throw new Error(
      "Could not extract any valid queries, page paths, or daily date rows from the provided GSC data."
    );
  }

  const store = saveGscPerformanceMetrics(aggregated, inferredSource, rootDir, {
    mergeWithExisting: options?.replace !== true,
    queries: queryRows.length > 0 ? queryRows : undefined,
    dailyHistory: aggregatedDaily.length > 0 ? aggregatedDaily : undefined,
  });

  // Refresh content/growth/gsc-opportunities.json when query rows are present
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
            "Updated via verified Search Console CSV/JSON import from the Growth Engine Dashboard.",
        };
        writeJsonAtomically(oppPath, oppStore, rootDir);
        opportunitiesUpdated = true;
      }
    } catch {
      // Non-fatal if content/growth directory is unavailable
    }
  }

  const importedRowCount =
    aggregated.length > 0 || aggregatedDaily.length > 0
      ? aggregated.length + aggregatedDaily.length
      : queryRows.length;

  return {
    store,
    importedRowCount,
    importedPagesCount: aggregated.length,
    importedQueriesCount: queryRows.length,
    importedDaysCount: aggregatedDaily.length,
    opportunitiesUpdated,
    storageMode: getStorageMode({ rootDir }),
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
  storageMode: StorageMode;
} {
  const { store: gscStore } = loadEffectiveGscPages(rootDir);
  const revenueStore = readClosedLoopRevenueStore(rootDir);
  const existingOverrides = readSeoOverridesStore(rootDir);
  const nowIso = new Date().toISOString();

  const updatedPages: Record<string, PageSeoOverride> = {
    ...existingOverrides.pages,
  };
  const newlyOptimized: PageSeoOverride[] = [];

  // Derive effective page list (falls back to query rows with page paths when pages[] is empty)
  const effectivePages: GscPageMetric[] =
    gscStore.pages.length > 0
      ? gscStore.pages
      : (() => {
          const derived = new Map<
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
          for (const q of gscStore.queries ?? []) {
            const p = normalizePagePath(q.page);
            if (!p) continue;
            const impr = Math.round(toFiniteNonNegative(q.impressions));
            const clicks = Math.round(toFiniteNonNegative(q.clicks));
            const pos = toFiniteNonNegative(q.position);
            const curr = derived.get(p);
            if (!curr) {
              derived.set(p, {
                page: p,
                topQuery: sanitizeText(q.query, 140, ""),
                topQueryImpressions: impr,
                clicks,
                impressions: impr,
                weightedPos: pos * Math.max(1, impr),
              });
            } else {
              curr.clicks += clicks;
              curr.impressions += impr;
              curr.weightedPos += pos * Math.max(1, impr);
              if (impr > curr.topQueryImpressions && q.query) {
                curr.topQuery = sanitizeText(q.query, 140, curr.topQuery);
                curr.topQueryImpressions = impr;
              }
            }
          }
          return Array.from(derived.values()).map((entry) => ({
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
        })();

  for (const metric of effectivePages) {
    if (metric.impressions > 100 && metric.ctr < 2.5) {
      const existing = existingOverrides.pages[metric.page];
      const upgraded = buildHighCtrPlumbingMetadata(metric);
      const override: PageSeoOverride = {
        page: metric.page,
        title: upgraded.title,
        description: upgraded.description,
        // Strictly preserve existing canonicalUrl, h1, and noindex — never alter URLs or canonical tags
        ...(existing?.canonicalUrl ? { canonicalUrl: existing.canonicalUrl } : {}),
        ...(existing?.h1 ? { h1: existing.h1 } : {}),
        ...(existing?.noindex !== undefined ? { noindex: existing.noindex } : {}),
        updatedBy: "auto-optimizer:deterministic",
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

  const realConversionLogs = revenueStore.logs.filter(
    (entry) =>
      entry.eventType === "conversion" &&
      entry.status !== "rejected" &&
      !entry.isTest &&
      entry.source !== "dashboard_simulation"
  );
  const allConversionLogs = revenueStore.logs.filter(
    (entry) => entry.eventType === "conversion" && entry.status !== "rejected"
  );
  const analysisPool =
    realConversionLogs.length > 0
      ? realConversionLogs
      : allConversionLogs.length > 0
        ? allConversionLogs
        : revenueStore.logs;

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
    const topDemandPage =
      [...gscStore.pages]
        .filter(
          (p) =>
            p.page.startsWith("/services/") || p.page.startsWith("/location/")
        )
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
  const { storageMode } = writeJsonAtomically(filePath, nextOverrides, rootDir);

  return {
    overrides: nextOverrides,
    gscStore,
    revenueStore,
    optimizedPageCount: newlyOptimized.length,
    optimizedPages: newlyOptimized,
    storageMode,
  };
}
