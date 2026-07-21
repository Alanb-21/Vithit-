"use client";

import type { Alert } from "@/lib/alerts";
import { cn } from "@/lib/cn";
import { Card, EmptyState, SectionTitle, Skeleton } from "./ui";

const LEVEL_DOT: Record<Alert["level"], string> = {
  red: "bg-red",
  amber: "bg-amber",
  blue: "bg-blue",
};

export function AlertsSkeleton() {
  return (
    <Card>
      <Skeleton className="h-3 w-20" />
      {[0, 1, 2].map((i) => (
        <Skeleton key={i} className="mt-3 h-14 w-full" />
      ))}
    </Card>
  );
}

export function AlertsFeed({
  alerts,
  onSelect,
}: {
  alerts: Alert[];
  onSelect: (sku: string) => void;
}) {
  return (
    <Card>
      <SectionTitle
        title="Alerts"
        hint={
          alerts.length === 0
            ? "Generated from the current selection"
            : `${alerts.length} need attention in this selection`
        }
      />
      {alerts.length === 0 ? (
        <EmptyState
          title="Nothing needs attention"
          hint="No stockout risk, overstock, near best-before, rate-of-sale decline or accuracy dip in the current selection."
        />
      ) : (
        <ul className="space-y-1">
          {alerts.map((alert) => (
            <li key={alert.id}>
              <button
                type="button"
                onClick={() => onSelect(alert.sku)}
                className="flex w-full gap-2.5 rounded-lg p-2.5 text-left transition-colors hover:bg-bg"
              >
                <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", LEVEL_DOT[alert.level])} />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-ink">{alert.title}</span>
                  <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                    {alert.detail}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
