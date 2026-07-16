"use client";

import { cn } from "@/lib/cn";
import { CHANNELS, HISTORY_WEEKS, MARKETS, SERIES } from "@/lib/mockData";
import { Card, fmt, fmt1, SectionTitle } from "./ui";

const LAST = HISTORY_WEEKS - 1;

const unitsThisWeek = (rows: { units: number[] }[]): number =>
  rows.reduce((sum, s) => sum + s.units[LAST], 0);

export function Breakdown({
  series,
  market,
  onMarketChange,
}: {
  series: { channel: string; units: number[] }[];
  market: string;
  onMarketChange: (market: string) => void;
}) {
  const byChannel = CHANNELS.map((channel) => ({
    channel,
    units: unitsThisWeek(series.filter((s) => s.channel === channel)),
  })).sort((a, b) => b.units - a.units);

  const channelTotal = byChannel.reduce((sum, c) => sum + c.units, 0);
  const widest = byChannel[0]?.units ?? 0;

  // Market shares are always global — the point is to see where each sits.
  const byMarket = MARKETS.map((name) => ({
    name,
    units: unitsThisWeek(SERIES.filter((s) => s.market === name)),
  })).sort((a, b) => b.units - a.units);
  const worldTotal = byMarket.reduce((sum, m) => sum + m.units, 0);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
      <Card className="lg:col-span-3">
        <SectionTitle
          title="Units by channel"
          hint={`${fmt.format(channelTotal)} units, latest complete week`}
        />
        <ul className="space-y-3">
          {byChannel.map(({ channel, units }) => (
            <li key={channel}>
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-sm text-ink">{channel}</span>
                <span className="tnum text-sm font-semibold text-ink">
                  {fmt.format(units)}
                  <span className="ml-2 font-normal text-muted">
                    {fmt1.format(channelTotal === 0 ? 0 : (units / channelTotal) * 100)}%
                  </span>
                </span>
              </div>
              <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-bg">
                <div
                  className="h-full rounded-full bg-accent"
                  style={{ width: `${widest === 0 ? 0 : (units / widest) * 100}%` }}
                />
              </div>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="lg:col-span-2">
        <SectionTitle title="Markets" hint="Share of global volume. Select one to filter." />
        <ul className="space-y-1">
          {byMarket.map(({ name, units }) => {
            const selected = market === name;
            return (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => onMarketChange(selected ? "All markets" : name)}
                  aria-pressed={selected}
                  className={cn(
                    "flex w-full items-baseline justify-between gap-3 rounded-lg px-2 py-1.5 text-left transition-colors",
                    selected ? "bg-accent-soft" : "hover:bg-bg",
                  )}
                >
                  <span
                    className={cn("text-sm", selected ? "font-semibold text-ink" : "text-ink")}
                  >
                    {name}
                  </span>
                  <span className="tnum text-sm text-muted">
                    {fmt.format(units)}
                    <span className="ml-2 font-semibold text-ink">
                      {fmt1.format(worldTotal === 0 ? 0 : (units / worldTotal) * 100)}%
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
