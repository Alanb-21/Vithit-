"use client";

// Condensed cockpit summary. Overview no longer re-renders the full Forecast,
// Planner and Distribution modules; it shows a glance of each - a sparkline, the
// top few rows, a channel snapshot - and links into the tab that owns the detail.
// That removes the wholesale module repetition across the app.

import type { Alert } from "@/lib/alerts";
import { STATUS_LABEL, type PlannerRow } from "@/lib/forecast";
import type { ChannelStat, Kpis } from "@/lib/selectors";
import type { View } from "./nav";
import {
  Card,
  EmptyState,
  fmt,
  fmt1,
  LinkButton,
  ProductThumb,
  SectionTitle,
  Sparkline,
  StatBand,
  StatusPill,
} from "./ui";

const LEVEL_DOT: Record<Alert["level"], string> = {
  red: "bg-red",
  amber: "bg-amber",
  blue: "bg-blue",
};

export function Overview({
  kpis,
  alerts,
  rows,
  channels,
  trend,
  onSelectView,
  onOpenSku,
}: {
  kpis: Kpis;
  alerts: Alert[];
  rows: PlannerRow[];
  channels: ChannelStat[];
  trend: number[];
  onSelectView: (view: View) => void;
  onOpenSku: (sku: string) => void;
}) {
  const latest = trend[trend.length - 1] ?? 0;
  const prev = trend[trend.length - 2] ?? latest;
  const wow = prev === 0 ? 0 : ((latest - prev) / prev) * 100;

  const priorities = rows.filter((r) => r.status === "red" || r.status === "amber").slice(0, 4);
  const topChannels = channels.filter((c) => c.units > 0).slice(0, 3);
  const widest = topChannels[0]?.units ?? 0;
  const topAlerts = alerts.slice(0, 5);

  return (
    <div className="space-y-4">
      <StatBand
        items={[
          { label: "Units sold", value: fmt.format(Math.round(kpis.unitsPeriod)), sub: "Selected period" },
          { label: "Rate of sale", value: fmt1.format(kpis.rateOfSale), sub: "Units / store / wk" },
          { label: "Active listings", value: fmt.format(kpis.listings), sub: "Distribution points" },
          { label: "Forecast accuracy", value: `${fmt1.format(kpis.accuracy)}%`, sub: "100 − MAPE" },
        ]}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        {/* Priorities: what needs attention now */}
        <Card variant="flush" className="lg:col-span-2">
          <SectionTitle
            title="Needs attention"
            hint={alerts.length === 0 ? "Nothing flagged in this selection" : `${alerts.length} in this selection`}
          />
          {topAlerts.length === 0 ? (
            <EmptyState title="All clear" hint="No stockout, overstock, best-before or velocity flags right now." />
          ) : (
            <ul className="space-y-1">
              {topAlerts.map((alert) => (
                <li key={alert.id}>
                  <button
                    type="button"
                    onClick={() => onOpenSku(alert.sku)}
                    className="flex w-full items-start gap-2.5 rounded-lg p-2 text-left transition-colors hover:bg-surface"
                  >
                    <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${LEVEL_DOT[alert.level]}`} />
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-ink">{alert.title}</span>
                      <span className="mt-0.5 block truncate text-xs text-muted">{alert.detail}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Demand trend: a glance, not the full chart */}
        <Card variant="flush">
          <SectionTitle title="Demand trend" hint="Total units per week" />
          <p className="tnum text-2xl font-bold tracking-tight text-ink">{fmt.format(Math.round(latest))}</p>
          <p className={`tnum mt-1 text-xs font-medium ${wow >= 0 ? "text-ok" : "text-red"}`}>
            {wow >= 0 ? "↑" : "↓"} {fmt1.format(Math.abs(wow))}% vs last week
          </p>
          <div className="mt-4">
            <Sparkline data={trend} height={44} />
          </div>
          <div className="mt-4">
            <LinkButton label="Open forecast" onClick={() => onSelectView("forecast")} />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {/* Production priorities: top urgent rows only */}
        <Card variant="flush">
          <SectionTitle title="Production priorities" hint="Most urgent SKUs to run">
            <LinkButton label="Open planner" onClick={() => onSelectView("planner")} />
          </SectionTitle>
          {priorities.length === 0 ? (
            <EmptyState title="Cover looks healthy" hint="No SKU is in the critical or watch band right now." />
          ) : (
            <ul className="divide-y divide-border">
              {priorities.map((row) => (
                <li key={row.sku}>
                  <button
                    type="button"
                    onClick={() => onOpenSku(row.sku)}
                    className="flex w-full items-center gap-3 py-2.5 text-left transition-colors hover:bg-surface"
                  >
                    <ProductThumb sku={row.sku} name={row.name} size={32} />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium text-ink">{row.name}</span>
                      <span className="tnum block text-xs text-muted">
                        {Number.isFinite(row.daysOfCover) ? Math.round(row.daysOfCover) : "-"} days cover
                      </span>
                    </span>
                    <span className="text-right">
                      <StatusPill status={row.status} />
                      {row.recommendedProduction > 0 ? (
                        <span className="tnum mt-1 block text-xs text-muted">
                          run {fmt.format(row.recommendedProduction)}
                        </span>
                      ) : null}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Card>

        {/* Distribution snapshot: top channels only */}
        <Card variant="flush">
          <SectionTitle title="Distribution snapshot" hint="Top channels, latest week">
            <LinkButton label="Open distribution" onClick={() => onSelectView("distribution")} />
          </SectionTitle>
          {topChannels.length === 0 ? (
            <EmptyState title="No volume" hint="The current filters return no channel volume." />
          ) : (
            <ul className="space-y-3">
              {topChannels.map(({ channel, units, share }) => (
                <li key={channel}>
                  <div className="flex items-baseline justify-between gap-3">
                    <span className="text-sm text-ink">{channel}</span>
                    <span className="tnum text-sm font-semibold text-ink">
                      {fmt1.format(share)}%
                      <span className="ml-2 font-normal text-muted">{fmt.format(units)}</span>
                    </span>
                  </div>
                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-surface">
                    <div
                      className="h-full rounded-full bg-accent"
                      style={{ width: `${widest === 0 ? 0 : (units / widest) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}
