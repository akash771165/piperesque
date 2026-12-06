import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { NextRequest } from "next/server";
import {
  handleDashboardClosedLoopAction,
  handleDashboardClosedLoopGet,
  handleGscSyncGet,
  handleGscSyncPost,
  handleLeadSmartWebhook,
  handleOptimizeSitePost,
  handleTrackIntent,
} from "@/lib/growth/closed-loop-handlers";
import { sanitizeGscSiteUrl, validateSiteUrl } from "@/lib/services/gsc";
import {
  buildHighCtrPlumbingMetadata,
  enforceAffiliateCompliance,
  getPageSeoOverride,
  getTrendingServiceHighlight,
  readClosedLoopRevenueStore,
  readGscPerformanceStore,
  readSeoOverridesStore,
  sanitizeSeoOverridesFile,
} from "@/lib/growth/closed-loop-store";
import {
  readJsonWithServerlessFallback,
  writeJsonWithServerlessFallback,
} from "@/lib/growth/serverless-storage";
import { GSC_TOP_PAGE_FAQS, mergeCompliantFaqs } from "@/lib/seo/gsc-faqs";
import { faqPageSchema } from "@/lib/seo/schema";

function makeRequest(
  url: string,
  options: {
    method?: string;
    body?: unknown;
    headers?: Record<string, string>;
  } = {}
): NextRequest {
  const { method = "POST", body, headers = {} } = options;
  const parsedUrl = new URL(url);
  return new NextRequest(url, {
    method,
    headers: {
      host: parsedUrl.host,
      "content-type": "application/json",
      ...headers,
    },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

function makeTestEnv(
  overrides: Record<string, string> = {}
): NodeJS.ProcessEnv {
  return {
    NODE_ENV: "test",
    ...overrides,
  };
}

describe("Closed-Loop Lead Generation & Self-Optimizing SEO System", () => {
  let tmpDir: string;

  beforeEach(() => {
    tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "piperesque-closed-loop-"));
  });

  afterEach(() => {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  });

  describe("Graceful missing-file fallbacks", () => {
    it("returns clean default stores when data/*.json files do not exist", () => {
      const revenue = readClosedLoopRevenueStore(tmpDir);
      const gsc = readGscPerformanceStore(tmpDir);
      const overrides = readSeoOverridesStore(tmpDir);

      expect(revenue.qualifiedLeads).toBe(0);
      expect(revenue.revenue).toBe(0);
      expect(revenue.logs).toEqual([]);
      expect(gsc.pages).toEqual([]);
      expect(gsc.totals.impressions).toBe(0);
      expect(overrides.pages).toEqual({});
      expect(getPageSeoOverride("/services/emergency-plumbing", tmpDir)).toBeNull();
      expect(getTrendingServiceHighlight(tmpDir)).toBeNull();
    });
  });

  describe("POST /api/webhooks/leadsmart", () => {
    it("fails closed with 503 when LEADSMART_WEBHOOK_SECRET is not set", async () => {
      const req = makeRequest(
        "http://127.0.0.1:3000/api/webhooks/leadsmart?token=abc",
        {
          body: { type: "call", payout: 75, status: "sold", city: "Katy", service: "Sewer Line Repair" },
        }
      );

      const res = await handleLeadSmartWebhook(req, {
        rootDir: tmpDir,
        env: makeTestEnv(),
        skipRevalidate: true,
      });

      expect(res.status).toBe(503);
    });

    it("rejects invalid webhook token with 401", async () => {
      const req = makeRequest(
        "http://127.0.0.1:3000/api/webhooks/leadsmart?token=wrong-secret",
        {
          body: { type: "call", payout: 75, status: "sold", city: "Katy", service: "Sewer Line Repair" },
        }
      );

      const res = await handleLeadSmartWebhook(req, {
        rootDir: tmpDir,
        env: makeTestEnv({ LEADSMART_WEBHOOK_SECRET: "super-secret-123" }),
        skipRevalidate: true,
      });

      expect(res.status).toBe(401);
    });

    it("records call and form conversions in data/revenue-store.json when authenticated", async () => {
      const env = makeTestEnv({ LEADSMART_WEBHOOK_SECRET: "super-secret-123" });

      const callRes = await handleLeadSmartWebhook(
        makeRequest(
          "http://127.0.0.1:3000/api/webhooks/leadsmart?token=super-secret-123",
          {
            body: {
              type: "call",
              payout: 85.5,
              status: "sold",
              city: "Katy",
              service: "Sewer Line Repair",
            },
          }
        ),
        { rootDir: tmpDir, env, skipRevalidate: true }
      );
      expect(callRes.status).toBe(200);

      const formRes = await handleLeadSmartWebhook(
        makeRequest(
          "http://127.0.0.1:3000/api/webhooks/leadsmart?token=super-secret-123",
          {
            body: {
              type: "form",
              payout: 45,
              status: "sold",
              city: "Houston",
              service: "Water Heater Repair",
            },
          }
        ),
        { rootDir: tmpDir, env, skipRevalidate: true }
      );
      expect(formRes.status).toBe(200);

      const store = readClosedLoopRevenueStore(tmpDir);
      expect(store.qualifiedLeads).toBe(2);
      expect(store.revenue).toBe(130.5);
      expect(store.soldCalls).toBe(1);
      expect(store.soldForms).toBe(1);
      expect(store.logs).toHaveLength(2);
      expect(store.logs[0].channel).toBe("form");
      expect(store.logs[1].channel).toBe("call");
    });

    it("supports GET postback requests with query parameters for affiliate networks like Leads Smart", async () => {
      const env = makeTestEnv({ LEADSMART_WEBHOOK_SECRET: "postback-secret-456" });

      const getRes = await handleLeadSmartWebhook(
        makeRequest(
          "http://127.0.0.1:3000/api/webhooks/leadsmart?token=postback-secret-456&type=call&payout=72.5&status=sold&city=Katy&service=Sewer+Line+Repair",
          { method: "GET" }
        ),
        { rootDir: tmpDir, env, skipRevalidate: true }
      );
      expect(getRes.status).toBe(200);
      const json = await getRes.json();
      expect(json.success).toBe(true);
      expect(json.method).toBe("GET");
      expect(json.summary.qualifiedLeads).toBe(1);
      expect(json.summary.revenue).toBe(72.5);
      expect(json.summary.soldCalls).toBe(1);
    });
  });

  describe("POST /api/track-intent", () => {
    it("logs call and form intents and blocks cross-origin requests", async () => {
      const buckets = new Map<string, number[]>();

      const crossOrigin = await handleTrackIntent(
        makeRequest("http://127.0.0.1:3000/api/track-intent", {
          headers: { origin: "https://evil.example" },
          body: { type: "call", page: "/services/emergency-plumbing" },
        }),
        { rootDir: tmpDir, rateLimitMap: buckets }
      );
      expect(crossOrigin.status).toBe(403);

      const callIntent = await handleTrackIntent(
        makeRequest("http://127.0.0.1:3000/api/track-intent", {
          headers: { origin: "http://127.0.0.1:3000" },
          body: { type: "call", page: "/services/emergency-plumbing", event: "phone_click_hero" },
        }),
        { rootDir: tmpDir, rateLimitMap: buckets }
      );
      expect(callIntent.status).toBe(200);

      const formIntent = await handleTrackIntent(
        makeRequest("http://127.0.0.1:3000/api/track-intent", {
          headers: { origin: "http://127.0.0.1:3000" },
          body: { type: "form", service: "Leak Detection", page: "/contact" },
        }),
        { rootDir: tmpDir, rateLimitMap: buckets }
      );
      expect(formIntent.status).toBe(200);

      const store = readClosedLoopRevenueStore(tmpDir);
      expect(store.callIntents).toBe(1);
      expect(store.formIntents).toBe(1);
      expect(store.logs).toHaveLength(2);
    });
  });

  describe("GSC Sync (/api/sync/gsc) & Auto-Optimizer (/api/optimize-site)", () => {
    it("syncs pushed GSC metrics and upgrades only pages with impressions > 100 and CTR < 2.5%", async () => {
      const env = makeTestEnv({
        GSC_SYNC_SECRET: "gsc-token-999",
        LEADSMART_WEBHOOK_SECRET: "leadsmart-token-999",
      });

      const syncRes = await handleGscSyncPost(
        makeRequest("http://127.0.0.1:3000/api/sync/gsc?token=gsc-token-999", {
          body: {
            pages: [
              {
                page: "https://www.piperesque.com/services/emergency-plumbing",
                topQuery: "emergency plumber houston",
                clicks: 4,
                impressions: 320,
                ctr: 0.0125, // decimal CTR -> normalized to 1.25%
                position: 8.4,
              },
              {
                page: "/services/drain-cleaning",
                topQuery: "drain cleaning houston",
                clicks: 25,
                impressions: 400,
                ctr: 6.25, // healthy CTR -> must NOT be overridden
                position: 4.1,
              },
              {
                page: "/service-areas/katy",
                topQuery: "katy plumber",
                clicks: 0,
                impressions: 50, // <= 100 impressions -> must NOT be overridden
                ctr: 0,
                position: 14.2,
              },
            ],
          },
        }),
        { rootDir: tmpDir, env, skipRevalidate: true }
      );
      expect(syncRes.status).toBe(200);

      const getRes = await handleGscSyncGet(
        makeRequest("http://127.0.0.1:3000/api/sync/gsc?token=gsc-token-999", {
          method: "GET",
        }),
        { rootDir: tmpDir, env }
      );
      expect(getRes.status).toBe(200);

      // Seed a sold conversion so auto-optimizer computes Trending Highlight
      await handleLeadSmartWebhook(
        makeRequest(
          "http://127.0.0.1:3000/api/webhooks/leadsmart?token=leadsmart-token-999",
          {
            body: {
              type: "call",
              payout: 95,
              status: "sold",
              city: "Cypress",
              service: "Sewer Line Repair",
            },
          }
        ),
        { rootDir: tmpDir, env, skipRevalidate: true }
      );

      // Run auto-optimizer
      const optRes = await handleOptimizeSitePost(
        makeRequest("http://127.0.0.1:3000/api/optimize-site?token=gsc-token-999"),
        { rootDir: tmpDir, env, skipRevalidate: true }
      );
      expect(optRes.status).toBe(200);
      const optJson = await optRes.json();
      expect(optJson.optimizedPageCount).toBe(1);

      const emergencyOverride = getPageSeoOverride(
        "/services/emergency-plumbing",
        tmpDir
      );
      expect(emergencyOverride).not.toBeNull();
      expect(emergencyOverride?.previousCtr).toBe(1.25);
      expect(emergencyOverride?.title).toContain("Houston, TX");

      // High-CTR and low-impression pages remain untouched
      expect(getPageSeoOverride("/services/drain-cleaning", tmpDir)).toBeNull();
      expect(getPageSeoOverride("/service-areas/katy", tmpDir)).toBeNull();

      // Trending service highlight reflects top converting service & city
      const highlight = getTrendingServiceHighlight(tmpDir);
      expect(highlight?.service).toBe("Sewer Line Repair");
      expect(highlight?.city).toBe("Cypress");
      expect(highlight?.serviceSlug).toBe("sewer-line-repair");
    });
  });

  describe("POST /api/growth/closed-loop dashboard actions", () => {
    it("supports simulate_lead and run_optimizer end-to-end", async () => {
      const buckets = new Map<string, number[]>();

      const simRes = await handleDashboardClosedLoopAction(
        makeRequest("http://127.0.0.1:3000/api/growth/closed-loop", {
          headers: { origin: "http://127.0.0.1:3000" },
          body: { action: "simulate_lead" },
        }),
        { rootDir: tmpDir, rateLimitMap: buckets, skipRevalidate: true }
      );
      expect(simRes.status).toBe(200);
      const simJson = await simRes.json();
      expect(simJson.revenueStore.qualifiedLeads).toBe(1);
      expect(simJson.revenueStore.revenue).toBeGreaterThan(0);

      const optRes = await handleDashboardClosedLoopAction(
        makeRequest("http://127.0.0.1:3000/api/growth/closed-loop", {
          headers: { origin: "http://127.0.0.1:3000" },
          body: { action: "run_optimizer" },
        }),
        { rootDir: tmpDir, rateLimitMap: buckets, skipRevalidate: true }
      );
      expect(optRes.status).toBe(200);
      const optJson = await optRes.json();
      expect(optJson.overrides.trendingHighlight).not.toBeNull();
      expect(optJson.overrides.trendingHighlight.service).toBe("Sewer Line Repair");
      expect(optJson.overrides.trendingHighlight.city).toBe("Katy");
    });

    it("auto-initializes missing data stores on GET and allows iframe/preview POST actions plus GSC JSON import", async () => {
      const buckets = new Map<string, number[]>();

      // GET auto-initializes data/*.json even when directory does not exist yet
      const getRes = await handleDashboardClosedLoopGet(
        makeRequest("http://127.0.0.1:3000/api/growth/closed-loop", {
          method: "GET",
        }),
        { rootDir: tmpDir }
      );
      expect(getRes.status).toBe(200);
      const getJson = await getRes.json();
      expect(getJson.success).toBe(true);
      expect(fs.existsSync(path.join(tmpDir, "data", "revenue-store.json"))).toBe(true);
      expect(fs.existsSync(path.join(tmpDir, "data", "gsc-store.json"))).toBe(true);
      expect(fs.existsSync(path.join(tmpDir, "data", "seo-overrides.json"))).toBe(true);

      // POST works cleanly from a reverse-proxied AI Studio Preview origin
      const importRes = await handleDashboardClosedLoopAction(
        makeRequest("http://127.0.0.1:3000/api/growth/closed-loop", {
          headers: { origin: "https://ais-dev-preview.asia-northeast1.run.app" },
          body: {
            action: "import_gsc",
            jsonText: JSON.stringify({
              rows: [
                {
                  keys: [
                    "sewer line repair houston",
                    "https://www.piperesque.com/services/sewer-line-repair",
                  ],
                  clicks: 18,
                  impressions: 1200,
                  ctr: 0.015,
                  position: 8.2,
                },
              ],
            }),
          },
        }),
        { rootDir: tmpDir, rateLimitMap: buckets, skipRevalidate: true }
      );
      expect(importRes.status).toBe(200);
      const importJson = await importRes.json();
      expect(importJson.success).toBe(true);
      expect(importJson.importedRowCount).toBe(1);
      expect(importJson.gscStore.totals.impressions).toBe(1200);
      expect(importJson.opportunitiesUpdated).toBe(true);

      // Running optimizer with zero leads still upgrades low-CTR pages AND sets GSC-backed highlight
      const optRes = await handleDashboardClosedLoopAction(
        makeRequest("http://127.0.0.1:3000/api/growth/closed-loop", {
          headers: { origin: "https://ais-dev-preview.asia-northeast1.run.app" },
          body: { action: "run_optimizer" },
        }),
        { rootDir: tmpDir, rateLimitMap: buckets, skipRevalidate: true }
      );
      expect(optRes.status).toBe(200);
      const optJson = await optRes.json();
      expect(optJson.success).toBe(true);
      expect(optJson.overrides.pages["/services/sewer-line-repair"]).toBeDefined();
      expect(optJson.overrides.trendingHighlight).not.toBeNull();
    });
  });

  describe("GSC_SITE_URL validation hardening", () => {
    it("accepts trailing slashes, no trailing slash, quoted env values, sc-domain, empty fallback, and bare domains while rejecting insecure schemes", () => {
      expect(sanitizeGscSiteUrl(undefined)).toBe("https://www.piperesque.com/");
      expect(sanitizeGscSiteUrl('  "https://www.piperesque.com/"  ')).toBe(
        "https://www.piperesque.com/"
      );
      expect(sanitizeGscSiteUrl("''")).toBe("https://www.piperesque.com/");
      expect(validateSiteUrl("https://www.piperesque.com")).toBe(
        "https://www.piperesque.com/"
      );
      expect(validateSiteUrl("https://www.piperesque.com/")).toBe(
        "https://www.piperesque.com/"
      );
      expect(validateSiteUrl('"https://www.piperesque.com/"')).toBe(
        "https://www.piperesque.com/"
      );
      expect(validateSiteUrl("sc-domain:piperesque.com")).toBe(
        "sc-domain:piperesque.com"
      );
      expect(validateSiteUrl("www.piperesque.com")).toBe(
        "https://www.piperesque.com/"
      );
      expect(() => validateSiteUrl("http://www.piperesque.com/")).toThrow();
      expect(() => validateSiteUrl("javascript:alert(1)")).toThrow();
    });
  });

  describe("Real-data clean baselines, serverless tmp fallback, CSV import & Lead Smart postbacks", () => {
    it("confirms workspace data/revenue-store.json, data/gsc-store.json, and GSC cache contain zero fake seeded metrics", () => {
      const rev = readClosedLoopRevenueStore(process.cwd());
      expect(rev.revenue).toBe(0);
      expect(rev.qualifiedLeads).toBe(0);
      expect(rev.soldCalls).toBe(0);
      expect(rev.soldForms).toBe(0);
      expect(rev.logs).toEqual([]);

      const gsc = readGscPerformanceStore(process.cwd());
      expect(gsc.totals.clicks).toBe(0);
      expect(gsc.totals.impressions).toBe(0);
      expect(gsc.pages).toEqual([]);
      expect(gsc.source).toBe("awaiting_real_sync");
    });

    it("falls back cleanly to confined /tmp storage with storageMode='ephemeral_tmp' when VERCEL=1", () => {
      const fakeVercelTmp = fs.mkdtempSync(
        path.join(os.tmpdir(), "piperesque-vercel-tmp-")
      );
      try {
        const target = path.join(tmpDir, "data", "revenue-store.json");
        const writeResult = writeJsonWithServerlessFallback(
          target,
          { revenue: 120, qualifiedLeads: 2 },
          {
            rootDir: tmpDir,
            env: makeTestEnv({ VERCEL: "1" }),
            tmpBaseDir: fakeVercelTmp,
          }
        );

        expect(writeResult.storageMode).toBe("ephemeral_tmp");
        expect(writeResult.usedTmpFallback).toBe(true);
        expect(writeResult.filePath.startsWith(fakeVercelTmp)).toBe(true);
        expect(fs.existsSync(target)).toBe(false);

        const readResult = readJsonWithServerlessFallback<{
          revenue: number;
          qualifiedLeads: number;
        }>(target, {
          rootDir: tmpDir,
          env: makeTestEnv({ VERCEL: "1" }),
          tmpBaseDir: fakeVercelTmp,
        });
        expect(readResult.fromTmp).toBe(true);
        expect(readResult.data?.revenue).toBe(120);
      } finally {
        fs.rmSync(fakeVercelTmp, { recursive: true, force: true });
      }
    });

    it("imports GSC Queries.csv and Pages.csv via dashboard action and /api/sync/gsc", async () => {
      const buckets = new Map<string, number[]>();
      const queriesCsv = [
        "Top queries,Clicks,Impressions,CTR,Position",
        '"sewer line repair houston",14,"1,250",1.12%,8.5',
        '"emergency plumber near me houston",8,640,1.25%,11.2',
      ].join("\n");

      const importRes = await handleDashboardClosedLoopAction(
        makeRequest("http://127.0.0.1:3000/api/growth/closed-loop", {
          body: {
            action: "import_gsc",
            csvText: queriesCsv,
            replace: true,
          },
        }),
        { rootDir: tmpDir, rateLimitMap: buckets, skipRevalidate: true }
      );
      expect(importRes.status).toBe(200);
      const importJson = await importRes.json();
      expect(importJson.success).toBe(true);
      expect(importJson.storageMode).toBe("local_fs");
      expect(importJson.importedQueriesCount).toBe(2);
      expect(importJson.opportunitiesUpdated).toBe(true);
      expect(importJson.gscStore.totals.clicks).toBe(22);
      expect(importJson.gscStore.totals.impressions).toBe(1890);

      // Also verify /api/sync/gsc accepts raw text/csv Pages.csv
      const pagesCsv = [
        "Top pages,Clicks,Impressions,CTR,Position",
        "https://www.piperesque.com/services/sewer-line-repair,14,1250,1.12%,8.5",
      ].join("\n");

      const csvReq = new NextRequest(
        "http://127.0.0.1:3000/api/sync/gsc?token=csv-secret",
        {
          method: "POST",
          headers: { "content-type": "text/csv" },
          body: pagesCsv,
        }
      );
      const syncRes = await handleGscSyncPost(csvReq, {
        rootDir: tmpDir,
        env: makeTestEnv({ GSC_SYNC_SECRET: "csv-secret" }),
        skipRevalidate: true,
      });
      expect(syncRes.status).toBe(200);
      const syncJson = await syncRes.json();
      expect(syncJson.success).toBe(true);
      expect(syncJson.mode).toBe("csv_import");
      expect(syncJson.syncedPages).toBe(1);
    });

    it("handles Lead Smart GET postbacks with call_id/zip/revenue and clears [TEST] simulated leads cleanly", async () => {
      const env = makeTestEnv({ LEADSMART_WEBHOOK_SECRET: "ls-live-777" });
      const buckets = new Map<string, number[]>();

      // 1. Live Lead Smart GET postback (omitting `type` when `call_id` is present defaults to `call`)
      const liveRes = await handleLeadSmartWebhook(
        makeRequest(
          "http://127.0.0.1:3000/api/webhooks/leadsmart?token=ls-live-777&call_id=LS-9981&status=sold&revenue=95&service=Emergency+Plumbing&zip=77494&city=Katy",
          { method: "GET" }
        ),
        { rootDir: tmpDir, env, skipRevalidate: true }
      );
      expect(liveRes.status).toBe(200);
      const liveJson = await liveRes.json();
      expect(liveJson.storageMode).toBe("local_fs");
      expect(liveJson.entry.callId).toBe("LS-9981");
      expect(liveJson.entry.zip).toBe("77494");
      expect(liveJson.entry.channel).toBe("call");
      expect(liveJson.entry.isTest).toBeUndefined();

      // 2. Simulate a [TEST] lead from dashboard
      const simRes = await handleDashboardClosedLoopAction(
        makeRequest("http://127.0.0.1:3000/api/growth/closed-loop", {
          body: { action: "simulate_lead" },
        }),
        { rootDir: tmpDir, rateLimitMap: buckets, skipRevalidate: true }
      );
      const simJson = await simRes.json();
      expect(simJson.entry.isTest).toBe(true);
      expect(simJson.entry.tag).toBe("[TEST]");
      expect(simJson.revenueStore.qualifiedLeads).toBe(2);

      // 3. Clear Test Leads removes ONLY simulated entries, preserving live Lead Smart revenue
      const clearRes = await handleDashboardClosedLoopAction(
        makeRequest("http://127.0.0.1:3000/api/growth/closed-loop", {
          body: { action: "clear_test_leads" },
        }),
        { rootDir: tmpDir, rateLimitMap: buckets, skipRevalidate: true }
      );
      expect(clearRes.status).toBe(200);
      const clearJson = await clearRes.json();
      expect(clearJson.removedCount).toBe(1);
      expect(clearJson.revenueStore.qualifiedLeads).toBe(1);
      expect(clearJson.revenueStore.revenue).toBe(95);
      expect(clearJson.revenueStore.logs).toHaveLength(1);
      expect(clearJson.revenueStore.logs[0].callId).toBe("LS-9981");
    });
  });

  describe("Affiliate compliance sanitizer (enforceAffiliateCompliance)", () => {
    it("strips or replaces all prohibited affiliate phrases and dollar pricing mentions", () => {
      const dirty =
        "#1 Plumber & Best in Town! Cheapest drain cleaning at lowest prices for only $99 ($50 off) with senior discounts, guaranteed results & free estimates!";
      const cleaned = enforceAffiliateCompliance(dirty);

      expect(cleaned).not.toMatch(/free estimat/i);
      expect(cleaned).not.toMatch(/best in town/i);
      expect(cleaned).not.toMatch(/cheapest/i);
      expect(cleaned).not.toMatch(/lowest price/i);
      expect(cleaned).not.toMatch(/senior discount/i);
      expect(cleaned).not.toMatch(/guaranteed/i);
      expect(cleaned).not.toMatch(/#1\s+plumber/i);
      expect(cleaned).not.toContain("$");
    });

    it("ensures buildHighCtrPlumbingMetadata always produces compliant <60-char titles and 145-155-char descriptions", () => {
      const meta = buildHighCtrPlumbingMetadata({
        page: "/services/drain-cleaning",
        topQuery: "cheapest $99 drain cleaning houston free estimate",
        clicks: 5,
        impressions: 500,
        ctr: 1.0,
        position: 9.2,
      });

      expect(meta.title.length).toBeLessThanOrEqual(60);
      expect(meta.description.length).toBeGreaterThanOrEqual(145);
      expect(meta.description.length).toBeLessThanOrEqual(155);
      expect(meta.description).toContain("(877) 587-3986");
      expect(`${meta.title} ${meta.description}`).not.toMatch(
        /free estimat|best in town|cheapest|lowest price|senior discount|guaranteed|#1\s+plumb|\$/i
      );
    });

    it("sanitizes persisted data/seo-overrides.json files in place via sanitizeSeoOverridesFile", () => {
      const dataDir = path.join(tmpDir, "data");
      fs.mkdirSync(dataDir, { recursive: true });
      const filePath = path.join(dataDir, "seo-overrides.json");
      fs.writeFileSync(
        filePath,
        JSON.stringify(
          {
            lastOptimizedAt: "2026-11-29T00:00:00.000Z",
            pages: {
              "/services/drain-cleaning": {
                page: "/services/drain-cleaning",
                title: "Best in Town #1 Plumber Drain Cleaning | Only $99",
                description:
                  "Cheapest drain cleaning with lowest prices, senior discounts, guaranteed work & free estimates for $50 off!",
                topQuery: "drain cleaning houston",
                previousCtr: 1.2,
                impressions: 500,
                position: 8.5,
                optimizedAt: "2026-11-29T00:00:00.000Z",
              },
            },
            topServices: [],
            topCities: [],
            trendingHighlight: null,
          },
          null,
          2
        )
      );

      const result = sanitizeSeoOverridesFile(tmpDir);
      expect(result.totalPagesChecked).toBe(1);
      expect(result.sanitizedCount).toBe(1);

      const persisted = JSON.parse(fs.readFileSync(filePath, "utf-8"));
      const entry = persisted.pages["/services/drain-cleaning"];
      expect(`${entry.title} ${entry.description}`).not.toMatch(
        /free estimat|best in town|cheapest|lowest price|senior discount|guaranteed|#1\s+plumb|\$/i
      );
    });

    it("verifies workspace data/seo-overrides.json has zero restricted superlative or pricing terms", () => {
      const store = readSeoOverridesStore(process.cwd());
      const entries = Object.values(store.pages);
      expect(entries.length).toBeGreaterThan(0);
      for (const entry of entries) {
        expect(entry.title).toBe(enforceAffiliateCompliance(entry.title));
        expect(entry.description).toBe(
          enforceAffiliateCompliance(entry.description)
        );
        expect(entry.title.length).toBeLessThanOrEqual(60);
        expect(entry.description.length).toBeGreaterThanOrEqual(145);
        expect(entry.description.length).toBeLessThanOrEqual(155);
        expect(`${entry.title} ${entry.description}`).not.toMatch(
          /free estimat|best in town|cheapest|lowest price|senior discount|guaranteed|#1\s+plumb|\$/i
        );
      }
    });

    it("covers all top 10 GSC pages with compliant metadata, Call (877) 587-3986 CTA, GSC FAQPage JSON-LD, and 301 redirects", () => {
      const topTenPages = [
        "/services/sewer-line-repair",
        "/location/houston/emergency-plumbing",
        "/blog/sewer-line-repair-houston-tx",
        "/location/houston/leak-detection",
        "/services/emergency-plumbing",
        "/location/houston/water-heater-repair",
        "/service-areas/cypress",
        "/location/houston/drain-cleaning",
        "/blog/emergency-plumber-near-me-houston",
        "/location/houston/sewer-line-repair",
      ];

      const store = readSeoOverridesStore(process.cwd());
      for (const pagePath of topTenPages) {
        const override = store.pages[pagePath];
        expect(override, `missing seo override for ${pagePath}`).toBeDefined();
        expect(override.title.length).toBeLessThan(60);
        expect(override.description.length).toBeGreaterThanOrEqual(145);
        expect(override.description.length).toBeLessThanOrEqual(155);
        expect(override.description).toContain("Call (877) 587-3986");

        expect(GSC_TOP_PAGE_FAQS[pagePath]?.length).toBeGreaterThanOrEqual(2);
        const schema = faqPageSchema(mergeCompliantFaqs([], pagePath));
        expect(schema["@type"]).toBe("FAQPage");
        expect(schema.mainEntity.length).toBeGreaterThanOrEqual(2);
        const serialized = JSON.stringify(schema);
        expect(serialized).not.toMatch(
          /free estimat|best in town|cheapest|lowest price|senior discount|guaranteed|#1\s+plumb|\$/i
        );
      }

      const nextConfigSrc = fs.readFileSync(
        path.join(process.cwd(), "next.config.ts"),
        "utf-8"
      );
      expect(nextConfigSrc).toContain(
        '{ source: "/blog/best-plumber-houston-tx", destination: "/services/emergency-plumbing", statusCode: 301 }'
      );
      expect(nextConfigSrc).toContain(
        '{ source: "/blog/24-hour-plumber-houston-tx", destination: "/blog/emergency-plumber-near-me-houston", statusCode: 301 }'
      );
      expect(nextConfigSrc).toContain(
        '{ source: "/blog/24-hour-emergency-plumber-houston", destination: "/blog/emergency-plumber-near-me-houston", statusCode: 301 }'
      );
      expect(nextConfigSrc).toContain(
        '{ source: "/areas/cypress", destination: "/service-areas/cypress", statusCode: 301 }'
      );
      expect(nextConfigSrc).toContain(
        '{ source: "/location/houston/emergency-plumbing", destination: "/services/emergency-plumbing", statusCode: 301 }'
      );
      expect(nextConfigSrc).toContain(
        '{ source: "/services/slab-leak-detection", destination: "/services/slab-leak-repair", statusCode: 301 }'
      );
    });

    it("generates all 10 Step 4 programmatic location/service pages with compliant metadata and FAQPage JSON-LD", async () => {
      const { generateStaticParams, generateMetadata } = await import(
        "@/app/location/[location]/[service]/page"
      );

      const requiredPages = [
        { location: "cypress", service: "sewer-line-repair" },
        { location: "houston", service: "expansion-tank-repair" },
        { location: "hedwig-village", service: "sewer-line-repair" },
        { location: "memorial-city", service: "leak-detection" },
        { location: "huntwick-forest", service: "drain-cleaning" },
        { location: "houston", service: "polybutylene-pipe-replacement" },
        { location: "houston", service: "hydro-jetting" },
        { location: "spring", service: "emergency-plumbing" },
        { location: "katy", service: "sewer-line-repair" },
        { location: "sugar-land", service: "emergency-plumbing" },
      ];

      const staticParams = generateStaticParams();
      const paramSet = new Set(
        staticParams.map((p) => `/location/${p.location}/${p.service}`)
      );

      for (const route of requiredPages) {
        const pagePath = `/location/${route.location}/${route.service}`;
        expect(paramSet.has(pagePath), `missing static param ${pagePath}`).toBe(
          true
        );

        const meta = await generateMetadata({
          params: Promise.resolve(route),
        });
        const title = String(meta.title ?? "");
        const description = String(meta.description ?? "");

        expect(title.length, `title length for ${pagePath}`).toBeLessThan(60);
        expect(
          description.length,
          `description min length for ${pagePath}`
        ).toBeGreaterThanOrEqual(145);
        expect(
          description.length,
          `description max length for ${pagePath}`
        ).toBeLessThanOrEqual(155);
        expect(description).toContain("Call (877) 587-3986");
        expect(`${title} ${description}`).not.toMatch(
          /free estimat|best in town|cheapest|lowest price|senior discount|guaranteed|#1\s+plumb|\$/i
        );

        const schema = faqPageSchema(mergeCompliantFaqs([], pagePath));
        expect(schema["@type"]).toBe("FAQPage");
        expect(schema.mainEntity.length).toBeGreaterThanOrEqual(2);
      }
    });
  });

  describe("Production Growth Engine upgrades (Idempotency, HMAC, Persistent DB, Gemini Fallback, Live Dual-Store Sync)", () => {
    it("deduplicates Lead Smart webhook retries by call_id and supports HMAC-SHA256 x-leadsmart-signature auth", async () => {
      const crypto = await import("node:crypto");
      const secret = "hmac-leadsmart-secret-888";
      const env = makeTestEnv({ LEADSMART_WEBHOOK_SECRET: secret });

      // 1. First POST authenticated strictly via x-leadsmart-signature (no ?token=)
      const rawBody = JSON.stringify({
        type: "call",
        call_id: "LS-IDEM-4001",
        payout: 90,
        status: "sold",
        city: "Houston",
        service: "Emergency Plumbing",
      });
      const validSig = crypto
        .createHmac("sha256", secret)
        .update(rawBody, "utf8")
        .digest("hex");

      const firstReq = new NextRequest("http://127.0.0.1:3000/api/webhooks/leadsmart", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-leadsmart-signature": `sha256=${validSig}`,
        },
        body: rawBody,
      });
      const firstRes = await handleLeadSmartWebhook(firstReq, {
        rootDir: tmpDir,
        env,
        skipRevalidate: true,
      });
      expect(firstRes.status).toBe(200);
      const firstJson = await firstRes.json();
      expect(firstJson.deduplicated).toBe(false);
      expect(firstJson.summary.qualifiedLeads).toBe(1);
      expect(firstJson.summary.revenue).toBe(90);

      // 2. Retry with the SAME call_id must NOT double-count revenue or leads
      const retryReq = new NextRequest("http://127.0.0.1:3000/api/webhooks/leadsmart", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-leadsmart-signature": `sha256=${validSig}`,
        },
        body: rawBody,
      });
      const retryRes = await handleLeadSmartWebhook(retryReq, {
        rootDir: tmpDir,
        env,
        skipRevalidate: true,
      });
      expect(retryRes.status).toBe(200);
      const retryJson = await retryRes.json();
      expect(retryJson.deduplicated).toBe(true);
      expect(retryJson.summary.qualifiedLeads).toBe(1);
      expect(retryJson.summary.revenue).toBe(90);

      // 3. Invalid HMAC signature must fail closed with 401
      const badReq = new NextRequest("http://127.0.0.1:3000/api/webhooks/leadsmart", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-leadsmart-signature": "sha256=deadbeef",
        },
        body: rawBody,
      });
      const badRes = await handleLeadSmartWebhook(badReq, {
        rootDir: tmpDir,
        env,
        skipRevalidate: true,
      });
      expect(badRes.status).toBe(401);
    });

    it("detects Supabase service-role credentials as persistent_db even when VERCEL=1", async () => {
      const { getStorageMode, isPersistentDbConfigured } = await import(
        "@/lib/growth/serverless-storage"
      );
      const { getPersistentBackendName } = await import(
        "@/lib/growth/persistent-store"
      );

      const supabaseVercelEnv = makeTestEnv({
        VERCEL: "1",
        SUPABASE_URL: "https://example-project.supabase.co",
        SUPABASE_SERVICE_ROLE_KEY: "service-role-test-key",
      });

      expect(isPersistentDbConfigured(supabaseVercelEnv)).toBe(true);
      expect(getPersistentBackendName(supabaseVercelEnv)).toBe("supabase");
      expect(getStorageMode({ rootDir: tmpDir, env: supabaseVercelEnv })).toBe(
        "persistent_db"
      );
    });

    it("preserves canonicalUrl, uses deterministic fallback when GEMINI_API_KEY is absent, and returns clear diagnosticNote on empty GSC", async () => {
      const { generateCompliantSeoMetadataWithGemini } = await import(
        "@/lib/growth/gemini-optimizer"
      );
      const { runSiteAutoOptimizerAsync } = await import(
        "@/lib/growth/auto-optimizer"
      );

      // 1. Empty GSC store produces clear diagnostic note and 0 fake overrides
      const emptyResult = await runSiteAutoOptimizerAsync({
        rootDir: tmpDir,
        env: makeTestEnv(),
      });
      expect(emptyResult.optimizedPageCount).toBe(0);
      expect(emptyResult.aiMode).toBe("deterministic_fallback");
      expect(emptyResult.diagnosticNote).toContain("No live GSC metrics synced yet");

      // 2. Gemini fallback when API key missing returns compliant metadata
      const fallbackMeta = await generateCompliantSeoMetadataWithGemini(
        {
          page: "/services/sewer-line-repair",
          topQuery: "sewer line repair houston",
          clicks: 3,
          impressions: 420,
          ctr: 0.71,
          position: 9.4,
        },
        { env: makeTestEnv() }
      );
      expect(fallbackMeta.aiMode).toBe("deterministic_fallback");
      expect(fallbackMeta.title.length).toBeLessThanOrEqual(60);
      expect(fallbackMeta.description.length).toBeGreaterThanOrEqual(145);
      expect(fallbackMeta.description.length).toBeLessThanOrEqual(155);

      // 3. Seed an existing override with a canonicalUrl, sync low-CTR GSC metric, verify canonicalUrl preserved
      const dataDir = path.join(tmpDir, "data");
      fs.mkdirSync(dataDir, { recursive: true });
      fs.writeFileSync(
        path.join(dataDir, "seo-overrides.json"),
        JSON.stringify(
          {
            lastOptimizedAt: null,
            pages: {
              "/services/sewer-line-repair": {
                page: "/services/sewer-line-repair",
                title: "Old Title",
                description: "Old Description",
                canonicalUrl: "https://www.piperesque.com/services/sewer-line-repair",
                topQuery: "sewer line repair houston",
                previousCtr: 1.0,
                impressions: 200,
                position: 10.0,
                optimizedAt: "2026-12-01T00:00:00.000Z",
              },
            },
            topServices: [],
            topCities: [],
            trendingHighlight: null,
          },
          null,
          2
        )
      );

      await handleGscSyncPost(
        makeRequest("http://127.0.0.1:3000/api/sync/gsc?token=sync-sec", {
          body: {
            pages: [
              {
                page: "/services/sewer-line-repair",
                topQuery: "sewer line repair houston",
                clicks: 4,
                impressions: 500,
                ctr: 0.8,
                position: 9.1,
              },
            ],
          },
        }),
        {
          rootDir: tmpDir,
          env: makeTestEnv({ GSC_SYNC_SECRET: "sync-sec" }),
          skipRevalidate: true,
        }
      );

      const optResult = await runSiteAutoOptimizerAsync({
        rootDir: tmpDir,
        env: makeTestEnv(),
      });
      expect(optResult.optimizedPageCount).toBe(1);
      expect(
        optResult.overrides.pages["/services/sewer-line-repair"]?.canonicalUrl
      ).toBe("https://www.piperesque.com/services/sewer-line-repair");
    });

    it("live GSC API sync updates both data/gsc-store.json and content/growth/gsc-opportunities.json", async () => {
      const env = makeTestEnv({ GSC_SYNC_SECRET: "live-sync-token" });
      const res = await handleGscSyncPost(
        makeRequest("http://127.0.0.1:3000/api/sync/gsc?token=live-sync-token", {
          body: {},
        }),
        {
          rootDir: tmpDir,
          env,
          skipRevalidate: true,
          createGscService: () => ({
            isConfigured: () => true,
            fetchSearchAnalytics: async () => ({
              startDate: "2026-11-01",
              endDate: "2026-11-28",
              rows: [
                {
                  query: "sewer line repair houston",
                  page: "https://www.piperesque.com/services/sewer-line-repair",
                  clicks: 5,
                  impressions: 620,
                  ctr: 5 / 620,
                  position: 8.6,
                },
              ],
            }),
          }),
        }
      );

      expect(res.status).toBe(200);
      const json = await res.json();
      expect(json.success).toBe(true);
      expect(json.mode).toBe("google_search_console_api");
      expect(json.syncedPages).toBe(1);
      expect(json.opportunitiesUpdated).toBe(true);

      const oppPath = path.join(tmpDir, "content", "growth", "gsc-opportunities.json");
      expect(fs.existsSync(oppPath)).toBe(true);
      const oppData = JSON.parse(fs.readFileSync(oppPath, "utf-8"));
      expect(oppData.status).toBe("LIVE");
      expect(oppData.queries[0]?.query).toBe("sewer line repair houston");
    });
  });
});
