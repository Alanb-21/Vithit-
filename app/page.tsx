"use client";

import { useEffect, useMemo, useState } from "react";
import { buildAlerts } from "@/lib/alerts";
import { cn } from "@/lib/cn";
import { FORECAST_WEEKS } from "@/lib/mockData";
import { NO_SCENARIO, windowUnits, type Scenario } from "@/lib/forecast";
import {
  aggregate,
  ALL_MARKETS,
  buildChannelStats,
  buildKpis,
  buildMarketStats,
  buildPlannerRows,
  scopedSeries,
  type Filters,
} from "@/lib/selectors";
import { ChatFab, ChatPanel } from "@/components/pulse/ChatPanel";
import { CommandPalette } from "@/components/pulse/CommandPalette";
import { DepotBreakdown } from "@/components/pulse/DepotBreakdown";
import { Distribution, DistributionSkeleton } from "@/components/pulse/Distribution";
import { Overview } from "@/components/pulse/Overview";
import { ErrorBoundary } from "@/components/pulse/ErrorBoundary";
import { ForecastChart, ForecastSkeleton } from "@/components/pulse/ForecastChart";
import { KpiStrip, KpiStripSkeleton } from "@/components/pulse/KpiStrip";
import { Planner, PlannerSkeleton } from "@/components/pulse/Planner";
import { ScenarioPanel } from "@/components/pulse/Scenario";
import { DistributionSummary, PlannerSummary } from "@/components/pulse/ViewSummaries";
import { Toaster } from "@/components/pulse/motion";
import { SkuDrawer } from "@/components/pulse/SkuDrawer";
import { BottomTabs, Sidebar } from "@/components/pulse/Sidebar";
import { Topbar } from "@/components/pulse/Topbar";
import type { NavId, View } from "@/components/pulse/nav";

const VIEW_TITLE: Record<View, string> = {
  overview: "Overview",
  forecast: "Forecast",
  planner: "Production & stock",
  distribution: "Distribution",
};

export default function Page() {
  const [view, setView] = useState<View>("overview");
  const [filters, setFilters] = useState<Filters>({
    market: "Ireland",
    channels: [],
    period: 26,
  });
  const [sku, setSku] = useState("boost");
  const [scenario, setScenario] = useState<Scenario>(NO_SCENARIO);
  const [drawerSku, setDrawerSku] = useState<string | null>(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [ready, setReady] = useState(false);

  // ponytail: the data is synchronous, so this is a staged first paint purely
  // to show the loading state. Delete it if a real fetch ever lands here.
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 550);
    return () => clearTimeout(t);
  }, []);

  const scoped = useMemo(() => scopedSeries(filters), [filters]);

  const rows = useMemo(
    () => buildPlannerRows(scoped, filters.period, scenario),
    [scoped, filters.period, scenario],
  );

  // Baseline rows exist only so the scenario panel can quantify its own effect.
  const baselineRows = useMemo(
    () => buildPlannerRows(scoped, filters.period, NO_SCENARIO),
    [scoped, filters.period],
  );

  const alerts = useMemo(() => buildAlerts(rows), [rows]);
  const kpis = useMemo(() => buildKpis(scoped, filters.period), [scoped, filters.period]);
  const markets = useMemo(
    () => buildMarketStats(filters.channels, filters.period),
    [filters.channels, filters.period],
  );
  const channelStats = useMemo(() => buildChannelStats(scoped), [scoped]);

  const chart = useMemo(() => {
    const own = scoped.filter((s) => s.sku === sku);
    return windowUnits(aggregate(own).units, filters.period);
  }, [scoped, sku, filters.period]);

  // Total demand across the current selection, for the Overview sparkline.
  const trend = useMemo(
    () => windowUnits(aggregate(scoped).units, filters.period).units,
    [scoped, filters.period],
  );

  const visibleRows = useMemo(() => {
    const query = search.trim().toLowerCase();
    return query ? rows.filter((r) => r.name.toLowerCase().includes(query)) : rows;
  }, [rows, search]);

  const sum = (list: { demand3Weeks: number; recommendedProduction: number }[], key: "demand3Weeks" | "recommendedProduction") =>
    list.reduce((total, r) => total + r[key], 0);

  const drawerRow = rows.find((r) => r.sku === drawerSku) ?? null;
  const drawerUnits = useMemo(() => {
    if (!drawerRow) return null;
    const own = scoped.filter((s) => s.sku === drawerRow.sku);
    return windowUnits(aggregate(own).units, filters.period);
  }, [drawerRow, scoped, filters.period]);

  const openSku = (id: string) => {
    setDrawerSku(id);
    setChatOpen(false);
  };

  const onNav = (id: NavId) => {
    if (id === "ask") {
      setChatOpen(true);
      return;
    }
    setView(id);
  };

  const scopeLabel = `${filters.market}-${filters.period}w`;

  // Overview is a condensed summary (its own component); the other views own the
  // full modules. Nothing renders a full module on more than one tab, so the app
  // no longer repeats whole sections.
  const isOverview = view === "overview";
  const showKpis = view === "forecast";
  const showPlannerSummary = view === "planner";
  const showDistributionSummary = view === "distribution";
  const showScenario = view === "forecast" || view === "planner";
  const showForecast = view === "forecast";
  const showPlanner = view === "planner";
  const showDistribution = view === "distribution";

  return (
    <div className="min-h-dvh">
      <Sidebar view={view} onSelect={onNav} />
      <BottomTabs view={view} onSelect={onNav} />
      <ChatFab onClick={() => setChatOpen(true)} />
      <Toaster />
      <CommandPalette onSelectView={setView} onOpenSku={openSku} />

      <ChatPanel
        open={chatOpen}
        onClose={() => setChatOpen(false)}
        onOpenSku={openSku}
        context={{ rows, markets, channels: channelStats, filters, scenario }}
      />

      <Topbar
        filters={filters}
        onFiltersChange={setFilters}
        search={search}
        onSearchChange={setSearch}
        alerts={alerts}
        onAlertSelect={openSku}
        onAskAi={() => setChatOpen(true)}
      />

      <main
        className={cn(
          "px-3 pb-28 pt-5 sm:px-4 md:pb-10 md:pl-20 lg:pl-64 lg:pr-6",
          chatOpen && "lg:pr-[25rem]",
        )}
      >
        <div className="mx-auto max-w-[1600px]">
          <div className="mb-5">
            <h1 className="text-xl font-bold tracking-tight text-ink sm:text-2xl">
              {VIEW_TITLE[view]}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {filters.market === ALL_MARKETS ? "All markets" : filters.market} ·{" "}
              {filters.channels.length === 0 ? "all channels" : `${filters.channels.length} channels`} ·
              last {filters.period} weeks
            </p>
          </div>

          <ErrorBoundary>
            <div className="space-y-4">
              {isOverview ? (
                ready ? (
                  <Overview
                    kpis={kpis}
                    alerts={alerts}
                    rows={rows}
                    channels={channelStats}
                    trend={trend}
                    onSelectView={setView}
                    onOpenSku={openSku}
                  />
                ) : (
                  <KpiStripSkeleton />
                )
              ) : null}

              {showKpis ? ready ? <KpiStrip kpis={kpis} period={filters.period} /> : <KpiStripSkeleton /> : null}

              {showPlannerSummary && ready ? <PlannerSummary rows={rows} /> : null}

              {showDistributionSummary && ready ? (
                <DistributionSummary
                  markets={markets}
                  channels={channelStats}
                  scopedMarket={filters.market}
                />
              ) : null}

              {showScenario && ready ? (
                <ScenarioPanel
                  scenario={scenario}
                  onChange={setScenario}
                  unitsDelta={sum(rows, "demand3Weeks") - sum(baselineRows, "demand3Weeks")}
                  productionDelta={
                    sum(rows, "recommendedProduction") - sum(baselineRows, "recommendedProduction")
                  }
                />
              ) : null}

              {showForecast ? (
                ready ? (
                  <ForecastChart
                    units={chart.units}
                    startWeek={chart.startWeek}
                    scenario={scenario}
                    sku={sku}
                    onSkuChange={setSku}
                    channels={filters.channels}
                    onChannelsChange={(channels) => setFilters({ ...filters, channels })}
                    projectedWeeks={FORECAST_WEEKS}
                    periodWeeks={filters.period}
                  />
                ) : (
                  <ForecastSkeleton />
                )
              ) : null}

              {showPlanner ? (
                ready ? (
                  <Planner
                    rows={visibleRows}
                    onOpenSku={openSku}
                    scopeLabel={scopeLabel}
                    search={search}
                  />
                ) : (
                  <PlannerSkeleton />
                )
              ) : null}

              {showDistribution ? (
                ready ? (
                  <Distribution
                    channels={channelStats}
                    markets={markets}
                    market={filters.market}
                    onMarketChange={(market) => setFilters({ ...filters, market })}
                  />
                ) : (
                  <DistributionSkeleton />
                )
              ) : null}

              {view === "distribution" && ready ? <DepotBreakdown /> : null}
            </div>
          </ErrorBoundary>

          <footer className="mt-8 border-t border-border pt-5 text-xs text-muted">
            Demo concept · illustrative data · built by MTMN Digital
          </footer>
        </div>
      </main>

      {drawerRow && drawerUnits ? (
        <SkuDrawer
          row={drawerRow}
          series={scoped}
          units={drawerUnits.units}
          startWeek={drawerUnits.startWeek}
          scenario={scenario}
          onClose={() => setDrawerSku(null)}
        />
      ) : null}
    </div>
  );
}
