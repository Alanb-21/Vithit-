"use client";

import { useEffect } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer } from "recharts";
import { STATUS_LABEL, type PlannerRow, type Scenario } from "@/lib/forecast";
import { LAST_WEEK } from "@/lib/selectors";
import { weekLabel, type Series } from "@/lib/mockData";
import { flavourColor } from "@/lib/brand";
import { COLORS } from "@/lib/theme";
import { ForecastGraph } from "./ForecastChart";
import { ExpiryFlag } from "./ExpiryFlag";
import { fmt, fmt1, ProductThumb, StatusPill } from "./ui";

// Channel-split palette. A donut here instead of another horizontal bar list:
// the Distribution view already owns the bar treatment, so the drawer reads
// differently even though it shows the same kind of split.
const CHANNEL_COLORS = [COLORS.accent, COLORS.forecast, COLORS.blue, COLORS.amber, COLORS.muted];

/** Why this SKU reads the way it does, in the planner's own terms. */
function reasoning(row: PlannerRow): string[] {
  const lines: string[] = [];
  lines.push(
    `Days of cover is ${fmt.format(row.stock)} units on hand divided by next week's projected run rate of ${fmt.format(
      Math.round(row.demand3Weeks / 3),
    )} units a week, giving ${Math.round(row.daysOfCover)} days — ${STATUS_LABEL[row.status].toLowerCase()}.`,
  );
  lines.push(
    row.recommendedProduction > 0
      ? `Recommended production covers three weeks of demand (${fmt.format(
          row.demand3Weeks,
        )}) plus a week of safety stock, less the ${fmt.format(row.stock)} already held.`
      : `No production needed: stock on hand already covers three weeks of demand (${fmt.format(
          row.demand3Weeks,
        )}) plus safety stock.`,
  );
  lines.push(
    `Rate of sale is ${fmt1.format(row.rateOfSale)} units per store per week across ${fmt.format(
      row.stockists,
    )} stockists, ${row.rateOfSaleTrend >= 0 ? "up" : "down"} ${Math.abs(row.rateOfSaleTrend).toFixed(
      1,
    )}% over four weeks.`,
  );
  lines.push(
    `The trend fit scores ${row.accuracy.toFixed(
      1,
    )}% accuracy against this window's recorded weeks (100 − MAPE).`,
  );
  return lines;
}

export function SkuDrawer({
  row,
  series,
  units,
  startWeek,
  scenario,
  onClose,
}: {
  row: PlannerRow;
  series: Series[];
  units: number[];
  startWeek: number;
  scenario: Scenario;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const own = series.filter((s) => s.sku === row.sku);
  const byChannel = [
    ...own.reduce((map, s) => {
      map.set(s.channel, (map.get(s.channel) ?? 0) + s.units[LAST_WEEK]);
      return map;
    }, new Map<string, number>()),
  ]
    .map(([channel, units]) => ({ channel, units }))
    .sort((a, b) => b.units - a.units);

  const channelTotal = byChannel.reduce((sum, c) => sum + c.units, 0);

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close details"
        onClick={onClose}
        className="absolute inset-0 bg-black/50"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={`${row.name} details`}
        className="relative flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-border bg-surface"
      >
        <header
          className="sticky top-0 flex items-start justify-between gap-3 border-b border-border bg-surface p-4 sm:p-5"
          style={{ boxShadow: `inset 4px 0 0 ${flavourColor(row.sku)}` }}
        >
          <div className="flex items-center gap-3">
            <ProductThumb sku={row.sku} name={row.name} size={52} />
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold tracking-tight text-ink">{row.name}</h2>
                <StatusPill status={row.status} />
                <ExpiryFlag bestBefore={row.bestBefore} days={row.daysToBestBefore} />
              </div>
              <p className="mt-0.5 text-xs text-muted">{row.format}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-bg hover:text-ink"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className="space-y-6 p-4 sm:p-5">
          <dl className="grid grid-cols-2 gap-3">
            {[
              { label: "Stock on hand", value: fmt.format(row.stock) },
              {
                label: "Days of cover",
                value: Number.isFinite(row.daysOfCover) ? String(Math.round(row.daysOfCover)) : "—",
              },
              { label: "Demand, next 3 wks", value: fmt.format(row.demand3Weeks) },
              {
                label: "Recommended production",
                value: row.recommendedProduction > 0 ? fmt.format(row.recommendedProduction) : "—",
              },
              {
                label: "Earliest best-before",
                value: `${weekLabel(row.bestBefore)} · ${row.daysToBestBefore}d`,
              },
            ].map((field) => (
              <div key={field.label} className="rounded-lg border border-border p-3">
                <dt className="text-[11px] text-muted">{field.label}</dt>
                <dd className="tnum mt-1 text-lg font-bold text-ink">{field.value}</dd>
              </div>
            ))}
          </dl>

          <section>
            <h3 className="text-xs font-semibold text-ink">Forecast</h3>
            <div className="mt-2 h-48">
              <ForecastGraph units={units} startWeek={startWeek} scenario={scenario} compact />
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold text-ink">Channel split</h3>
            <div className="mt-3 flex items-center gap-5">
              <div className="h-28 w-28 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={byChannel}
                      dataKey="units"
                      innerRadius={34}
                      outerRadius={52}
                      paddingAngle={byChannel.length > 1 ? 2 : 0}
                      stroke="none"
                      isAnimationActive={false}
                    >
                      {byChannel.map((_, i) => (
                        <Cell key={i} fill={CHANNEL_COLORS[i % CHANNEL_COLORS.length]} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <ul className="min-w-0 flex-1 space-y-2">
                {byChannel.map(({ channel, units: value }, i) => (
                  <li key={channel} className="flex items-center justify-between gap-2 text-xs">
                    <span className="flex min-w-0 items-center gap-2">
                      <span
                        aria-hidden
                        className="h-2.5 w-2.5 shrink-0 rounded-sm"
                        style={{ background: CHANNEL_COLORS[i % CHANNEL_COLORS.length] }}
                      />
                      <span className="truncate text-ink">{channel}</span>
                    </span>
                    <span className="tnum shrink-0 font-semibold text-ink">
                      {fmt1.format(channelTotal === 0 ? 0 : (value / channelTotal) * 100)}%
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section>
            <h3 className="text-xs font-semibold text-ink">Reasoning</h3>
            <ul className="mt-2 space-y-2">
              {reasoning(row).map((line) => (
                <li key={line} className="text-xs leading-relaxed text-muted">
                  {line}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </aside>
    </div>
  );
}
