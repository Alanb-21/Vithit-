"use client";

import { cn } from "@/lib/cn";
import type { ChannelStat, MarketStat } from "@/lib/selectors";
import { ALL_MARKETS } from "@/lib/selectors";
import { Card, EmptyState, fmt, fmt1, SectionTitle, Skeleton } from "./ui";

export function DistributionSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
      <Card className="lg:col-span-3">
        <Skeleton className="h-3 w-32" />
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="mt-4 h-6 w-full" />
        ))}
      </Card>
      <Card className="lg:col-span-2">
        <Skeleton className="h-3 w-24" />
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <Skeleton key={i} className="mt-3 h-6 w-full" />
        ))}
      </Card>
    </div>
  );
}

export function Distribution({
  channels,
  markets,
  market,
  onMarketChange,
}: {
  channels: ChannelStat[];
  markets: MarketStat[];
  market: string;
  onMarketChange: (market: string) => void;
}) {
  const total = channels.reduce((sum, c) => sum + c.units, 0);
  const widest = channels[0]?.units ?? 0;

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
      <Card className="lg:col-span-3">
        <SectionTitle
          title="Units by channel"
          hint={`${fmt.format(total)} units, latest complete week`}
        />
        {total === 0 ? (
          <EmptyState
            title="No units in this selection"
            hint="The current market and channel filters return no volume. Widen a filter to bring data back."
          />
        ) : (
          <ul className="space-y-3">
            {channels.map(({ channel, units, share }) => (
              <li key={channel}>
                <div className="flex items-baseline justify-between gap-4">
                  <span className="text-sm text-ink">{channel}</span>
                  <span className="tnum text-sm font-semibold text-ink">
                    {fmt.format(units)}
                    <span className="ml-2 font-normal text-muted">{fmt1.format(share)}%</span>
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
        )}
      </Card>

      <Card className="lg:col-span-2">
        <SectionTitle title="Markets" hint="Share of global volume. Select one to filter." />
        <ul className="space-y-1">
          {markets.map(({ name, units, share }) => {
            const selected = market === name;
            return (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => onMarketChange(selected ? ALL_MARKETS : name)}
                  aria-pressed={selected}
                  className={cn(
                    "flex min-h-11 w-full items-center justify-between gap-3 rounded-lg px-2 text-left transition-colors",
                    selected ? "bg-accent-soft" : "hover:bg-bg",
                  )}
                >
                  <span className={cn("text-sm text-ink", selected && "font-semibold")}>{name}</span>
                  <span className="tnum text-sm text-muted">
                    {fmt.format(units)}
                    <span className="ml-2 font-semibold text-ink">{fmt1.format(share)}%</span>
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
