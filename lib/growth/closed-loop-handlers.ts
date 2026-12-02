import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import {
  checkSlidingWindowRateLimit,
  extractClientIp,
  isCrossOriginRequest,
  verifySecretToken,
} from "@/lib/growth/route-security";
import {
  clearTestLeads,
  ensureClosedLoopDataStores,
  importRawGscJson,
  normalizePagePath,
  readClosedLoopRevenueStore,
  readGscPerformanceStore,
  readSeoOverridesStore,
  recordLeadSmartConversion,
  recordSiteIntent,
  resetRevenueStore,
  runSiteAutoOptimizer,
  saveGscPerformanceMetrics,
  type GscPageMetric,
} from "@/lib/growth/closed-loop-store";
import { getStorageMode } from "@/lib/growth/serverless-storage";
import {
  GoogleSearchConsoleService,
  sanitizeErrorText,
  sanitizeGscSiteUrl,
} from "@/lib/services/gsc";

const NO_STORE_HEADERS = {
  "Cache-Control": "no-store, max-age=0",
};

const intentRateBuckets = new Map<string, number[]>();
const dashboardActionRateBuckets = new Map<string, number[]>();

export interface ClosedLoopHandlerOptions {
  rootDir?: string;
  env?: NodeJS.ProcessEnv;
  now?: () => number;
  rateLimitMap?: Map<string, number[]>;
  skipRevalidate?: boolean;
  createGscService?: () => Pick<
    GoogleSearchConsoleService,
    "isConfigured" | "fetchSearchAnalytics"
  >;
}

function safeRevalidate(paths: string[], skip?: boolean): void {
  if (skip) return;
  for (const p of paths) {
    try {
      revalidatePath(p);
    } catch {
      // Ignore outside Next.js request context (e.g., unit tests)
    }
  }
}

/**
 * Extracts Leads Smart conversion parameters from JSON body, form-urlencoded
 * body, or URL query parameters (supporting both GET postbacks and POST webhooks).
 */
async function parseLeadSmartPayload(
  req: NextRequest
): Promise<{ ok: true; data: Record<string, unknown> } | { ok: false; error: string }> {
  const params = req.nextUrl.searchParams;
  const fromQuery: Record<string, unknown> = {};
  for (const [key, value] of params.entries()) {
    if (key.toLowerCase() !== "token") {
      fromQuery[key] = value;
    }
  }

  if (req.method === "GET") {
    return { ok: true, data: fromQuery };
  }

  let rawText = "";
  try {
    rawText = await req.text();
  } catch {
    return { ok: true, data: fromQuery };
  }

  if (!rawText.trim()) {
    return { ok: true, data: fromQuery };
  }

  const contentType = (req.headers.get("content-type") ?? "").toLowerCase();
  if (contentType.includes("application/x-www-form-urlencoded")) {
    const formParams = new URLSearchParams(rawText);
    const merged: Record<string, unknown> = { ...fromQuery };
    for (const [k, v] of formParams.entries()) {
      if (k.toLowerCase() !== "token") merged[k] = v;
    }
    return { ok: true, data: merged };
  }

  try {
    const parsed = JSON.parse(rawText);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return { ok: false, error: "Invalid JSON payload." };
    }
    return {
      ok: true,
      data: { ...fromQuery, ...(parsed as Record<string, unknown>) },
    };
  } catch {
    return { ok: false, error: "Invalid JSON payload." };
  }
}

/**
 * 1. Leads Smart Webhook (`GET` & `POST /api/webhooks/leadsmart?token=...`)
 * Protected by `LEADSMART_WEBHOOK_SECRET`.
 */
export async function handleLeadSmartWebhook(
  req: NextRequest,
  options: ClosedLoopHandlerOptions = {}
): Promise<NextResponse> {
  const auth = verifySecretToken(req, "LEADSMART_WEBHOOK_SECRET", {
    customHeader: "x-leadsmart-secret",
    env: options.env,
  });
  if (!auth.ok) {
    return NextResponse.json(
      { success: false, error: auth.error },
      { status: auth.status ?? 401, headers: NO_STORE_HEADERS }
    );
  }

  ensureClosedLoopDataStores(options.rootDir);

  const parsed = await parseLeadSmartPayload(req);
  if (!parsed.ok) {
    return NextResponse.json(
      { success: false, error: parsed.error },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const body = parsed.data;
  const callIdValue = body.call_id ?? body.callId;
  const callId =
    typeof callIdValue === "string" || typeof callIdValue === "number"
      ? String(callIdValue).trim()
      : undefined;
  const zipValue = body.zip ?? body.zipcode ?? body.zip_code ?? body.postal_code;
  const zip =
    typeof zipValue === "string" || typeof zipValue === "number"
      ? String(zipValue).trim()
      : undefined;

  const rawTypeValue = body.type ?? body.lead_type ?? body.channel;
  const rawType =
    typeof rawTypeValue === "string" && rawTypeValue.trim()
      ? rawTypeValue.trim().toLowerCase()
      : callId
        ? "call"
        : "";
  if (rawType !== "call" && rawType !== "form") {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid conversion type. Expected 'call' or 'form'.",
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const rawPayout = body.payout ?? body.revenue ?? body.amount ?? body.price ?? 0;
  const payoutNum = Number(rawPayout);
  if (!Number.isFinite(payoutNum) || payoutNum < 0 || payoutNum > 100_000) {
    return NextResponse.json(
      {
        success: false,
        error: "Invalid payout amount. Must be a non-negative number.",
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const { store, entry, storageMode } = recordLeadSmartConversion(
    {
      type: rawType,
      payout: payoutNum,
      status: typeof body.status === "string" ? body.status : "sold",
      city: typeof body.city === "string" ? body.city : "Houston",
      service:
        typeof body.service === "string" ? body.service : "Emergency Plumbing",
      zip,
      callId,
      page: typeof body.page === "string" ? body.page : undefined,
      source: "leadsmart_webhook",
    },
    options.rootDir
  );

  safeRevalidate(["/growth", "/"], options.skipRevalidate);

  return NextResponse.json(
    {
      success: true,
      method: req.method,
      storageMode,
      entry,
      summary: {
        qualifiedLeads: store.qualifiedLeads,
        revenue: store.revenue,
        soldCalls: store.soldCalls,
        soldForms: store.soldForms,
      },
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}

/**
 * 2. Site Call & Form Intent Tracker (`POST /api/track-intent`)
 * Logs zero-PII tel: click and quote form intents in `data/revenue-store.json`.
 */
export async function handleTrackIntent(
  req: NextRequest,
  options: ClosedLoopHandlerOptions = {}
): Promise<NextResponse> {
  if (isCrossOriginRequest(req)) {
    return NextResponse.json(
      { success: false, error: "Cross-origin intent tracking rejected." },
      { status: 403, headers: NO_STORE_HEADERS }
    );
  }

  const nowMs = (options.now ?? Date.now)();
  const rate = checkSlidingWindowRateLimit({
    key: extractClientIp(req),
    nowMs,
    windowMs: 60_000,
    maxRequests: 30,
    buckets: options.rateLimitMap ?? intentRateBuckets,
  });

  if (!rate.allowed) {
    return NextResponse.json(
      { success: false, error: "Rate limit exceeded for intent tracking." },
      {
        status: 429,
        headers: {
          ...NO_STORE_HEADERS,
          "Retry-After": String(rate.retryAfterSeconds),
        },
      }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON payload." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const rawType = typeof body.type === "string" ? body.type.trim().toLowerCase() : "";
  if (rawType !== "call" && rawType !== "form") {
    return NextResponse.json(
      { success: false, error: "Expected type 'call' or 'form'." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  const { store, entry, storageMode } = recordSiteIntent(
    {
      type: rawType,
      city: typeof body.city === "string" ? body.city : undefined,
      service: typeof body.service === "string" ? body.service : undefined,
      page: typeof body.page === "string" ? body.page : "/",
      event: typeof body.event === "string" ? body.event : undefined,
    },
    options.rootDir
  );

  return NextResponse.json(
    {
      success: true,
      storageMode,
      entry,
      intents: {
        callIntents: store.callIntents,
        formIntents: store.formIntents,
      },
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}

/**
 * 3. Google Search Console Sync (`POST /api/sync/gsc` & `GET /api/sync/gsc`)
 * Authenticated with `GSC_SYNC_SECRET`. Accepts pushed metrics OR pulls live
 * from GSC API when `GSC_CLIENT_EMAIL` & `GSC_PRIVATE_KEY` are configured.
 */
export async function handleGscSyncGet(
  req: NextRequest,
  options: ClosedLoopHandlerOptions = {}
): Promise<NextResponse> {
  const auth = verifySecretToken(req, "GSC_SYNC_SECRET", {
    customHeader: "x-gsc-sync-secret",
    env: options.env,
  });
  if (!auth.ok) {
    return NextResponse.json(
      { success: false, error: auth.error },
      { status: auth.status ?? 401, headers: NO_STORE_HEADERS }
    );
  }

  const store = readGscPerformanceStore(options.rootDir);
  return NextResponse.json(
    {
      success: true,
      storageMode: getStorageMode({ rootDir: options.rootDir, env: options.env }),
      data: store,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}

export async function handleGscSyncPost(
  req: NextRequest,
  options: ClosedLoopHandlerOptions = {}
): Promise<NextResponse> {
  const auth = verifySecretToken(req, "GSC_SYNC_SECRET", {
    customHeader: "x-gsc-sync-secret",
    env: options.env,
  });
  if (!auth.ok) {
    return NextResponse.json(
      { success: false, error: auth.error },
      { status: auth.status ?? 401, headers: NO_STORE_HEADERS }
    );
  }

  const contentType = (req.headers.get("content-type") ?? "").toLowerCase();
  let rawText = "";
  try {
    rawText = await req.text();
  } catch {
    rawText = "";
  }

  if (rawText.length > 500_000) {
    return NextResponse.json(
      { success: false, error: "GSC sync payload exceeds the 500KB limit." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // Path A0: Accept raw text/csv uploads directly (e.g., Queries.csv, Pages.csv, Dates.csv)
  if (
    rawText.trim() &&
    (contentType.includes("text/csv") ||
      (!rawText.trim().startsWith("{") && !rawText.trim().startsWith("[")))
  ) {
    try {
      const imported = importRawGscJson(rawText, options.rootDir, {
        replace: req.nextUrl.searchParams.get("replace") === "true",
        sourceOverride: "csv_import",
      });
      safeRevalidate(["/growth"], options.skipRevalidate);
      return NextResponse.json(
        {
          success: true,
          mode: "csv_import",
          storageMode: imported.storageMode,
          syncedPages: imported.store.pages.length,
          syncedQueries: imported.store.queries?.length ?? 0,
          syncedDays: imported.store.dailyHistory?.length ?? 0,
          opportunitiesUpdated: imported.opportunitiesUpdated,
          data: imported.store,
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    } catch (csvErr) {
      const safeMsg =
        csvErr instanceof Error
          ? sanitizeErrorText(csvErr.message, 220)
          : "Invalid CSV or JSON body.";
      return NextResponse.json(
        { success: false, error: safeMsg },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
  }

  let body: Record<string, unknown> = {};
  try {
    if (rawText.trim()) {
      body = JSON.parse(rawText) as Record<string, unknown>;
    }
  } catch {
    return NextResponse.json(
      { success: false, error: "Invalid JSON body." },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  }

  // Path A1: Accept CSV string inside JSON body (`{ csvText: "..." }` or `{ csv: "..." }`)
  const embeddedCsv =
    typeof body.csvText === "string"
      ? body.csvText
      : typeof body.csv === "string"
        ? body.csv
        : null;
  if (embeddedCsv && embeddedCsv.trim()) {
    try {
      const imported = importRawGscJson(embeddedCsv, options.rootDir, {
        replace: body.replace === true,
        sourceOverride: "csv_import",
      });
      safeRevalidate(["/growth"], options.skipRevalidate);
      return NextResponse.json(
        {
          success: true,
          mode: "csv_import",
          storageMode: imported.storageMode,
          syncedPages: imported.store.pages.length,
          syncedQueries: imported.store.queries?.length ?? 0,
          syncedDays: imported.store.dailyHistory?.length ?? 0,
          opportunitiesUpdated: imported.opportunitiesUpdated,
          data: imported.store,
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    } catch (csvErr) {
      const safeMsg =
        csvErr instanceof Error
          ? sanitizeErrorText(csvErr.message, 220)
          : "Could not parse GSC CSV payload.";
      return NextResponse.json(
        { success: false, error: safeMsg },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }
  }

  // Path A2: Accept pushed GSC performance metrics (`pages`, `rows`, `queries`, `dailyHistory`, or `daily`)
  const incomingList = Array.isArray(body.pages)
    ? body.pages
    : Array.isArray(body.rows)
      ? body.rows
      : Array.isArray(body.queries)
        ? body.queries
        : typeof body.page === "string"
          ? [body]
          : null;

  const incomingDaily = Array.isArray(body.dailyHistory)
    ? body.dailyHistory
    : Array.isArray(body.daily)
      ? body.daily
      : null;

  if ((incomingList && incomingList.length > 0) || (incomingDaily && incomingDaily.length > 0)) {
    const imported = importRawGscJson(body, options.rootDir, {
      replace: body.replace === true,
      sourceOverride: "post_sync",
    });

    safeRevalidate(["/growth"], options.skipRevalidate);

    return NextResponse.json(
      {
        success: true,
        mode: "post_sync",
        storageMode: imported.storageMode,
        syncedPages: imported.store.pages.length,
        syncedQueries: imported.store.queries?.length ?? 0,
        syncedDays: imported.store.dailyHistory?.length ?? 0,
        opportunitiesUpdated: imported.opportunitiesUpdated,
        data: imported.store,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }

  // Path B: Fetch directly from Google Search Console API if credentials are configured
  const env = options.env ?? process.env;
  const createService =
    options.createGscService ??
    (() =>
      new GoogleSearchConsoleService({
        clientEmail: env.GSC_CLIENT_EMAIL,
        privateKey: env.GSC_PRIVATE_KEY,
        siteUrl: sanitizeGscSiteUrl(env.GSC_SITE_URL),
      }));

  try {
    const service = createService();
    if (!service.isConfigured()) {
      return NextResponse.json(
        {
          success: false,
          error:
            "No GSC metrics provided in request body and GSC_CLIENT_EMAIL / GSC_PRIVATE_KEY are not configured.",
        },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const analytics = await service.fetchSearchAnalytics({ rowLimit: 500 });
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

    for (const row of analytics.rows) {
      const pagePath = normalizePagePath(row.page);
      if (!pagePath) continue;
      const existing = byPage.get(pagePath);
      if (!existing) {
        byPage.set(pagePath, {
          page: pagePath,
          topQuery: row.query,
          topQueryImpressions: row.impressions,
          clicks: row.clicks,
          impressions: row.impressions,
          weightedPos: row.position * Math.max(1, row.impressions),
        });
      } else {
        existing.clicks += row.clicks;
        existing.impressions += row.impressions;
        existing.weightedPos += row.position * Math.max(1, row.impressions);
        if (row.impressions > existing.topQueryImpressions && row.query) {
          existing.topQuery = row.query;
          existing.topQueryImpressions = row.impressions;
        }
      }
    }

    const metrics: GscPageMetric[] = Array.from(byPage.values()).map((entry) => ({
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

    const store = saveGscPerformanceMetrics(
      metrics,
      "google_search_console_api",
      options.rootDir,
      { queries: analytics.rows }
    );

    safeRevalidate(["/growth"], options.skipRevalidate);

    return NextResponse.json(
      {
        success: true,
        mode: "google_search_console_api",
        storageMode: getStorageMode({ rootDir: options.rootDir, env }),
        syncedPages: store.pages.length,
        syncedQueries: store.queries?.length ?? 0,
        data: store,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    const safeMsg =
      err instanceof Error
        ? sanitizeErrorText(err.message, 220)
        : "Unable to fetch live Google Search Console metrics.";
    return NextResponse.json(
      { success: false, error: safeMsg },
      { status: 502, headers: NO_STORE_HEADERS }
    );
  }
}

/**
 * 4. Auto-Optimization Endpoint (`POST /api/optimize-site`)
 * Protected by secret token (`GSC_SYNC_SECRET` or `LEADSMART_WEBHOOK_SECRET`).
 */
export async function handleOptimizeSitePost(
  req: NextRequest,
  options: ClosedLoopHandlerOptions = {}
): Promise<NextResponse> {
  const auth = verifySecretToken(
    req,
    ["OPTIMIZE_SITE_SECRET", "GSC_SYNC_SECRET", "LEADSMART_WEBHOOK_SECRET"],
    {
      customHeader: "x-optimize-secret",
      env: options.env,
    }
  );
  if (!auth.ok) {
    return NextResponse.json(
      { success: false, error: auth.error },
      { status: auth.status ?? 401, headers: NO_STORE_HEADERS }
    );
  }

  const result = runSiteAutoOptimizer(options.rootDir);

  safeRevalidate(
    ["/", "/growth", ...result.optimizedPages.map((p) => p.page)],
    options.skipRevalidate
  );

  return NextResponse.json(
    {
      success: true,
      storageMode: result.storageMode,
      optimizedPageCount: result.optimizedPageCount,
      trendingHighlight: result.overrides.trendingHighlight,
      overrides: result.overrides,
    },
    { status: 200, headers: NO_STORE_HEADERS }
  );
}

const SIMULATION_SCENARIOS = [
  {
    type: "call" as const,
    payout: 65,
    city: "Katy",
    service: "Sewer Line Repair",
    page: "/services/sewer-line-repair",
  },
  {
    type: "form" as const,
    payout: 45,
    city: "Cypress",
    service: "Leak Detection",
    page: "/services/leak-detection",
  },
  {
    type: "call" as const,
    payout: 80,
    city: "Houston",
    service: "Emergency Plumbing",
    page: "/services/emergency-plumbing",
  },
  {
    type: "form" as const,
    payout: 55,
    city: "Sugar Land",
    service: "Water Heater Repair",
    page: "/services/water-heater-repair",
  },
];

/**
 * 5A. Dashboard Closed-Loop State Reader (`GET /api/growth/closed-loop`)
 * Auto-initializes missing `data/*.json` files and returns unified state
 * reliably in both AI Studio Preview iframes and production.
 */
export async function handleDashboardClosedLoopGet(
  _req: NextRequest,
  options: ClosedLoopHandlerOptions = {}
): Promise<NextResponse> {
  try {
    const { revenueStore, gscStore, overrides, storageMode } =
      ensureClosedLoopDataStores(options.rootDir);
    return NextResponse.json(
      {
        success: true,
        storageMode,
        revenueStore,
        gscStore,
        overrides,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    const safeMsg =
      err instanceof Error
        ? sanitizeErrorText(err.message, 220)
        : "Unable to load closed-loop dashboard stores.";
    return NextResponse.json(
      { success: false, error: safeMsg },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }
}

/**
 * 5B. Dashboard Control Route (`POST /api/growth/closed-loop`)
 * Powers "Simulate Test Lead", "Run Auto-Optimizer Now", and "Import Real GSC JSON"
 * without failing inside iframe/AI Studio preview proxies, while external webhook
 * and sync routes remain protected by `LEADSMART_WEBHOOK_SECRET` & `GSC_SYNC_SECRET`.
 */
export async function handleDashboardClosedLoopAction(
  req: NextRequest,
  options: ClosedLoopHandlerOptions = {}
): Promise<NextResponse> {
  try {
    const nowMs = (options.now ?? Date.now)();
    const rate = checkSlidingWindowRateLimit({
      key: extractClientIp(req),
      nowMs,
      windowMs: 60_000,
      maxRequests: 30,
      buckets: options.rateLimitMap ?? dashboardActionRateBuckets,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many dashboard actions. Wait ${rate.retryAfterSeconds}s and retry.`,
        },
        {
          status: 429,
          headers: {
            ...NO_STORE_HEADERS,
            "Retry-After": String(rate.retryAfterSeconds),
          },
        }
      );
    }

    // Ensure data/ directory and JSON stores exist with valid JSON before mutating
    ensureClosedLoopDataStores(options.rootDir);

    let body: Record<string, unknown>;
    try {
      const rawText = await req.text();
      body = rawText.trim()
        ? (JSON.parse(rawText) as Record<string, unknown>)
        : {};
    } catch {
      return NextResponse.json(
        { success: false, error: "Invalid JSON payload." },
        { status: 400, headers: NO_STORE_HEADERS }
      );
    }

    const action = typeof body.action === "string" ? body.action.trim() : "";

    if (action === "simulate_lead") {
      const existing = readClosedLoopRevenueStore(options.rootDir);
      const scenario =
        SIMULATION_SCENARIOS[
          existing.qualifiedLeads % SIMULATION_SCENARIOS.length
        ];

      const preferredChannel =
        body.channel === "call" || body.channel === "form"
          ? body.channel
          : scenario.type;

      const { store, entry, storageMode } = recordLeadSmartConversion(
        {
          type: preferredChannel,
          payout: scenario.payout,
          status: "sold",
          city: scenario.city,
          service: scenario.service,
          page: scenario.page,
          isTest: true,
          source: "dashboard_simulation",
          incrementIntent: true,
        },
        options.rootDir
      );

      const overrides = readSeoOverridesStore(options.rootDir);
      const gscStore = readGscPerformanceStore(options.rootDir);

      safeRevalidate(["/growth", "/"], options.skipRevalidate);

      return NextResponse.json(
        {
          success: true,
          action: "simulate_lead",
          storageMode,
          message: `[TEST] Simulated ${preferredChannel === "call" ? "Sold Call" : "Sold Form"} (+$${scenario.payout.toFixed(2)}) for ${scenario.service} in ${scenario.city}. Use "Clear Test Leads" to remove simulated rows.`,
          entry,
          revenueStore: store,
          gscStore,
          overrides,
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    if (action === "clear_test_leads") {
      const { store, removedCount, storageMode } = clearTestLeads(
        options.rootDir
      );
      const overrides = readSeoOverridesStore(options.rootDir);
      const gscStore = readGscPerformanceStore(options.rootDir);

      safeRevalidate(["/growth", "/"], options.skipRevalidate);

      return NextResponse.json(
        {
          success: true,
          action: "clear_test_leads",
          storageMode,
          removedCount,
          message:
            removedCount > 0
              ? `Cleared ${removedCount} simulated [TEST] ${removedCount === 1 ? "lead" : "leads"}. Live webhook totals preserved.`
              : "No simulated [TEST] leads found to clear.",
          revenueStore: store,
          gscStore,
          overrides,
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    if (action === "reset_revenue") {
      const { store, storageMode } = resetRevenueStore(options.rootDir);
      const overrides = readSeoOverridesStore(options.rootDir);
      const gscStore = readGscPerformanceStore(options.rootDir);

      safeRevalidate(["/growth", "/"], options.skipRevalidate);

      return NextResponse.json(
        {
          success: true,
          action: "reset_revenue",
          storageMode,
          message: "Revenue store reset to clean $0.00 baseline.",
          revenueStore: store,
          gscStore,
          overrides,
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    if (action === "run_optimizer") {
      const result = runSiteAutoOptimizer(options.rootDir);

      safeRevalidate(
        ["/", "/growth", ...result.optimizedPages.map((p) => p.page)],
        options.skipRevalidate
      );

      const highlightNote = result.overrides.trendingHighlight
        ? ` Homepage highlight set to "${result.overrides.trendingHighlight.badgeText}".`
        : "";

      return NextResponse.json(
        {
          success: true,
          action: "run_optimizer",
          storageMode: result.storageMode,
          message: `Auto-optimizer updated ${result.optimizedPageCount} low-CTR ${
            result.optimizedPageCount === 1 ? "page" : "pages"
          } (${result.storageMode}).${highlightNote}`,
          revenueStore: result.revenueStore,
          gscStore: result.gscStore,
          overrides: result.overrides,
        },
        { status: 200, headers: NO_STORE_HEADERS }
      );
    }

    if (action === "import_gsc") {
      let rawGscPayload: unknown =
        body.csvText ?? body.payload ?? body.data ?? body.rows ?? body.pages;
      const textInput =
        typeof body.csvText === "string"
          ? body.csvText
          : typeof body.jsonText === "string"
            ? body.jsonText
            : null;

      if (textInput !== null) {
        if (textInput.length > 500_000) {
          return NextResponse.json(
            {
              success: false,
              error: "Pasted GSC data exceeds the 500KB limit.",
            },
            { status: 400, headers: NO_STORE_HEADERS }
          );
        }
        rawGscPayload = textInput;
      }

      try {
        const imported = importRawGscJson(rawGscPayload, options.rootDir, {
          replace: body.replace === true,
        });
        const revenueStore = readClosedLoopRevenueStore(options.rootDir);
        const overrides = readSeoOverridesStore(options.rootDir);

        safeRevalidate(["/growth", "/"], options.skipRevalidate);

        const detailParts: string[] = [];
        if (imported.importedPagesCount > 0) {
          detailParts.push(
            `${imported.importedPagesCount} ${
              imported.importedPagesCount === 1 ? "page" : "pages"
            }`
          );
        }
        if (imported.importedQueriesCount > 0) {
          detailParts.push(
            `${imported.importedQueriesCount} ${
              imported.importedQueriesCount === 1 ? "query" : "queries"
            }`
          );
        }
        if (imported.importedDaysCount > 0) {
          detailParts.push(
            `${imported.importedDaysCount} daily ${
              imported.importedDaysCount === 1 ? "row" : "rows"
            }`
          );
        }
        const summaryLabel =
          detailParts.join(", ") || `${imported.importedRowCount} rows`;

        return NextResponse.json(
          {
            success: true,
            action: "import_gsc",
            storageMode: imported.storageMode,
            importedRowCount: imported.importedRowCount,
            importedPagesCount: imported.importedPagesCount,
            importedQueriesCount: imported.importedQueriesCount,
            importedDaysCount: imported.importedDaysCount,
            opportunitiesUpdated: imported.opportunitiesUpdated,
            message: `Imported ${summaryLabel} (${imported.store.totals.clicks.toLocaleString(
              "en-US"
            )} clicks, ${imported.store.totals.impressions.toLocaleString(
              "en-US"
            )} impressions, ${imported.store.totals.avgCtr.toFixed(
              2
            )}% avg CTR).${
              imported.opportunitiesUpdated
                ? " Top low-CTR opportunities refreshed."
                : ""
            }`,
            revenueStore,
            gscStore: imported.store,
            overrides,
          },
          { status: 200, headers: NO_STORE_HEADERS }
        );
      } catch (importErr) {
        const safeMsg =
          importErr instanceof Error
            ? sanitizeErrorText(importErr.message, 220)
            : "Could not parse GSC CSV or JSON rows.";
        return NextResponse.json(
          { success: false, error: safeMsg },
          { status: 400, headers: NO_STORE_HEADERS }
        );
      }
    }

    return NextResponse.json(
      {
        success: false,
        error:
          "Unknown action. Expected 'simulate_lead', 'clear_test_leads', 'reset_revenue', 'run_optimizer', or 'import_gsc'.",
      },
      { status: 400, headers: NO_STORE_HEADERS }
    );
  } catch (err) {
    const safeMsg =
      err instanceof Error
        ? sanitizeErrorText(err.message, 240)
        : "Unexpected server error processing closed-loop action.";
    return NextResponse.json(
      {
        success: false,
        error: safeMsg,
      },
      { status: 200, headers: NO_STORE_HEADERS }
    );
  }
}
