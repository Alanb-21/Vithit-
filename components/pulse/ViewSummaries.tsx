"use client";

// Per-view hero tiles. Overview and Forecast keep the four-KPI strip; Planner
// and Distribution get their own headline row so each view reads differently
// top-to-bottom instead of repeating the same strip.

import type { PlannerStatus } from "@/lib/forecast";
import { STATUS_LABEL, type PlannerRow } from "@/lib/forecast";
import type { ChannelStat, MarketStat } from "@/lib/selectors";
import { Card, fmt } from "./ui";

const STATUS_ACCENT: Record<PlannerStatus, string> = {
  red: "text-red",
  amber: "text-amber",
  green: "text-ok",
  blue: "text-blue",
};

function Tile({
  label,
  value,
  sub,
  accent,
}: {
  label: string;
  value: string;
  sub: string;
  accent?: string;
}) {
  return (
    <Card>
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className={`tnum mt-2 text-2xl font-bold tracking-tight ${accent ?? "text-ink"}`}>{value}</p>
      <p className="mt-1 text-xs text-muted">{sub}</p>
    </Card>
  );
}

const STATUS_ORDER: PlannerStatus[] = ["red", "amber", "green", "blue"];

export function PlannerSummary({ rows }: { rows: PlannerRow[] }) {
  const counts = STATUS_ORDER.map((status) => ({
    status,
    n: rows.filter((r) => r.status === status).length,
  }));
  const totalProduction = rows.reduce((sum, r) => sum + r.recommendedProduction, 0);
  const tightest = rows.find((r) => Number.isFinite(r.daysOfCover));

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {counts.map(({ status, n }) => (
        <Tile
          key={status}
          label={STATUS_LABEL[status]}
          value={String(n)}
          accent={STATUS_ACCENT[status]}
          sub={n === 1 ? "SKU in this band" : "SKUs in this band"}
        />
      ))}
      <Card className="col-span-2 xl:col-span-2">
        <p className="text-xs font-medium text-muted">Recommended production</p>
        <p className="tnum mt-2 text-2xl font-bold tracking-tight text-ink">
          {fmt.format(Math.round(totalProduction))}
        </p>
        <p className="mt-1 text-xs text-muted">Units across every SKU that needs a run</p>
      </Card>
      <Card className="col-span-2 xl:col-span-2">
        <p className="text-xs font-medium text-muted">Tightest cover</p>
        <p className="tnum mt-2 text-2xl font-bold tracking-tight text-ink">
          {tightest ? `${Math.round(tightest.daysOfCover)} days` : "—"}
        </p>
        <p className="mt-1 text-xs text-muted">
          {tightest ? `${tightest.name} is first to run out` : "No stock to plan"}
        </p>
      </Card>
    </div>
  );
}

export function DistributionSummary({
  markets,
  channels,
  scopedMarket,
}: {
  markets: MarketStat[];
  channels: ChannelStat[];
  scopedMarket: string;
}) {
  const liveMarkets = markets.filter((m) => m.units > 0);
  const topMarket = liveMarkets[0];
  const topChannel = channels.find((c) => c.units > 0);
  const exportChannel = channels.find((c) => c.channel === "Export");

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      <Tile
        label="Markets live"
        value={String(liveMarkets.length)}
        sub={`of ${markets.length} tracked`}
      />
      <Tile
        label="Top market"
        value={topMarket ? topMarket.name : "—"}
        sub={topMarket ? `${topMarket.share.toFixed(1)}% of global volume` : "No volume"}
      />
      <Tile
        label="Lead channel"
        value={topChannel ? `${topChannel.share.toFixed(0)}%` : "—"}
        sub={topChannel ? topChannel.channel : "No volume"}
      />
      <Tile
        label="Export share"
        value={exportChannel ? `${exportChannel.share.toFixed(1)}%` : "0%"}
        sub={scopedMarket === "All markets" ? "Of all channels shown" : `Within ${scopedMarket}`}
      />
    </div>
  );
}
