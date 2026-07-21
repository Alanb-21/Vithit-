"use client";

import type { Alert } from "@/lib/alerts";
import { cn } from "@/lib/cn";
import { CHANNELS, MARKETS } from "@/lib/mockData";
import { ALL_MARKETS, PERIODS, type Filters, type Period } from "@/lib/selectors";
import { Wordmark } from "./nav";
import { ThemeToggle } from "./ThemeToggle";

const FIELD =
  "min-h-11 rounded-lg border border-border bg-surface px-3 text-sm font-medium text-ink transition-colors hover:border-accent";

const LEVEL_DOT: Record<Alert["level"], string> = {
  red: "bg-red",
  amber: "bg-amber",
  blue: "bg-blue",
};

/**
 * The channel picker and alert feed both use <details> so the browser handles
 * open/close and keyboard behaviour. ponytail: no click-outside dismissal —
 * swap in a listener if that becomes annoying in real use.
 */
export function Topbar({
  filters,
  onFiltersChange,
  search,
  onSearchChange,
  alerts,
  onAlertSelect,
  onAskAi,
}: {
  filters: Filters;
  onFiltersChange: (filters: Filters) => void;
  search: string;
  onSearchChange: (value: string) => void;
  alerts: Alert[];
  onAlertSelect: (sku: string) => void;
  onAskAi: () => void;
}) {
  const toggleChannel = (channel: string) =>
    onFiltersChange({
      ...filters,
      channels: filters.channels.includes(channel)
        ? filters.channels.filter((c) => c !== channel)
        : [...filters.channels, channel],
    });

  const channelLabel =
    filters.channels.length === 0
      ? "All channels"
      : filters.channels.length === 1
        ? filters.channels[0]
        : `${filters.channels.length} channels`;

  return (
    // Sticky rather than fixed so its height is its own business — the main
    // area never has to hardcode an offset that breaks when a control grows.
    <header className="sticky top-0 z-20 border-b border-border bg-surface md:pl-16 lg:pl-60">
      <div className="flex h-16 items-center gap-2 px-3 sm:px-4 lg:px-6">
        <span className="md:hidden">
          <Wordmark />
        </span>

        <label className="relative ml-auto hidden min-w-0 flex-1 md:block md:max-w-xs">
          <span className="sr-only">Search SKUs</span>
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search SKUs"
            className={cn(FIELD, "w-full font-normal placeholder:text-muted")}
          />
        </label>

        <span className="ml-auto md:ml-0">
          <ThemeToggle />
        </span>

        <details className="relative">
          <summary
            className={cn(
              FIELD,
              "flex cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden",
            )}
            aria-label={`Alerts, ${alerts.length} active`}
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75">
              <path d="M18 8a6 6 0 1 0-12 0c0 6-2 7-2 7h16s-2-1-2-7" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M10.5 20a2 2 0 0 0 3 0" strokeLinecap="round" />
            </svg>
            {alerts.length > 0 ? (
              <span className="tnum grid h-5 min-w-5 place-items-center rounded-full bg-red px-1 text-[11px] font-bold text-white">
                {alerts.length}
              </span>
            ) : null}
          </summary>
          <div className="absolute right-0 z-30 mt-2 max-h-[70vh] w-[min(22rem,calc(100vw-1.5rem))] overflow-y-auto rounded-xl border border-border bg-surface p-2 shadow-lg">
            <p className="px-2 py-2 text-xs font-semibold text-muted">
              {alerts.length === 0 ? "No alerts" : `${alerts.length} alerts`}
            </p>
            {alerts.length === 0 ? (
              <p className="px-2 pb-3 text-xs text-muted">
                Nothing needs attention in the current selection.
              </p>
            ) : (
              <ul>
                {alerts.map((alert) => (
                  <li key={alert.id}>
                    <button
                      type="button"
                      onClick={() => onAlertSelect(alert.sku)}
                      className="flex w-full gap-2.5 rounded-lg p-2 text-left transition-colors hover:bg-bg"
                    >
                      <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", LEVEL_DOT[alert.level])} />
                      <span>
                        <span className="block text-xs font-semibold text-ink">{alert.title}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-muted">
                          {alert.detail}
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </details>

        <button
          type="button"
          onClick={onAskAi}
          className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-accent px-3 text-sm font-medium text-white transition-colors hover:bg-accent/90"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="m12 3 1.8 4.9L19 9.7l-4.5 2.6L13.4 18 12 13.3 10.6 18 9.5 12.3 5 9.7l5.2-1.8z" />
          </svg>
          <span className="hidden sm:inline">Ask AI</span>
        </button>
      </div>

      {/* Filters get their own row so they never crowd the chrome on narrow screens. */}
      <div className="flex items-center gap-2 overflow-x-auto border-t border-border px-3 py-2 sm:px-4 lg:px-6">
        <label className="flex shrink-0 items-center gap-2">
          <span className="sr-only">Market</span>
          <select
            value={filters.market}
            onChange={(e) => onFiltersChange({ ...filters, market: e.target.value })}
            className={FIELD}
          >
            <option value={ALL_MARKETS}>{ALL_MARKETS}</option>
            {MARKETS.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>
        </label>

        <details className="relative shrink-0">
          <summary
            className={cn(
              FIELD,
              "flex cursor-pointer list-none items-center gap-2 [&::-webkit-details-marker]:hidden",
            )}
          >
            {channelLabel}
            <svg viewBox="0 0 24 24" className="h-4 w-4 text-muted" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m6 9 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </summary>
          <div className="absolute left-0 z-30 mt-2 w-64 rounded-xl border border-border bg-surface p-2 shadow-lg">
            {CHANNELS.map((channel) => (
              <label
                key={channel}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg px-2 text-sm text-ink transition-colors hover:bg-bg"
              >
                <input
                  type="checkbox"
                  checked={filters.channels.includes(channel)}
                  onChange={() => toggleChannel(channel)}
                  className="h-4 w-4 accent-accent"
                />
                {channel}
              </label>
            ))}
            <button
              type="button"
              onClick={() => onFiltersChange({ ...filters, channels: [] })}
              className="mt-1 flex min-h-11 w-full items-center rounded-lg px-2 text-sm font-medium text-muted transition-colors hover:bg-bg hover:text-ink"
            >
              Clear selection
            </button>
          </div>
        </details>

        <div
          role="group"
          aria-label="Period"
          className="flex shrink-0 items-center gap-1 rounded-lg border border-border bg-surface p-1"
        >
          {PERIODS.map((weeks) => (
            <button
              key={weeks}
              type="button"
              onClick={() => onFiltersChange({ ...filters, period: weeks as Period })}
              aria-pressed={filters.period === weeks}
              className={cn(
                "min-h-11 rounded-md px-3 text-xs font-semibold transition-colors",
                filters.period === weeks ? "bg-accent text-white" : "text-muted hover:text-ink",
              )}
            >
              {weeks}w
            </button>
          ))}
        </div>

        <label className="relative ml-auto shrink-0 md:hidden">
          <span className="sr-only">Search SKUs</span>
          <input
            type="search"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search"
            className={cn(FIELD, "w-32 font-normal placeholder:text-muted")}
          />
        </label>
      </div>
    </header>
  );
}
