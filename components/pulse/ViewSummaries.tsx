"use client";

// Per-view hero rows. Each view leads with a DIFFERENT treatment on purpose so
// the tabs don't all open with the same four-card strip:
//  - Forecast keeps the bordered KPI strip (KpiStrip, with week-on-week deltas)
//  - Planner leads with a single hairline status band + two stat tiles
//  - Distribution leads with flush (tinted, borderless) tiles

import type { PlannerStatus } from "@/lib/forecast";
import { STATUS_LABEL, type PlannerRow } from "@/lib/forecast";
import type { ChannelStat, MarketStat } from "@/lib/selectors";
import { fmt, StatBand, StatTile } from "./ui";

const STATUS_ACCENT: Record<PlannerStatus, string> = {
  red: "text-red",
  amber: "text-amber",
  green: "text-ok",
  blue: "text-blue",
};

const STATUS_ORDER: PlannerStatus[] = ["red", "amber", "green", "blue"];

export function PlannerSummary({ rows }: { rows: PlannerRow[] }) {
  const counts = STATUS_ORDER.map((status) => ({
    status,
    n: rows.filter((r) => r.status === status).length,
  }));
  const totalProduction = rows.reduce((sum, r) => sum + r.recommendedProduction, 0);
  const tightest = rows.find((r) => Number.isFinite(r.daysOfCover));

  return (
    <div className="space-y-4">
      <StatBand
        items={counts.map(({ status, n }) => ({
          label: STATUS_LABEL[status],
          value: String(n),
          accent: STATUS_ACCENT[status],
          sub: n === 1 ? "1 SKU" : `${n} SKUs`,
        }))}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <StatTile
          label="Recommended production"
          value={fmt.format(Math.round(totalProduction))}
          sub="Units across every SKU that needs a run"
        />
        <StatTile
          label="Tightest cover"
          value={tightest ? `${Math.round(tightest.daysOfCover)} days` : "-"}
          sub={tightest ? `${tightest.name} is first to run out` : "No stock to plan"}
        />
      </div>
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

  const tiles = [
    { label: "Markets live", value: String(liveMarkets.length), sub: `of ${markets.length} tracked` },
    {
      label: "Top market",
      value: topMarket ? topMarket.name : "-",
      sub: topMarket ? `${topMarket.share.toFixed(1)}% of global volume` : "No volume",
    },
    {
      label: "Lead channel",
      value: topChannel ? `${topChannel.share.toFixed(0)}%` : "-",
      sub: topChannel ? topChannel.channel : "No volume",
    },
    {
      label: "Export share",
      value: exportChannel ? `${exportChannel.share.toFixed(1)}%` : "0%",
      sub: scopedMarket === "All markets" ? "Of all channels shown" : `Within ${scopedMarket}`,
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
      {tiles.map((t) => (
        <StatTile key={t.label} variant="flush" label={t.label} value={t.value} sub={t.sub} />
      ))}
    </div>
  );
}
