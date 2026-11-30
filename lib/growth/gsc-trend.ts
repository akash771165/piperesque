import type {
  GscDailyMetric,
  GscPerformanceStore,
} from "@/lib/growth/closed-loop-store";
import { formatShortDateLabel } from "@/lib/growth/revenue-trend";

export const CTR_OPTIMIZER_THRESHOLD_PCT = 2.5;

export interface DailyOrganicTrafficPoint {
  date: string;
  shortLabel: string;
  clicks: number;
  impressions: number;
  ctr: number | null;
  ctrDelta: number | null;
  rolling7dCtr: number | null;
  position: number | null;
  isEstimatedBaseline: boolean;
}

export interface OrganicTrafficPeakDay {
  date: string;
  shortLabel: string;
  clicks: number;
  impressions: number;
  ctr: number;
}

export interface OrganicTrafficTrend30DaySummary {
  points: DailyOrganicTrafficPoint[];
  total30DayClicks: number;
  total30DayImpressions: number;
  avgCtr: number;
  avgDailyClicks: number;
  avgDailyImpressions: number;
  peakClicksDay: OrganicTrafficPeakDay | null;
  peakCtrDay: OrganicTrafficPeakDay | null;
  ctrChange15dPp: number | null;
  formattedCtrChange15d: string;
  ctrTrendDirection: "up" | "down" | "flat";
  clicksChange15dPct: number | null;
  formattedClicksChange15d: string;
  clicksTrendDirection: "up" | "down" | "flat";
  dataMode: "daily_history" | "aggregate_baseline" | "empty";
  syncedDaysCount: number;
  trackedPagesCount: number;
  source: GscPerformanceStore["source"];
  lastSyncedAt: string | null;
  startDate: string;
  endDate: string;
  dateRangeLabel: string;
  ctrTargetThreshold: number;
}

function toIsoDateString(date: Date): string {
  return date.toISOString().slice(0, 10);
}

function parseIsoDate(value?: string | null): string | null {
  if (!value || typeof value !== "string") return null;
  const trimmed = value.trim();
  const match = trimmed.match(/^(\d{4}-\d{2}-\d{2})/);
  if (!match) return null;
  const parsed = new Date(`${match[1]}T00:00:00.000Z`);
  if (Number.isNaN(parsed.getTime())) return null;
  return match[1];
}

function toSafeNonNegative(value: unknown): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

function computeWeightedCtr(clicks: number, impressions: number): number | null {
  if (impressions <= 0) return null;
  return Number(((clicks / impressions) * 100).toFixed(2));
}

function normalizeCtrPct(
  rawCtr: unknown,
  clicks: number,
  impressions: number
): number | null {
  if (impressions > 0) {
    return computeWeightedCtr(clicks, impressions);
  }
  const num = typeof rawCtr === "number" ? rawCtr : Number(rawCtr);
  if (!Number.isFinite(num) || num < 0) return null;
  if (num > 0 && num <= 1) {
    return Number((num * 100).toFixed(2));
  }
  return Number(Math.min(100, num).toFixed(2));
}

export function formatNumberCompact(value: number): string {
  return new Intl.NumberFormat("en-US", {
    maximumFractionDigits: value < 10 && !Number.isInteger(value) ? 1 : 0,
  }).format(Number.isFinite(value) ? value : 0);
}

export function formatCtrPercent(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "—";
  return `${value.toFixed(2)}%`;
}

export function formatCtrDeltaPp(value: number | null): string {
  if (value === null || !Number.isFinite(value)) return "0.00 pp";
  if (value > 0) return `+${value.toFixed(2)} pp`;
  if (value < 0) return `${value.toFixed(2)} pp`;
  return "0.00 pp";
}

/**
 * Builds a continuous 30-day daily organic traffic & CTR time series directly
 * from `data/gsc-store.json`.
 *
 * Data modes (zero fabricated volatility):
 * - `daily_history`: Uses exact persisted daily Search Console rows in
 *   `gscStore.dailyHistory`, computing real day-over-day CTR deltas, 7-day
 *   rolling weighted CTR, and 15-day vs prior-15-day performance changes.
 * - `aggregate_baseline`: When `dailyHistory` has not been synced yet but
 *   `gscStore.totals` contains real 30-day totals, renders the exact daily
 *   average baseline (`totals / 30`, exact `avgCtr`) with an explicit disclosure
 *   until daily rows are pushed.
 * - `empty`: When `gsc-store.json` has zero impressions and zero daily records.
 */
export function buildLast30DaysGscTrend(
  gscStore: GscPerformanceStore,
  options: {
    referenceDate?: string | Date;
    days?: number;
  } = {}
): OrganicTrafficTrend30DaySummary {
  const dayCount = Math.min(Math.max(1, Math.floor(options.days ?? 30)), 90);
  const rawHistory: GscDailyMetric[] = Array.isArray(gscStore.dailyHistory)
    ? gscStore.dailyHistory
    : [];

  // Normalize valid daily history rows keyed by ISO date
  const validDailyMap = new Map<
    string,
    { clicks: number; impressions: number; ctr: number | null; position: number | null }
  >();
  let latestDailyIso: string | null = null;

  for (const row of rawHistory) {
    const iso = parseIsoDate(row?.date);
    if (!iso) continue;
    const clicks = Math.round(toSafeNonNegative(row.clicks));
    const impressions = Math.round(toSafeNonNegative(row.impressions));
    const ctr = normalizeCtrPct(row.ctr, clicks, impressions);
    const pos =
      typeof row.position === "number" &&
      Number.isFinite(row.position) &&
      row.position > 0
        ? Number(row.position.toFixed(1))
        : null;

    validDailyMap.set(iso, { clicks, impressions, ctr, position: pos });
    if (!latestDailyIso || iso > latestDailyIso) {
      latestDailyIso = iso;
    }
  }

  // Determine the 30-day window end date
  let endDateUtc: Date;
  if (options.referenceDate instanceof Date) {
    endDateUtc = new Date(
      `${toIsoDateString(options.referenceDate)}T00:00:00.000Z`
    );
  } else if (typeof options.referenceDate === "string") {
    const iso = parseIsoDate(options.referenceDate);
    endDateUtc = iso
      ? new Date(`${iso}T00:00:00.000Z`)
      : new Date(`${toIsoDateString(new Date())}T00:00:00.000Z`);
  } else {
    const todayIso = toIsoDateString(new Date());
    const anchorIso =
      latestDailyIso && latestDailyIso > todayIso ? latestDailyIso : todayIso;
    endDateUtc = new Date(`${anchorIso}T00:00:00.000Z`);
  }

  const dayMs = 24 * 60 * 60 * 1000;
  const orderedDates: string[] = [];
  for (let offset = dayCount - 1; offset >= 0; offset -= 1) {
    orderedDates.push(
      toIsoDateString(new Date(endDateUtc.getTime() - offset * dayMs))
    );
  }

  const startDate = orderedDates[0];
  const endDate = orderedDates[orderedDates.length - 1];
  const dateRangeLabel = `${formatShortDateLabel(startDate)} – ${formatShortDateLabel(endDate)}`;

  // Count how many valid daily history rows fall inside the 30-day window
  let syncedDaysInWindow = 0;
  for (const iso of orderedDates) {
    if (validDailyMap.has(iso)) {
      syncedDaysInWindow += 1;
    }
  }

  // Case 1: Exact Daily History from gsc-store.json
  if (syncedDaysInWindow > 0) {
    let totalClicks = 0;
    let totalImpressions = 0;
    let prevActiveCtr: number | null = null;
    let peakClicksDay: OrganicTrafficPeakDay | null = null;
    let peakCtrDay: OrganicTrafficPeakDay | null = null;

    const points: DailyOrganicTrafficPoint[] = orderedDates.map((iso, index) => {
      const entry = validDailyMap.get(iso);
      const clicks = entry ? entry.clicks : 0;
      const impressions = entry ? entry.impressions : 0;
      const ctr = entry ? entry.ctr : null;
      const position = entry ? entry.position : null;
      const shortLabel = formatShortDateLabel(iso);

      totalClicks += clicks;
      totalImpressions += impressions;

      let ctrDelta: number | null = null;
      if (ctr !== null) {
        ctrDelta =
          prevActiveCtr !== null
            ? Number((ctr - prevActiveCtr).toFixed(2))
            : 0;
        prevActiveCtr = ctr;
      }

      if (entry && (!peakClicksDay || clicks > peakClicksDay.clicks)) {
        peakClicksDay = {
          date: iso,
          shortLabel,
          clicks,
          impressions,
          ctr: ctr ?? 0,
        };
      }
      if (
        entry &&
        ctr !== null &&
        impressions > 0 &&
        (!peakCtrDay || ctr > peakCtrDay.ctr)
      ) {
        peakCtrDay = {
          date: iso,
          shortLabel,
          clicks,
          impressions,
          ctr,
        };
      }

      // Compute 7-day rolling weighted CTR using dates [index - 6 .. index]
      let rollClicks = 0;
      let rollImpr = 0;
      const windowStart = Math.max(0, index - 6);
      for (let j = windowStart; j <= index; j += 1) {
        const wEntry = validDailyMap.get(orderedDates[j]);
        if (wEntry) {
          rollClicks += wEntry.clicks;
          rollImpr += wEntry.impressions;
        }
      }
      const rolling7dCtr = computeWeightedCtr(rollClicks, rollImpr);

      return {
        date: iso,
        shortLabel,
        clicks,
        impressions,
        ctr,
        ctrDelta,
        rolling7dCtr,
        position,
        isEstimatedBaseline: false,
      };
    });

    const avgCtr = computeWeightedCtr(totalClicks, totalImpressions) ?? 0;
    const avgDailyClicks = Number(
      (totalClicks / Math.max(1, syncedDaysInWindow)).toFixed(1)
    );
    const avgDailyImpressions = Math.round(
      totalImpressions / Math.max(1, syncedDaysInWindow)
    );

    // 15-day recent vs prior 15-day weighted CTR change (in percentage points) and clicks %
    const midpoint = Math.floor(points.length / 2);
    const priorSlice = points.slice(0, midpoint);
    const recentSlice = points.slice(midpoint);

    const priorClicks = priorSlice.reduce((sum, p) => sum + p.clicks, 0);
    const priorImpr = priorSlice.reduce((sum, p) => sum + p.impressions, 0);
    const recentClicks = recentSlice.reduce((sum, p) => sum + p.clicks, 0);
    const recentImpr = recentSlice.reduce((sum, p) => sum + p.impressions, 0);

    const priorCtr = computeWeightedCtr(priorClicks, priorImpr);
    const recentCtr = computeWeightedCtr(recentClicks, recentImpr);

    let ctrChange15dPp: number | null = null;
    let ctrTrendDirection: "up" | "down" | "flat" = "flat";
    if (priorCtr !== null && recentCtr !== null) {
      ctrChange15dPp = Number((recentCtr - priorCtr).toFixed(2));
      ctrTrendDirection =
        ctrChange15dPp > 0 ? "up" : ctrChange15dPp < 0 ? "down" : "flat";
    }

    let clicksChange15dPct: number | null = null;
    let clicksTrendDirection: "up" | "down" | "flat" = "flat";
    let formattedClicksChange15d = "0.0%";
    if (priorClicks > 0) {
      const pct = ((recentClicks - priorClicks) / priorClicks) * 100;
      clicksChange15dPct = Number(pct.toFixed(1));
      if (clicksChange15dPct > 0) {
        clicksTrendDirection = "up";
        formattedClicksChange15d = `+${clicksChange15dPct.toFixed(1)}%`;
      } else if (clicksChange15dPct < 0) {
        clicksTrendDirection = "down";
        formattedClicksChange15d = `${clicksChange15dPct.toFixed(1)}%`;
      }
    } else if (recentClicks > 0) {
      clicksChange15dPct = 100;
      clicksTrendDirection = "up";
      formattedClicksChange15d = "+100.0%";
    }

    return {
      points,
      total30DayClicks: totalClicks,
      total30DayImpressions: totalImpressions,
      avgCtr,
      avgDailyClicks,
      avgDailyImpressions,
      peakClicksDay,
      peakCtrDay,
      ctrChange15dPp,
      formattedCtrChange15d: formatCtrDeltaPp(ctrChange15dPp),
      ctrTrendDirection,
      clicksChange15dPct,
      formattedClicksChange15d,
      clicksTrendDirection,
      dataMode: "daily_history",
      syncedDaysCount: syncedDaysInWindow,
      trackedPagesCount: gscStore.pages.length,
      source: gscStore.source,
      lastSyncedAt: gscStore.lastSyncedAt,
      startDate,
      endDate,
      dateRangeLabel,
      ctrTargetThreshold: CTR_OPTIMIZER_THRESHOLD_PCT,
    };
  }

  // Case 2: Aggregate Baseline from gsc-store.json totals (no daily breakdown synced yet)
  const totalClicks = Math.round(toSafeNonNegative(gscStore.totals?.clicks));
  const totalImpressions = Math.round(
    toSafeNonNegative(gscStore.totals?.impressions)
  );
  const avgCtr =
    totalImpressions > 0
      ? Number(((totalClicks / totalImpressions) * 100).toFixed(2))
      : Number(toSafeNonNegative(gscStore.totals?.avgCtr).toFixed(2));

  if (totalImpressions > 0 || totalClicks > 0) {
    const avgDailyClicks = Number((totalClicks / dayCount).toFixed(1));
    const avgDailyImpressions = Math.round(totalImpressions / dayCount);

    const points: DailyOrganicTrafficPoint[] = orderedDates.map((iso) => ({
      date: iso,
      shortLabel: formatShortDateLabel(iso),
      clicks: avgDailyClicks,
      impressions: avgDailyImpressions,
      ctr: avgCtr,
      ctrDelta: 0,
      rolling7dCtr: avgCtr,
      position: null,
      isEstimatedBaseline: true,
    }));

    return {
      points,
      total30DayClicks: totalClicks,
      total30DayImpressions: totalImpressions,
      avgCtr,
      avgDailyClicks,
      avgDailyImpressions,
      peakClicksDay: null,
      peakCtrDay: null,
      ctrChange15dPp: null,
      formattedCtrChange15d: "0.00 pp",
      ctrTrendDirection: "flat",
      clicksChange15dPct: null,
      formattedClicksChange15d: "Baseline",
      clicksTrendDirection: "flat",
      dataMode: "aggregate_baseline",
      syncedDaysCount: 0,
      trackedPagesCount: gscStore.pages.length,
      source: gscStore.source,
      lastSyncedAt: gscStore.lastSyncedAt,
      startDate,
      endDate,
      dateRangeLabel,
      ctrTargetThreshold: CTR_OPTIMIZER_THRESHOLD_PCT,
    };
  }

  // Case 3: Empty state
  const emptyPoints: DailyOrganicTrafficPoint[] = orderedDates.map((iso) => ({
    date: iso,
    shortLabel: formatShortDateLabel(iso),
    clicks: 0,
    impressions: 0,
    ctr: null,
    ctrDelta: null,
    rolling7dCtr: null,
    position: null,
    isEstimatedBaseline: false,
  }));

  return {
    points: emptyPoints,
    total30DayClicks: 0,
    total30DayImpressions: 0,
    avgCtr: 0,
    avgDailyClicks: 0,
    avgDailyImpressions: 0,
    peakClicksDay: null,
    peakCtrDay: null,
    ctrChange15dPp: null,
    formattedCtrChange15d: "0.00 pp",
    ctrTrendDirection: "flat",
    clicksChange15dPct: null,
    formattedClicksChange15d: "0.0%",
    clicksTrendDirection: "flat",
    dataMode: "empty",
    syncedDaysCount: 0,
    trackedPagesCount: gscStore.pages.length,
    source: gscStore.source,
    lastSyncedAt: gscStore.lastSyncedAt,
    startDate,
    endDate,
    dateRangeLabel,
    ctrTargetThreshold: CTR_OPTIMIZER_THRESHOLD_PCT,
  };
}
