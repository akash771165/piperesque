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
import { validateSiteUrl } from "@/lib/services/gsc";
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
    it("accepts trailing slashes, no trailing slash, quoted env values, and bare domains while rejecting insecure schemes", () => {
      expect(validateSiteUrl("https://www.piperesque.com")).toBe(
        "https://www.piperesque.com/"
      );
      expect(validateSiteUrl("https://www.piperesque.com/")).toBe(
        "https://www.piperesque.com/"
      );
      expect(validateSiteUrl('"https://www.piperesque.com/"')).toBe(
        "https://www.piperesque.com/"
      );
      expect(validateSiteUrl("www.piperesque.com")).toBe(
        "https://www.piperesque.com/"
      );
      expect(() => validateSiteUrl("http://www.piperesque.com/")).toThrow();
      expect(() => validateSiteUrl("javascript:alert(1)")).toThrow();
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
        '{ source: "/blog/best-plumber-houston-tx", destination: "/location/houston/emergency-plumbing", statusCode: 301 }'
      );
      expect(nextConfigSrc).toContain(
        '{ source: "/blog/24-hour-plumber-houston-tx", destination: "/location/houston/emergency-plumbing", statusCode: 301 }'
      );
      expect(nextConfigSrc).toContain(
        '{ source: "/blog/24-hour-emergency-plumber-houston", destination: "/location/houston/emergency-plumbing", statusCode: 301 }'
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
});
