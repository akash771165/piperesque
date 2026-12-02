import fs from "node:fs";
import path from "node:path";
import { readJsonWithServerlessFallback } from "@/lib/growth/serverless-storage";
import {
  DEFAULT_TOP_QUERIES_STORE_RELATIVE_PATH,
  GoogleSearchConsoleService,
  classifyRankingTier,
  extractPagePath,
  sanitizeGscSiteUrl,
  selectTopHighImpressionLowCtrQueries,
  type GscTopQueriesStore,
  type LowCtrQueryOpportunity,
  type RawGscQueryRow,
} from "@/lib/services/gsc";

export {
  classifyRankingTier,
  extractPagePath,
  selectTopHighImpressionLowCtrQueries,
  type LowCtrQueryOpportunity,
  type RawGscQueryRow,
};

export interface GscOpportunitiesSummaryResult {
  status: "LIVE" | "CACHED_STORE" | "NOT_CONFIGURED" | "ERROR";
  sourceLabel: string;
  storeFile: string;
  asOfDate: string | null;
  totalQueriesAnalyzed: number;
  queries: LowCtrQueryOpportunity[];
  message?: string;
}

interface StoredGscPayload {
  asOfDate: string | null;
  rows: RawGscQueryRow[];
  storeFile: string;
  isLiveCache: boolean;
}

const DISALLOWED_SEEDED_SOURCES = new Set([
  "seeded_search_intelligence",
  "awaiting_real_sync",
  "mock",
  "demo",
  "sample",
]);

function isSeededOrEmptySource(source?: unknown): boolean {
  if (typeof source !== "string") return false;
  return DISALLOWED_SEEDED_SOURCES.has(source.trim().toLowerCase());
}

/**
 * Reads the dedicated top-queries JSON store (`content/growth/gsc-opportunities.json`)
 * with serverless `/tmp` read-through if it contains freshly stored live/imported queries.
 */
function readTopQueriesStore(
  rootDir: string,
  limit: number
): GscOpportunitiesSummaryResult | null {
  const storePath = path.resolve(
    rootDir,
    DEFAULT_TOP_QUERIES_STORE_RELATIVE_PATH
  );

  try {
    const { data: parsed } =
      readJsonWithServerlessFallback<Partial<GscTopQueriesStore>>(storePath, {
        rootDir,
      });

    if (
      parsed &&
      parsed.status === "LIVE" &&
      !isSeededOrEmptySource(parsed.source) &&
      Array.isArray(parsed.queries) &&
      parsed.queries.length > 0
    ) {
      return {
        status: "LIVE",
        sourceLabel: "GSC Live / Imported Store",
        storeFile: DEFAULT_TOP_QUERIES_STORE_RELATIVE_PATH,
        asOfDate: parsed.asOfDate ?? null,
        totalQueriesAnalyzed:
          typeof parsed.totalQueriesAnalyzed === "number"
            ? parsed.totalQueriesAnalyzed
            : parsed.queries.length,
        queries: parsed.queries.slice(0, limit),
      };
    }
  } catch {
    // Ignore invalid JSON and fall through to other stores
  }

  return null;
}

/**
 * Reads persisted Search Console query rows from the local growth data stores.
 * Explicitly skips seeded/mock cache files so fake queries never leak into the UI.
 */
export function readGscRowsFromDataStores(
  rootDir: string = process.cwd()
): StoredGscPayload | null {
  const cacheDir = path.resolve(rootDir, "content/growth/cache");
  if (fs.existsSync(cacheDir)) {
    const cacheFiles = fs
      .readdirSync(cacheDir)
      .filter((f) => f.startsWith("gsc_") && f.endsWith(".json"))
      .sort()
      .reverse();

    // 1. Prefer any cached live GSC API snapshot first
    for (const fileName of cacheFiles) {
      try {
        const { data: parsed } = readJsonWithServerlessFallback<{
          data?: {
            status?: string;
            source?: string;
            asOfDate?: string;
            rows?: RawGscQueryRow[];
          };
        }>(path.join(cacheDir, fileName), { rootDir });
        if (
          parsed?.data?.status === "LIVE" &&
          !isSeededOrEmptySource(parsed.data.source) &&
          Array.isArray(parsed.data.rows) &&
          parsed.data.rows.length > 0
        ) {
          return {
            asOfDate: parsed.data.asOfDate ?? null,
            rows: parsed.data.rows,
            storeFile: `content/growth/cache/${fileName}`,
            isLiveCache: true,
          };
        }
      } catch {
        // Skip unreadable cache file
      }
    }

    // 2. Fall back to persisted non-seeded GSC query cache store
    for (const fileName of cacheFiles) {
      try {
        const { data: parsed } = readJsonWithServerlessFallback<{
          data?: {
            source?: string;
            asOfDate?: string;
            rows?: RawGscQueryRow[];
          };
        }>(path.join(cacheDir, fileName), { rootDir });
        if (
          parsed?.data &&
          !isSeededOrEmptySource(parsed.data.source) &&
          Array.isArray(parsed.data.rows) &&
          parsed.data.rows.length > 0
        ) {
          return {
            asOfDate: parsed.data.asOfDate ?? null,
            rows: parsed.data.rows,
            storeFile: `content/growth/cache/${fileName}`,
            isLiveCache: false,
          };
        }
      } catch {
        // Skip unreadable cache file
      }
    }
  }

  // 3. Check data/gsc-store.json for real synced/imported queries (CSV/JSON import)
  const gscStorePath = path.resolve(rootDir, "data/gsc-store.json");
  try {
    const { data: gscStore } = readJsonWithServerlessFallback<{
      lastSyncedAt?: string | null;
      source?: string;
      queries?: RawGscQueryRow[];
      pages?: Array<{
        page: string;
        topQuery?: string;
        clicks: number;
        impressions: number;
        ctr: number;
        position: number;
      }>;
    }>(gscStorePath, { rootDir });

    if (gscStore && !isSeededOrEmptySource(gscStore.source)) {
      if (Array.isArray(gscStore.queries) && gscStore.queries.length > 0) {
        return {
          asOfDate: gscStore.lastSyncedAt
            ? gscStore.lastSyncedAt.split("T")[0]
            : null,
          rows: gscStore.queries,
          storeFile: "data/gsc-store.json",
          isLiveCache: true,
        };
      }
      if (Array.isArray(gscStore.pages) && gscStore.pages.length > 0) {
        const queryRows: RawGscQueryRow[] = gscStore.pages
          .filter((p) => typeof p.topQuery === "string" && p.topQuery.trim())
          .map((p) => ({
            query: p.topQuery!.trim(),
            page: p.page,
            clicks: p.clicks,
            impressions: p.impressions,
            ctr: p.impressions > 0 ? p.clicks / p.impressions : p.ctr / 100,
            position: p.position,
          }));
        if (queryRows.length > 0) {
          return {
            asOfDate: gscStore.lastSyncedAt
              ? gscStore.lastSyncedAt.split("T")[0]
              : null,
            rows: queryRows,
            storeFile: "data/gsc-store.json",
            isLiveCache: true,
          };
        }
      }
    }
  } catch {
    // Ignore parse errors
  }

  // 4. Check performance-store.json for stored GSC snapshot rows
  const perfStorePath = path.resolve(
    rootDir,
    "content/growth/performance-store.json"
  );
  try {
    const { data: perf } = readJsonWithServerlessFallback<{
      lastCycleAt?: string | null;
      gscRows?: RawGscQueryRow[];
      dailySnapshots?: Array<{ date?: string; gscRows?: RawGscQueryRow[] }>;
    }>(perfStorePath, { rootDir });
    if (perf) {
      if (Array.isArray(perf.gscRows) && perf.gscRows.length > 0) {
        return {
          asOfDate: perf.lastCycleAt ? perf.lastCycleAt.split("T")[0] : null,
          rows: perf.gscRows,
          storeFile: "content/growth/performance-store.json",
          isLiveCache: false,
        };
      }
      const latestWithRows = [...(perf.dailySnapshots ?? [])]
        .reverse()
        .find((s) => Array.isArray(s.gscRows) && s.gscRows.length > 0);
      if (latestWithRows?.gscRows) {
        return {
          asOfDate: latestWithRows.date ?? null,
          rows: latestWithRows.gscRows,
          storeFile: "content/growth/performance-store.json",
          isLiveCache: false,
        };
      }
    }
  } catch {
    // Ignore parse errors
  }

  return null;
}

/**
 * Loads the top N high-impression / low-CTR queries using GoogleSearchConsoleService
 * (caching results in content/growth/gsc-opportunities.json via serverless-safe storage)
 * when configured and falling back transparently to real persisted data stores.
 */
export async function loadTopLowCtrQueries(
  limit = 3,
  options?: { rootDir?: string; skipLiveApi?: boolean }
): Promise<GscOpportunitiesSummaryResult> {
  const rootDir = options?.rootDir ?? process.cwd();
  const growthDir = path.resolve(rootDir, "content/growth");
  const topStorePath = path.resolve(
    rootDir,
    DEFAULT_TOP_QUERIES_STORE_RELATIVE_PATH
  );
  const clientEmail = process.env.GSC_CLIENT_EMAIL;
  const privateKey = process.env.GSC_PRIVATE_KEY;
  const siteUrl = sanitizeGscSiteUrl(process.env.GSC_SITE_URL);

  // Reuse freshly written gsc-opportunities.json if under 6 hours old
  try {
    const { data: cached } =
      readJsonWithServerlessFallback<Partial<GscTopQueriesStore>>(
        topStorePath,
        { rootDir }
      );
    if (cached) {
      const ageHours = cached.updatedAt
        ? (Date.now() - new Date(cached.updatedAt).getTime()) / (1000 * 60 * 60)
        : Infinity;
      if (
        ageHours < 6 &&
        cached.status === "LIVE" &&
        !isSeededOrEmptySource(cached.source) &&
        Array.isArray(cached.queries) &&
        cached.queries.length > 0
      ) {
        return {
          status: "LIVE",
          sourceLabel: "GSC API (Live)",
          storeFile: DEFAULT_TOP_QUERIES_STORE_RELATIVE_PATH,
          asOfDate: cached.asOfDate ?? null,
          totalQueriesAnalyzed:
            cached.totalQueriesAnalyzed ?? cached.queries.length,
          queries: cached.queries.slice(0, limit),
        };
      }
    }
  } catch {
    // Proceed to refresh or fallback stores
  }

  let liveApiError: string | undefined;

  if (!options?.skipLiveApi && clientEmail && privateKey) {
    try {
      const gscService = new GoogleSearchConsoleService({
        clientEmail,
        privateKey,
        siteUrl,
      });
      const result = await gscService.fetchAndStoreTopLowCtrQueries({
        limit,
        storePath: topStorePath,
        allowedBaseDir: growthDir,
      });

      if (result.success && result.data.queries.length > 0) {
        return {
          status: "LIVE",
          sourceLabel: "GSC API (Live)",
          storeFile: DEFAULT_TOP_QUERIES_STORE_RELATIVE_PATH,
          asOfDate: result.data.asOfDate,
          totalQueriesAnalyzed: result.data.totalQueriesAnalyzed,
          queries: result.data.queries,
        };
      }

      if (!result.success && result.error) {
        liveApiError = result.error;
      }
    } catch (err) {
      liveApiError =
        err instanceof Error ? err.message : "Live GSC fetch failed";
    }
  }

  // Fallback 1: previously stored live/imported top queries in gsc-opportunities.json
  const storedTop = readTopQueriesStore(rootDir, limit);
  if (storedTop) {
    return {
      ...storedTop,
      message: liveApiError
        ? "Showing stored Search Console data while live API refresh is unavailable."
        : undefined,
    };
  }

  // Fallback 2: real persisted GSC data (excluding seeded/mock files)
  const stored = readGscRowsFromDataStores(rootDir);
  if (stored && stored.rows.length > 0) {
    return {
      status: stored.isLiveCache ? "LIVE" : "CACHED_STORE",
      sourceLabel: stored.isLiveCache ? "GSC Synced Data" : "Growth Data Store",
      storeFile: stored.storeFile,
      asOfDate: stored.asOfDate,
      totalQueriesAnalyzed: stored.rows.length,
      queries: selectTopHighImpressionLowCtrQueries(stored.rows, limit),
      message: liveApiError
        ? "Showing stored Search Console data while live API refresh is unavailable."
        : undefined,
    };
  }

  return {
    status: clientEmail && privateKey ? "ERROR" : "NOT_CONFIGURED",
    sourceLabel: clientEmail && privateKey ? "GSC API Error" : "Awaiting Real Sync",
    storeFile: DEFAULT_TOP_QUERIES_STORE_RELATIVE_PATH,
    asOfDate: null,
    totalQueriesAnalyzed: 0,
    queries: [],
    message:
      liveApiError ||
      "No live data synced yet. Upload or paste GSC Queries.csv / Pages.csv or connect the Search Console API.",
  };
}
