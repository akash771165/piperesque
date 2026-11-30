import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
  importRawGscJson,
  readGscPerformanceStore,
  type GscPerformanceStore,
} from "@/lib/growth/closed-loop-store";
import { buildLast30DaysGscTrend } from "@/lib/growth/gsc-trend";

const tmpDirs: string[] = [];

function createTempRoot(): string {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "gsc-trend-test-"));
  tmpDirs.push(dir);
  return dir;
}

afterEach(() => {
  while (tmpDirs.length > 0) {
    const dir = tmpDirs.pop();
    if (dir && fs.existsSync(dir)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  }
});

describe("buildLast30DaysGscTrend", () => {
  it("computes exact 30-day organic traffic, day-over-day CTR deltas, 7d rolling CTR, and 15-day CTR change from dailyHistory", () => {
    const store: GscPerformanceStore = {
      lastSyncedAt: "2026-11-29T12:00:00.000Z",
      source: "post_sync",
      totals: { clicks: 200, impressions: 10000, avgCtr: 2.0 },
      pages: [
        {
          page: "/services/sewer-line-repair",
          topQuery: "sewer line repair houston",
          clicks: 200,
          impressions: 10000,
          ctr: 2.0,
          position: 7.4,
        },
      ],
      dailyHistory: [
        // Prior 15-day half: 4 clicks / 300 impr = 1.33%, 5 / 300 = 1.67% -> weighted 9/600 = 1.50%
        { date: "2026-11-05", clicks: 4, impressions: 300, ctr: 1.33, position: 9.2 },
        { date: "2026-11-10", clicks: 5, impressions: 300, ctr: 1.67, position: 8.8 },
        // Recent 15-day half: 10 / 400 = 2.50%, 15 / 500 = 3.00% -> weighted 25/900 = 2.78%
        { date: "2026-11-28", clicks: 10, impressions: 400, ctr: 2.5, position: 7.5 },
        { date: "2026-11-29", clicks: 15, impressions: 500, ctr: 3.0, position: 6.9 },
      ],
    };

    const summary = buildLast30DaysGscTrend(store, {
      referenceDate: "2026-11-29",
    });

    expect(summary.dataMode).toBe("daily_history");
    expect(summary.points).toHaveLength(30);
    expect(summary.startDate).toBe("2026-10-31");
    expect(summary.endDate).toBe("2026-11-29");
    expect(summary.syncedDaysCount).toBe(4);
    expect(summary.total30DayClicks).toBe(34);
    expect(summary.total30DayImpressions).toBe(1500);
    expect(summary.avgCtr).toBe(2.27); // 34 / 1500 * 100 = 2.2666 -> 2.27%
    expect(summary.peakClicksDay?.date).toBe("2026-11-29");
    expect(summary.peakClicksDay?.clicks).toBe(15);

    // Recent weighted CTR (2.78%) - Prior weighted CTR (1.50%) = +1.28 pp
    expect(summary.ctrChange15dPp).toBe(1.28);
    expect(summary.formattedCtrChange15d).toBe("+1.28 pp");
    expect(summary.ctrTrendDirection).toBe("up");

    const nov29 = summary.points[summary.points.length - 1];
    expect(nov29.date).toBe("2026-11-29");
    expect(nov29.clicks).toBe(15);
    expect(nov29.impressions).toBe(500);
    expect(nov29.ctr).toBe(3.0);
    expect(nov29.ctrDelta).toBe(0.5); // 3.00 - 2.50
    expect(nov29.rolling7dCtr).toBe(2.78); // (10 + 15) / (400 + 500)
    expect(nov29.isEstimatedBaseline).toBe(false);
  });

  it("derives an honest 30-day average baseline when gsc-store.json has totals but no dailyHistory yet", () => {
    const store: GscPerformanceStore = {
      lastSyncedAt: "2026-11-28T06:51:04.561Z",
      source: "local_cache",
      totals: { clicks: 176, impressions: 9150, avgCtr: 1.92 },
      pages: [
        {
          page: "/services/drain-cleaning",
          topQuery: "drain cleaning houston",
          clicks: 176,
          impressions: 9150,
          ctr: 1.92,
          position: 10.2,
        },
      ],
    };

    const summary = buildLast30DaysGscTrend(store, {
      referenceDate: "2026-11-29",
    });

    expect(summary.dataMode).toBe("aggregate_baseline");
    expect(summary.points).toHaveLength(30);
    expect(summary.total30DayClicks).toBe(176);
    expect(summary.total30DayImpressions).toBe(9150);
    expect(summary.avgCtr).toBe(1.92);
    expect(summary.avgDailyClicks).toBe(5.9);
    expect(summary.avgDailyImpressions).toBe(305);
    expect(summary.points.every((p) => p.isEstimatedBaseline)).toBe(true);
    expect(summary.points.every((p) => p.ctr === 1.92)).toBe(true);
  });

  it("returns empty mode gracefully when gsc-store.json has zero data", () => {
    const store: GscPerformanceStore = {
      lastSyncedAt: null,
      source: "none",
      totals: { clicks: 0, impressions: 0, avgCtr: 0 },
      pages: [],
    };

    const summary = buildLast30DaysGscTrend(store, {
      referenceDate: "2026-11-29",
    });

    expect(summary.dataMode).toBe("empty");
    expect(summary.points).toHaveLength(30);
    expect(summary.total30DayClicks).toBe(0);
    expect(summary.total30DayImpressions).toBe(0);
  });

  it("imports raw Google Search Console date-dimension rows into gsc-store.json dailyHistory", () => {
    const rootDir = createTempRoot();
    const result = importRawGscJson(
      {
        rows: [
          {
            keys: ["2026-11-27"],
            clicks: 9,
            impressions: 420,
            ctr: 0.0214,
            position: 8.6,
          },
          {
            keys: ["2026-11-28"],
            clicks: 14,
            impressions: 510,
            ctr: 0.0275,
            position: 7.2,
          },
        ],
      },
      rootDir
    );

    expect(result.importedRowCount).toBe(2);
    const persisted = readGscPerformanceStore(rootDir);
    expect(persisted.dailyHistory).toHaveLength(2);
    expect(persisted.dailyHistory?.[0]).toMatchObject({
      date: "2026-11-27",
      clicks: 9,
      impressions: 420,
      ctr: 2.14,
    });
    expect(persisted.dailyHistory?.[1]).toMatchObject({
      date: "2026-11-28",
      clicks: 14,
      impressions: 510,
      ctr: 2.75,
    });

    const trend = buildLast30DaysGscTrend(persisted, {
      referenceDate: "2026-11-29",
    });
    expect(trend.dataMode).toBe("daily_history");
    expect(trend.syncedDaysCount).toBe(2);
    expect(trend.total30DayClicks).toBe(23);
  });
});
