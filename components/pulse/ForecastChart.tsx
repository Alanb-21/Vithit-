"use client";

import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/cn";
import { forecast, type Scenario } from "@/lib/forecast";
import { ALL_WEEKS, CHANNELS, SKUS, weekLabel } from "@/lib/mockData";
import { COLORS } from "@/lib/theme";
import { Card, EmptyState, FlavourDot, fmt, SectionTitle, Skeleton } from "./ui";

/** "42K" — the drawer's axis is too narrow for a full thousands-separated figure. */
const fmtCompact = new Intl.NumberFormat("en-IE", { notation: "compact", maximumFractionDigits: 0 });

interface Row {
  label: string;
  actual: number | null;
  forecast: number | null;
  /** [lower, upper] — Recharts renders a two-value dataKey as a range area. */
  band: [number, number] | null;
}

function ChartTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { payload: Row }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  const row = payload[0].payload;
  const projected = row.actual === null;
  return (
    <div className="rounded-lg border border-border bg-surface px-3 py-2 shadow-lg">
      <p className="text-xs font-medium text-muted">Week of {label}</p>
      <p className="tnum mt-1 text-sm font-bold text-ink">
        {fmt.format(row.actual ?? row.forecast ?? 0)} units
      </p>
      {projected && row.band ? (
        <p className="tnum mt-0.5 text-xs text-muted">
          80% range {fmt.format(row.band[0])} – {fmt.format(row.band[1])}
        </p>
      ) : null}
      <p
        className="mt-1 text-xs font-semibold"
        style={{ color: projected ? COLORS.forecast : COLORS.accent }}
      >
        {projected ? "Projected" : "Actual"}
      </p>
    </div>
  );
}

function Legend() {
  return (
    <ul className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-muted">
      <li className="flex items-center gap-1.5">
        <span className="h-0.5 w-4 rounded-full" style={{ background: COLORS.accent }} />
        Actual
      </li>
      <li className="flex items-center gap-1.5">
        <span
          className="h-0.5 w-4 rounded-full"
          style={{ backgroundImage: `repeating-linear-gradient(90deg, ${COLORS.forecast} 0 4px, transparent 4px 7px)` }}
        />
        Projected
      </li>
      <li className="flex items-center gap-1.5">
        <span className="h-2.5 w-4 rounded-sm" style={{ background: COLORS.forecast, opacity: 0.18 }} />
        80% confidence
      </li>
    </ul>
  );
}

/**
 * The graph itself, reused at hero size and inside the SKU drawer. It fills
 * whatever height its parent sets, so responsiveness stays with the caller.
 */
export function ForecastGraph({
  units,
  startWeek,
  scenario,
  compact = false,
}: {
  units: number[];
  startWeek: number;
  scenario: Scenario;
  compact?: boolean;
}) {
  const { points } = forecast(units, startWeek, scenario);
  const data: Row[] = points.map((p) => ({
    label: weekLabel(ALL_WEEKS[p.weekIndex]),
    actual: p.actual,
    forecast: p.forecast,
    band: p.lower !== null && p.upper !== null ? [p.lower, p.upper] : null,
  }));
  const seam = data[units.length - 1]?.label;

  return (
    <div className="h-full w-full">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={data} margin={{ top: 22, right: 6, bottom: 0, left: 0 }}>
          <CartesianGrid stroke={COLORS.border} strokeDasharray="3 3" vertical={false} />
          <XAxis
            dataKey="label"
            interval="preserveStartEnd"
            minTickGap={compact ? 32 : 44}
            tickLine={false}
            axisLine={{ stroke: COLORS.border }}
            tick={{ fill: COLORS.muted, fontSize: 11 }}
          />
          <YAxis
            width={compact ? 44 : 60}
            tickLine={false}
            axisLine={false}
            tick={{ fill: COLORS.muted, fontSize: 11 }}
            tickFormatter={(v: number) => (compact ? fmtCompact : fmt).format(v)}
          />
          <Tooltip content={<ChartTooltip />} />
          <Area
            dataKey="band"
            stroke="none"
            fill={COLORS.forecast}
            fillOpacity={0.18}
            isAnimationActive={false}
            activeDot={false}
          />
          {seam ? (
            <ReferenceLine
              x={seam}
              stroke={COLORS.muted}
              strokeDasharray="3 3"
              label={{ value: "Today", position: "top", fill: COLORS.muted, fontSize: 11 }}
            />
          ) : null}
          <Line
            dataKey="actual"
            stroke={COLORS.accent}
            strokeWidth={2.5}
            dot={false}
            isAnimationActive={false}
          />
          <Line
            dataKey="forecast"
            stroke={COLORS.forecast}
            strokeWidth={2.5}
            strokeDasharray="6 4"
            dot={false}
            isAnimationActive={false}
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ForecastSkeleton() {
  return (
    <Card>
      <Skeleton className="h-3 w-32" />
      <Skeleton className="mt-3 h-9 w-full max-w-xs" />
      <Skeleton className="mt-4 h-[280px] w-full sm:h-[360px]" />
    </Card>
  );
}

export function ForecastChart({
  units,
  startWeek,
  scenario,
  sku,
  onSkuChange,
  channels,
  onChannelsChange,
  projectedWeeks,
  periodWeeks,
}: {
  units: number[];
  startWeek: number;
  scenario: Scenario;
  sku: string;
  onSkuChange: (sku: string) => void;
  channels: string[];
  onChannelsChange: (channels: string[]) => void;
  projectedWeeks: number;
  periodWeeks: number;
}) {
  const toggleChannel = (channel: string) =>
    onChannelsChange(
      channels.includes(channel) ? channels.filter((c) => c !== channel) : [...channels, channel],
    );

  // No chips selected reads as "everything", which is what the filter does.
  const allChannels = channels.length === 0;
  const hasVolume = units.some((u) => u > 0);

  return (
    <Card>
      <SectionTitle
        title="Demand forecast"
        hint={`${periodWeeks} weeks recorded, ${projectedWeeks} weeks projected`}
      >
        <label className="flex w-full items-center gap-2 sm:w-auto">
          <span className="sr-only">Select SKU</span>
          <FlavourDot sku={sku} />
          <select
            value={sku}
            onChange={(e) => onSkuChange(e.target.value)}
            className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm font-medium text-ink transition-colors hover:border-accent sm:w-auto"
          >
            {SKUS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name} · {s.format}
              </option>
            ))}
          </select>
        </label>
      </SectionTitle>

      <div className="-mx-1 mb-4 flex gap-2 overflow-x-auto px-1 pb-1">
        <button
          type="button"
          onClick={() => onChannelsChange([])}
          aria-pressed={allChannels}
          className={cn(
            "min-h-11 shrink-0 rounded-full border px-3.5 text-xs font-medium transition-colors",
            allChannels ? "border-accent bg-accent text-white" : "border-border text-muted hover:border-accent hover:text-ink",
          )}
        >
          All channels
        </button>
        {CHANNELS.map((channel) => {
          const on = channels.includes(channel);
          return (
            <button
              key={channel}
              type="button"
              onClick={() => toggleChannel(channel)}
              aria-pressed={on}
              className={cn(
                "min-h-11 shrink-0 rounded-full border px-3.5 text-xs font-medium transition-colors",
                on ? "border-accent bg-accent-soft text-ink" : "border-border text-muted hover:border-accent hover:text-ink",
              )}
            >
              {channel}
            </button>
          );
        })}
      </div>

      {hasVolume ? (
        <>
          <div className="h-[280px] sm:h-[340px] xl:h-[400px]">
            <ForecastGraph units={units} startWeek={startWeek} scenario={scenario} />
          </div>
          <Legend />
        </>
      ) : (
        <EmptyState
          title="No volume in this selection"
          hint="This SKU has no recorded sales for the chosen market and channels. Clear a filter to bring data back."
        />
      )}
    </Card>
  );
}
