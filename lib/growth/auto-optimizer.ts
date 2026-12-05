import path from "node:path";
import {
  ensureClosedLoopDataStores,
  readClosedLoopRevenueStore,
  readGscPerformanceStore,
  resolveDataStorePath,
  runSiteAutoOptimizer,
  type ClosedLoopRevenueStore,
  type GscPerformanceStore,
  type PageSeoOverride,
  type SeoOverridesStore,
} from "@/lib/growth/closed-loop-store";
import {
  generateCompliantSeoMetadataWithGemini,
  isGeminiConfigured,
  resolveGeminiModelName,
  type OptimizerAiMode,
} from "@/lib/growth/gemini-optimizer";
import {
  getPersistentBackendName,
  hydrateJsonFileFromPersistentStore,
  persistJsonStore,
  type PersistentBackendName,
} from "@/lib/growth/persistent-store";
import type { StorageMode } from "@/lib/growth/serverless-storage";
import type { GscErrorReportStore, GscTopQueriesStore } from "@/lib/services/gsc";

export interface HydratedClosedLoopState {
  revenueStore: ClosedLoopRevenueStore;
  gscStore: GscPerformanceStore;
  overrides: SeoOverridesStore;
  storageMode: StorageMode;
  persistentBackend: PersistentBackendName;
  hydratedFromRemote: boolean;
}

/**
 * Hydrates all Growth Engine JSON stores (`revenue-store`, `gsc-store`,
 * `seo-overrides`, `gsc-opportunities`, `gsc-errors`) from Supabase or Upstash/KV
 * when configured, warming the local/tmp cache so every server component and
 * synchronous metadata reader shares one consistent source of truth.
 */
export async function hydrateClosedLoopStoresFromPersistentDb(
  options: {
    rootDir?: string;
    env?: NodeJS.ProcessEnv;
  } = {}
): Promise<HydratedClosedLoopState> {
  const rootDir = options.rootDir ?? process.cwd();
  const env = options.env ?? process.env;
  const backend = getPersistentBackendName(env);

  let anyHydrated = false;
  if (backend !== "none") {
    const results = await Promise.all([
      hydrateJsonFileFromPersistentStore<ClosedLoopRevenueStore>(
        "revenue-store",
        resolveDataStorePath("revenue-store.json", rootDir),
        { rootDir, env }
      ),
      hydrateJsonFileFromPersistentStore<GscPerformanceStore>(
        "gsc-store",
        resolveDataStorePath("gsc-store.json", rootDir),
        { rootDir, env }
      ),
      hydrateJsonFileFromPersistentStore<SeoOverridesStore>(
        "seo-overrides",
        resolveDataStorePath("seo-overrides.json", rootDir),
        { rootDir, env }
      ),
      hydrateJsonFileFromPersistentStore<GscTopQueriesStore>(
        "gsc-opportunities",
        path.resolve(rootDir, "content/growth/gsc-opportunities.json"),
        { rootDir, env }
      ),
      hydrateJsonFileFromPersistentStore<GscErrorReportStore>(
        "gsc-errors",
        path.resolve(rootDir, "content/growth/gsc-errors.json"),
        { rootDir, env }
      ),
    ]);
    anyHydrated = results.some((r) => r.hydrated);
  }

  const ensured = ensureClosedLoopDataStores(rootDir);
  return {
    ...ensured,
    storageMode: backend !== "none" ? "persistent_db" : ensured.storageMode,
    persistentBackend: backend,
    hydratedFromRemote: anyHydrated,
  };
}

export interface AsyncAutoOptimizerResult {
  overrides: SeoOverridesStore;
  gscStore: GscPerformanceStore;
  revenueStore: ClosedLoopRevenueStore;
  optimizedPageCount: number;
  optimizedPages: PageSeoOverride[];
  storageMode: StorageMode;
  persistentBackend: PersistentBackendName;
  persistedToRemote: boolean;
  aiMode: OptimizerAiMode;
  modelUsed: string;
  diagnosticNote: string | null;
}

const MAX_GEMINI_PAGES_PER_RUN = 10;

/**
 * Production closed-loop Auto-Optimizer:
 * 1. Hydrates `gsc-store`, `revenue-store`, and `seo-overrides` from Supabase/KV if configured.
 * 2. Runs deterministic compliance baseline (`runSiteAutoOptimizer`) targeting pages
 *    with `Impressions > 100 && CTR < 2.5%` without altering URLs or canonical tags.
 * 3. When `GEMINI_API_KEY` is configured on the server, upgrades up to 10 low-CTR
 *    pages with `@google/genai` (strictly validated for length + affiliate compliance),
 *    falling back cleanly to deterministic templates on missing key or quota error.
 * 4. Persists updated `seo-overrides.json` into Supabase/KV + local/tmp cache.
 */
export async function runSiteAutoOptimizerAsync(
  options: {
    rootDir?: string;
    env?: NodeJS.ProcessEnv;
    useGemini?: boolean;
  } = {}
): Promise<AsyncAutoOptimizerResult> {
  const rootDir = options.rootDir ?? process.cwd();
  const env = options.env ?? process.env;
  const modelUsed = resolveGeminiModelName(env);

  await hydrateClosedLoopStoresFromPersistentDb({ rootDir, env });

  const baseResult = runSiteAutoOptimizer(rootDir);
  let aiMode: OptimizerAiMode = "deterministic_fallback";

  const shouldUseGemini =
    options.useGemini !== false &&
    isGeminiConfigured(env) &&
    baseResult.optimizedPages.length > 0;

  const updatedPages: Record<string, PageSeoOverride> = {
    ...baseResult.overrides.pages,
  };
  const finalOptimizedPages: PageSeoOverride[] = [...baseResult.optimizedPages];

  if (shouldUseGemini) {
    let anyGeminiSuccess = false;
    const gscByPage = new Map(
      baseResult.gscStore.pages.map((p) => [p.page, p])
    );

    const targets = finalOptimizedPages.slice(0, MAX_GEMINI_PAGES_PER_RUN);
    for (let i = 0; i < targets.length; i += 1) {
      const current = targets[i];
      const metric = gscByPage.get(current.page) ?? {
        page: current.page,
        topQuery: current.topQuery,
        clicks: 0,
        impressions: current.impressions,
        ctr: current.previousCtr,
        position: current.position,
      };

      const aiResult = await generateCompliantSeoMetadataWithGemini(metric, {
        env,
      });
      if (aiResult.aiMode === "gemini_live") {
        anyGeminiSuccess = true;
      }

      const upgradedEntry: PageSeoOverride = {
        ...current,
        title: aiResult.title,
        description: aiResult.description,
        // Preserve URL and canonical tag strictly
        page: current.page,
        ...(current.canonicalUrl ? { canonicalUrl: current.canonicalUrl } : {}),
        updatedBy:
          aiResult.aiMode === "gemini_live"
            ? `auto-optimizer:${aiResult.modelUsed}`
            : "auto-optimizer:deterministic",
      };

      updatedPages[current.page] = upgradedEntry;
      finalOptimizedPages[i] = upgradedEntry;
    }

    if (anyGeminiSuccess) {
      aiMode = "gemini_live";
    }
  }

  const finalOverrides: SeoOverridesStore = {
    ...baseResult.overrides,
    pages: updatedPages,
  };

  const persisted = await persistJsonStore(
    "seo-overrides",
    resolveDataStorePath("seo-overrides.json", rootDir),
    finalOverrides,
    { rootDir, env }
  );

  let diagnosticNote: string | null = null;
  if (finalOptimizedPages.length === 0) {
    const totalPages = baseResult.gscStore.pages.length;
    const totalQueries = baseResult.gscStore.queries?.length ?? 0;
    if (totalPages === 0 && totalQueries === 0) {
      diagnosticNote =
        "No live GSC metrics synced yet in data/gsc-store.json. Connect GSC Service Account secrets or import Pages.csv / Queries.csv first.";
    } else if (totalPages === 0 && totalQueries > 0) {
      diagnosticNote =
        "Synced GSC data contains query-only rows without page URLs. Import Pages.csv or run live GSC API sync to optimize page metadata.";
    } else {
      diagnosticNote = `Analyzed ${totalPages} synced GSC ${
        totalPages === 1 ? "page" : "pages"
      }; none currently match the low-CTR threshold (Impressions > 100 & CTR < 2.5%).`;
    }
  }

  return {
    overrides: finalOverrides,
    gscStore: readGscPerformanceStore(rootDir),
    revenueStore: readClosedLoopRevenueStore(rootDir),
    optimizedPageCount: finalOptimizedPages.length,
    optimizedPages: finalOptimizedPages,
    storageMode: persisted.storageMode,
    persistentBackend: persisted.backend,
    persistedToRemote: persisted.persistedToRemote,
    aiMode,
    modelUsed,
    diagnosticNote,
  };
}
