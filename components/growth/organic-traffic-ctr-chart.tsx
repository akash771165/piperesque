"use client";

import { useState } from "react";
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Info,
  Minus,
} from "lucide-react";
import {
  Area,
  Bar,
  CartesianGrid,
  Cell,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  formatCtrDeltaPp,
  formatCtrPercent,
  formatNumberCompact,
  type DailyOrganicTrafficPoint,
  type OrganicTrafficTrend30DaySummary,
} from "@/lib/growth/gsc-trend";

interface OrganicTrafficCtrChartProps {
  trend: OrganicTrafficTrend30DaySummary;
}

type ChartViewMode = "clicks_ctr" | "impressions_ctr" | "ctr_delta";

interface TooltipPayloadItem {
  payload?: DailyOrganicTrafficPoint;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: TooltipPayloadItem[];
  viewMode: ChartViewMode;
}

function OrganicTrafficTooltip({
  active,
  payload,
  viewMode,
}: CustomTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;

  const deltaClass =
    point.ctrDelta === null || point.ctrDelta === 0
      ? "text-slate-300"
      : point.ctrDelta > 0
        ? "text-emerald-400"
        : "text-rose-400";

  return (
    <div className="rounded-lg bg-slate-950/95 border border-slate-700 px-3.5 py-2.5 shadow-lg text-xs space-y-1.5 min-w-[215px]">
      <div className="font-mono tabular-nums text-[11px] text-slate-400 flex items-center justify-between gap-4">
        <span>
          {point.shortLabel} · {point.date}
        </span>
        {point.isEstimatedBaseline && (
          <span className="text-slate-500">30d avg</span>
        )}
      </div>

      <div className="flex items-center justify-between gap-5">
        <span className="text-slate-300">Organic Clicks</span>
        <span className="font-mono tabular-nums font-semibold text-sky-400">
          {formatNumberCompact(point.clicks)}
        </span>
      </div>

      <div className="flex items-center justify-between gap-5">
        <span className="text-slate-300">Impressions</span>
        <span className="font-mono tabular-nums font-medium text-indigo-300">
          {formatNumberCompact(point.impressions)}
        </span>
      </div>

      <div className="flex items-center justify-between gap-5 pt-1 border-t border-slate-800">
        <span className="text-slate-300">Daily CTR</span>
        <span className="font-mono tabular-nums font-semibold text-amber-400">
          {formatCtrPercent(point.ctr)}
        </span>
      </div>

      <div className="flex items-center justify-between gap-5">
        <span className="text-slate-400">Day-over-Day CTR</span>
        <span className={`font-mono tabular-nums font-semibold ${deltaClass}`}>
          {point.ctrDelta === null ? "—" : formatCtrDeltaPp(point.ctrDelta)}
        </span>
      </div>

      {(viewMode === "ctr_delta" || point.rolling7dCtr !== null) && (
        <div className="flex items-center justify-between gap-5">
          <span className="text-slate-400">7-Day Rolling CTR</span>
          <span className="font-mono tabular-nums font-medium text-slate-200">
            {formatCtrPercent(point.rolling7dCtr)}
          </span>
        </div>
      )}

      {point.position !== null && (
        <div className="flex items-center justify-between gap-5 pt-1 border-t border-slate-800 text-[11px] text-slate-400">
          <span>Avg Position</span>
          <span className="font-mono tabular-nums text-slate-200">
            #{point.position.toFixed(1)}
          </span>
        </div>
      )}
    </div>
  );
}

export function OrganicTrafficCtrChart({
  trend,
}: OrganicTrafficCtrChartProps) {
  const [viewMode, setViewMode] = useState<ChartViewMode>("clicks_ctr");

  const CtrTrendIcon =
    trend.ctrTrendDirection === "up"
      ? ArrowUpRight
      : trend.ctrTrendDirection === "down"
        ? ArrowDownRight
        : Minus;

  const ctrTrendClass =
    trend.ctrTrendDirection === "up"
      ? "text-emerald-400"
      : trend.ctrTrendDirection === "down"
        ? "text-rose-400"
        : "text-slate-300";

  const meetsCtrTarget = trend.avgCtr >= trend.ctrTargetThreshold;

  // Dynamic domain bounds for crisp vertical scale readability
  const maxClicks = Math.max(
    ...trend.points.map((p) => p.clicks),
    0
  );
  const clicksDomainMax =
    maxClicks > 0 ? Math.max(5, Math.ceil(maxClicks * 1.25)) : 10;

  const maxImpressions = Math.max(
    ...trend.points.map((p) => p.impressions),
    0
  );
  const impressionsDomainMax =
    maxImpressions > 0 ? Math.max(50, Math.ceil(maxImpressions * 1.25)) : 500;

  const maxCtrPoint = Math.max(
    ...trend.points.map((p) => Math.max(p.ctr ?? 0, p.rolling7dCtr ?? 0)),
    trend.ctrTargetThreshold
  );
  const ctrDomainMax = Number(Math.max(4, Math.ceil(maxCtrPoint * 1.3)).toFixed(1));

  const maxAbsCtrDelta = Math.max(
    ...trend.points.map((p) => Math.abs(p.ctrDelta ?? 0)),
    0.5
  );
  const ctrDeltaBound = Number((Math.ceil(maxAbsCtrDelta * 12) / 10).toFixed(1));

  const isEmpty = trend.dataMode === "empty";

  return (
    <section
      aria-label="30-Day Organic Traffic and CTR Trends"
      data-testid="organic-traffic-ctr-chart-card"
      data-view-mode={viewMode}
      data-data-mode={trend.dataMode}
      className="bg-slate-800/70 border border-slate-700/80 rounded-xl p-5 sm:p-6 space-y-5"
    >
      {/* Header Row + Interactive View Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <Activity
              className="w-5 h-5 text-sky-400 shrink-0"
              aria-hidden="true"
            />
            <h2 className="text-base font-semibold text-white">
              Organic Traffic &amp; CTR Trends (30 Days)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-slate-400 font-mono tabular-nums">
            <span>Source: data/gsc-store.json</span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span>{trend.dateRangeLabel}</span>
            <span className="text-slate-600" aria-hidden="true">
              ·
            </span>
            <span>
              {trend.dataMode === "daily_history"
                ? `${trend.syncedDaysCount} daily ${
                    trend.syncedDaysCount === 1 ? "snapshot" : "snapshots"
                  }`
                : trend.dataMode === "aggregate_baseline"
                  ? `30-day average baseline (${trend.trackedPagesCount} pages)`
                  : "Awaiting GSC sync"}
            </span>
          </div>
        </div>

        {/* Interactive Segmented Control */}
        <div
          role="group"
          aria-label="Organic traffic visualization view"
          className="inline-flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-900/80 border border-slate-700/80 shrink-0 self-start"
        >
          <button
            type="button"
            onClick={() => setViewMode("clicks_ctr")}
            aria-pressed={viewMode === "clicks_ctr"}
            data-testid="gsc-chart-mode-clicks"
            className={`min-h-[36px] px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 cursor-pointer ${
              viewMode === "clicks_ctr"
                ? "bg-slate-700 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Clicks + CTR
          </button>
          <button
            type="button"
            onClick={() => setViewMode("impressions_ctr")}
            aria-pressed={viewMode === "impressions_ctr"}
            data-testid="gsc-chart-mode-impressions"
            className={`min-h-[36px] px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 cursor-pointer ${
              viewMode === "impressions_ctr"
                ? "bg-slate-700 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            Impressions + CTR
          </button>
          <button
            type="button"
            onClick={() => setViewMode("ctr_delta")}
            aria-pressed={viewMode === "ctr_delta"}
            data-testid="gsc-chart-mode-ctr-delta"
            className={`min-h-[36px] px-3.5 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 cursor-pointer ${
              viewMode === "ctr_delta"
                ? "bg-slate-700 text-white"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            CTR Change
          </button>
        </div>
      </div>

      {/* Inline 4-Metric Hairline Summary Strip (No Nested Cards) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 border-y border-slate-700/70 py-3.5">
        <div>
          <div className="text-[11px] font-medium text-slate-400">
            30-Day Organic Clicks
          </div>
          <div
            data-testid="gsc-trend-total-clicks"
            className="mt-0.5 text-lg font-bold font-mono tabular-nums text-sky-400"
          >
            {formatNumberCompact(trend.total30DayClicks)}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-slate-400 mt-0.5">
            Avg {formatNumberCompact(trend.avgDailyClicks)}/day
            {trend.peakClicksDay
              ? ` · Peak ${formatNumberCompact(trend.peakClicksDay.clicks)} (${trend.peakClicksDay.shortLabel})`
              : ""}
          </div>
        </div>

        <div className="lg:border-l lg:border-slate-700/70 lg:pl-4">
          <div className="text-[11px] font-medium text-slate-400">
            30-Day Impressions
          </div>
          <div
            data-testid="gsc-trend-total-impressions"
            className="mt-0.5 text-lg font-bold font-mono tabular-nums text-white"
          >
            {formatNumberCompact(trend.total30DayImpressions)}
          </div>
          <div className="text-[11px] font-mono tabular-nums text-slate-400 mt-0.5">
            Avg {formatNumberCompact(trend.avgDailyImpressions)}/day
          </div>
        </div>

        <div className="lg:border-l lg:border-slate-700/70 lg:pl-4">
          <div className="text-[11px] font-medium text-slate-400">
            30-Day Average CTR
          </div>
          <div
            data-testid="gsc-trend-avg-ctr"
            className={`mt-0.5 text-lg font-bold font-mono tabular-nums ${
              isEmpty
                ? "text-slate-300"
                : meetsCtrTarget
                  ? "text-emerald-400"
                  : "text-amber-400"
            }`}
          >
            {trend.avgCtr.toFixed(2)}%
          </div>
          <div className="text-[11px] text-slate-400 mt-0.5">
            {isEmpty
              ? "Target threshold: 2.50%"
              : meetsCtrTarget
                ? "Above 2.50% optimizer target"
                : "Below 2.50% optimizer target"}
          </div>
        </div>

        <div className="lg:border-l lg:border-slate-700/70 lg:pl-4">
          <div className="text-[11px] font-medium text-slate-400">
            15-Day CTR Change
          </div>
          <div
            data-testid="gsc-trend-ctr-change"
            className={`mt-0.5 flex items-center gap-1 text-lg font-bold font-mono tabular-nums ${ctrTrendClass}`}
          >
            <CtrTrendIcon className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{trend.formattedCtrChange15d}</span>
          </div>
          <div className="text-[11px] font-mono tabular-nums text-slate-400 mt-0.5">
            {trend.dataMode === "daily_history"
              ? `Clicks 15d: ${trend.formattedClicksChange15d}`
              : "Sync daily GSC rows for delta"}
          </div>
        </div>
      </div>

      {/* Recharts 30-Day Dual-Axis Chart Viewport */}
      {isEmpty ? (
        <div
          data-testid="gsc-trend-empty-state"
          className="h-[248px] w-full rounded-lg border border-dashed border-slate-700 bg-slate-900/50 flex flex-col items-center justify-center text-center px-6 space-y-2"
        >
          <p className="text-sm font-medium text-slate-200">
            No live data synced yet
          </p>
          <p className="text-xs text-slate-400 max-w-md leading-relaxed">
            Upload or paste your Google Search Console{" "}
            <code className="text-slate-200">Queries.csv</code>,{" "}
            <code className="text-slate-200">Pages.csv</code>, or{" "}
            <code className="text-slate-200">Dates.csv</code> via{" "}
            <strong className="text-slate-200">Import GSC CSV / JSON</strong>{" "}
            below or push via <code className="text-slate-200">/api/sync/gsc</code>.
          </p>
        </div>
      ) : (
        <div
          className="h-[260px] w-full"
          role="img"
          aria-label={`30-day organic traffic and CTR chart from data/gsc-store.json (${trend.dateRangeLabel}), showing ${formatNumberCompact(
            trend.total30DayClicks
          )} clicks, ${formatNumberCompact(
            trend.total30DayImpressions
          )} impressions, and ${trend.avgCtr.toFixed(2)}% average CTR`}
        >
          <ResponsiveContainer
            width="100%"
            height={260}
            minWidth={0}
            initialDimension={{ width: 960, height: 260 }}
          >
            <ComposedChart
              data={trend.points}
              margin={{ top: 14, right: 16, left: 0, bottom: 6 }}
            >
              <defs>
                <linearGradient id="gscImpressionsFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0.03} />
                </linearGradient>
              </defs>

              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#334155"
                strokeOpacity={0.5}
                vertical={false}
              />

              <XAxis
                dataKey="shortLabel"
                stroke="#64748b"
                tick={{ fill: "#94a3b8", fontSize: 11 }}
                tickLine={false}
                axisLine={{ stroke: "#334155" }}
                interval={3}
              />

              {viewMode === "clicks_ctr" && (
                <>
                  <YAxis
                    yAxisId="traffic"
                    stroke="#64748b"
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, clicksDomainMax]}
                    tickFormatter={(v: number) => `${v}`}
                    width={42}
                  />
                  <YAxis
                    yAxisId="ctr"
                    orientation="right"
                    stroke="#64748b"
                    tick={{ fill: "#fbbf24", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, ctrDomainMax]}
                    tickFormatter={(v: number) => `${v.toFixed(1)}%`}
                    width={48}
                  />
                  <Tooltip
                    content={<OrganicTrafficTooltip viewMode={viewMode} />}
                    cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
                  />
                  <ReferenceLine
                    yAxisId="ctr"
                    y={trend.ctrTargetThreshold}
                    stroke="#64748b"
                    strokeDasharray="4 4"
                    label={{
                      value: `Target ${trend.ctrTargetThreshold.toFixed(1)}%`,
                      position: "insideTopRight",
                      fill: "#94a3b8",
                      fontSize: 10,
                    }}
                  />
                  <Bar
                    yAxisId="traffic"
                    dataKey="clicks"
                    name="Organic Clicks"
                    fill="#38bdf8"
                    fillOpacity={0.78}
                    radius={[3, 3, 0, 0]}
                    maxBarSize={18}
                    isAnimationActive={false}
                  />
                  <Line
                    yAxisId="ctr"
                    type="monotone"
                    dataKey="ctr"
                    name="Daily CTR (%)"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    connectNulls
                    dot={
                      trend.dataMode === "daily_history"
                        ? { r: 2.5, fill: "#f59e0b", strokeWidth: 0 }
                        : false
                    }
                    activeDot={{
                      r: 4.5,
                      fill: "#f59e0b",
                      stroke: "#0f172a",
                      strokeWidth: 2,
                    }}
                    isAnimationActive={false}
                  />
                </>
              )}

              {viewMode === "impressions_ctr" && (
                <>
                  <YAxis
                    yAxisId="traffic"
                    stroke="#64748b"
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, impressionsDomainMax]}
                    tickFormatter={(v: number) =>
                      v >= 1000 ? `${(v / 1000).toFixed(1)}k` : `${v}`
                    }
                    width={46}
                  />
                  <YAxis
                    yAxisId="ctr"
                    orientation="right"
                    stroke="#64748b"
                    tick={{ fill: "#fbbf24", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, ctrDomainMax]}
                    tickFormatter={(v: number) => `${v.toFixed(1)}%`}
                    width={48}
                  />
                  <Tooltip
                    content={<OrganicTrafficTooltip viewMode={viewMode} />}
                    cursor={{ stroke: "#64748b", strokeDasharray: "3 3" }}
                  />
                  <ReferenceLine
                    yAxisId="ctr"
                    y={trend.ctrTargetThreshold}
                    stroke="#64748b"
                    strokeDasharray="4 4"
                    label={{
                      value: `Target ${trend.ctrTargetThreshold.toFixed(1)}%`,
                      position: "insideTopRight",
                      fill: "#94a3b8",
                      fontSize: 10,
                    }}
                  />
                  <Area
                    yAxisId="traffic"
                    type="monotone"
                    dataKey="impressions"
                    name="Organic Impressions"
                    stroke="#818cf8"
                    strokeWidth={2}
                    fill="url(#gscImpressionsFill)"
                    isAnimationActive={false}
                  />
                  <Line
                    yAxisId="ctr"
                    type="monotone"
                    dataKey="ctr"
                    name="Daily CTR (%)"
                    stroke="#f59e0b"
                    strokeWidth={2.5}
                    connectNulls
                    dot={
                      trend.dataMode === "daily_history"
                        ? { r: 2.5, fill: "#f59e0b", strokeWidth: 0 }
                        : false
                    }
                    activeDot={{
                      r: 4.5,
                      fill: "#f59e0b",
                      stroke: "#0f172a",
                      strokeWidth: 2,
                    }}
                    isAnimationActive={false}
                  />
                </>
              )}

              {viewMode === "ctr_delta" && (
                <>
                  <YAxis
                    yAxisId="delta"
                    stroke="#64748b"
                    tick={{ fill: "#94a3b8", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    domain={[-ctrDeltaBound, ctrDeltaBound]}
                    tickFormatter={(v: number) =>
                      `${v > 0 ? "+" : ""}${v.toFixed(1)}pp`
                    }
                    width={52}
                  />
                  <YAxis
                    yAxisId="rolling"
                    orientation="right"
                    stroke="#64748b"
                    tick={{ fill: "#38bdf8", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    domain={[0, ctrDomainMax]}
                    tickFormatter={(v: number) => `${v.toFixed(1)}%`}
                    width={48}
                  />
                  <Tooltip
                    content={<OrganicTrafficTooltip viewMode={viewMode} />}
                    cursor={{ fill: "rgba(148, 163, 184, 0.08)" }}
                  />
                  <ReferenceLine
                    yAxisId="delta"
                    y={0}
                    stroke="#64748b"
                    strokeDasharray="3 3"
                  />
                  <Bar
                    yAxisId="delta"
                    dataKey="ctrDelta"
                    name="Day-over-Day CTR Change (pp)"
                    radius={[3, 3, 0, 0]}
                    maxBarSize={18}
                    isAnimationActive={false}
                  >
                    {trend.points.map((point) => (
                      <Cell
                        key={point.date}
                        fill={
                          (point.ctrDelta ?? 0) > 0
                            ? "#34d399"
                            : (point.ctrDelta ?? 0) < 0
                              ? "#f43f5e"
                              : "#475569"
                        }
                        fillOpacity={0.85}
                      />
                    ))}
                  </Bar>
                  <Line
                    yAxisId="rolling"
                    type="monotone"
                    dataKey="rolling7dCtr"
                    name="7-Day Rolling CTR (%)"
                    stroke="#38bdf8"
                    strokeWidth={2.5}
                    connectNulls
                    dot={false}
                    activeDot={{
                      r: 4.5,
                      fill: "#38bdf8",
                      stroke: "#0f172a",
                      strokeWidth: 2,
                    }}
                    isAnimationActive={false}
                  />
                </>
              )}
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Clean Inline Legend & Data Mode Disclosure Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 pt-2 border-t border-slate-700/70 text-xs text-slate-400">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
          {viewMode === "clicks_ctr" && (
            <>
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-xs bg-sky-400"
                  aria-hidden="true"
                />
                Organic Clicks (left axis)
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <span
                  className="inline-block w-3 h-0.5 bg-amber-400"
                  aria-hidden="true"
                />
                Daily CTR % (right axis)
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-400">
                <span
                  className="inline-block w-3 border-t border-dashed border-slate-400"
                  aria-hidden="true"
                />
                2.5% Auto-Optimizer Threshold
              </span>
            </>
          )}
          {viewMode === "impressions_ctr" && (
            <>
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-xs bg-indigo-400"
                  aria-hidden="true"
                />
                Organic Impressions (left axis)
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <span
                  className="inline-block w-3 h-0.5 bg-amber-400"
                  aria-hidden="true"
                />
                Daily CTR % (right axis)
              </span>
            </>
          )}
          {viewMode === "ctr_delta" && (
            <>
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-xs bg-emerald-400"
                  aria-hidden="true"
                />
                Positive CTR Shift (+pp)
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <span
                  className="inline-block w-2.5 h-2.5 rounded-xs bg-rose-500"
                  aria-hidden="true"
                />
                Negative CTR Shift (-pp)
              </span>
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <span
                  className="inline-block w-3 h-0.5 bg-sky-400"
                  aria-hidden="true"
                />
                7-Day Rolling CTR %
              </span>
            </>
          )}
        </div>

        <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
          {trend.dataMode === "aggregate_baseline" ? (
            <>
              <Info className="w-3.5 h-3.5 text-sky-400 shrink-0" aria-hidden="true" />
              <span>
                Showing 30-day daily average from gsc-store.json totals · Push daily date rows via{" "}
                <code className="text-slate-300">/api/sync/gsc</code> or JSON Importer for day-by-day variance.
              </span>
            </>
          ) : trend.dataMode === "daily_history" ? (
            <span className="font-mono tabular-nums">
              Live daily series ({trend.syncedDaysCount} of 30 days populated)
            </span>
          ) : (
            <span>Ready for Search Console sync</span>
          )}
        </div>
      </div>
    </section>
  );
}
