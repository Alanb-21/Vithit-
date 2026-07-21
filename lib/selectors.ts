// Single place where filters + scenario turn raw series into the figures every
// section renders. Planner, alerts and the assistant all read from here, so
// they can never disagree with each other.

import {
  forecast,
  sortByUrgency,
  statusFor,
  sumUnits,
  windowUnits,
  type PlannerRow,
  type Scenario,
} from "./forecast";
import {
  bestBeforeFor,
  daysToBestBefore,
  HISTORY_WEEKS,
  seasonalIndexAt,
  SERIES,
  SKUS,
  type Series,
} from "./mockData";

export const ALL_MARKETS = "All markets";

export const PERIODS = [8, 13, 26] as const;
export type Period = (typeof PERIODS)[number];

export interface Filters {
  market: string;
  /** Empty means every channel. */
  channels: string[];
  period: Period;
}

export const LAST_WEEK = HISTORY_WEEKS - 1;

export function scopedSeries(filters: Filters): Series[] {
  return SERIES.filter(
    (s) =>
      (filters.market === ALL_MARKETS || s.market === filters.market) &&
      (filters.channels.length === 0 || filters.channels.includes(s.channel)),
  );
}

/** Units and stockists summed week-by-week across a set of series. */
export function aggregate(series: Series[]): { units: number[]; stockists: number[] } {
  const stockists = new Array<number>(HISTORY_WEEKS).fill(0);
  for (const s of series) {
    for (let i = 0; i < HISTORY_WEEKS; i++) stockists[i] += s.stockistsWeekly[i];
  }
  return { units: sumUnits(series), stockists };
}

/**
 * Mean units per store per week across `weeks` ending at (and including) `end`,
 * with each week divided by its seasonal index. Without deseasonalising, a
 * comparison against four weeks ago in May–July just measures the summer climb
 * and every SKU looks like it is accelerating.
 */
function meanRateOfSale(
  units: number[],
  stockists: number[],
  end: number,
  weeks: number,
): number {
  let sold = 0;
  let doors = 0;
  for (let i = Math.max(0, end - weeks + 1); i <= end; i++) {
    sold += units[i] / seasonalIndexAt(i);
    doors += stockists[i];
  }
  return doors === 0 ? 0 : sold / doors;
}

export function buildPlannerRows(
  series: Series[],
  period: Period,
  scenario: Scenario,
): PlannerRow[] {
  const rows: PlannerRow[] = [];
  for (const sku of SKUS) {
    const own = series.filter((s) => s.sku === sku.id);
    if (own.length === 0) continue;

    const { units, stockists } = aggregate(own);
    const windowed = windowUnits(units, period);
    const { nextWeek, next3Weeks, accuracy } = forecast(
      windowed.units,
      windowed.startWeek,
      scenario,
    );
    const stock = own.reduce((sum, s) => sum + s.stock, 0);
    const daysOfCover = nextWeek > 0 ? stock / (nextWeek / 7) : Infinity;

    // Rate of sale over the last four weeks against the four before them —
    // a door count that grows faster than volume shows up here as a decline.
    const recent = meanRateOfSale(units, stockists, LAST_WEEK, 4);
    const earlier = meanRateOfSale(units, stockists, LAST_WEEK - 4, 4);

    rows.push({
      sku: sku.id,
      name: sku.name,
      format: sku.format,
      stock,
      daysOfCover,
      demand3Weeks: next3Weeks,
      recommendedProduction: Math.max(0, Math.round(next3Weeks + nextWeek - stock)),
      status: statusFor(daysOfCover),
      rateOfSale: stockists[LAST_WEEK] === 0 ? 0 : units[LAST_WEEK] / stockists[LAST_WEEK],
      rateOfSaleTrend: earlier === 0 ? 0 : ((recent - earlier) / earlier) * 100,
      accuracy,
      stockists: stockists[LAST_WEEK],
      bestBefore: bestBeforeFor(sku.id),
      daysToBestBefore: daysToBestBefore(sku.id),
    });
  }
  return sortByUrgency(rows);
}

export interface Kpis {
  unitsPeriod: number;
  unitsDelta: number;
  rateOfSale: number;
  rateOfSaleDelta: number;
  listings: number;
  listingsDelta: number;
  accuracy: number;
  accuracyDelta: number;
}

const pctChange = (now: number, before: number): number =>
  before === 0 ? 0 : ((now - before) / before) * 100;

/**
 * Accuracy is measured per SKU and then volume-weighted, because that is what
 * the planner is judged on. Scoring one big summed series instead would let
 * each SKU's noise cancel out and flatter the number.
 */
function weightedAccuracy(series: Series[], period: Period, upToWeek: number): number {
  let weighted = 0;
  let volume = 0;
  for (const sku of SKUS) {
    const own = series.filter((s) => s.sku === sku.id);
    if (own.length === 0) continue;
    const full = sumUnits(own).slice(0, upToWeek + 1);
    const windowed = windowUnits(full, period);
    if (windowed.units.length < 3) continue;
    const total = windowed.units.reduce((a, b) => a + b, 0);
    if (total === 0) continue;
    weighted += forecast(windowed.units, windowed.startWeek).accuracy * total;
    volume += total;
  }
  return volume === 0 ? 0 : weighted / volume;
}

export function buildKpis(series: Series[], period: Period): Kpis {
  if (series.length === 0) {
    return {
      unitsPeriod: 0, unitsDelta: 0, rateOfSale: 0, rateOfSaleDelta: 0,
      listings: 0, listingsDelta: 0, accuracy: 0, accuracyDelta: 0,
    };
  }
  const { units, stockists } = aggregate(series);

  // Units totalled across the selected period. The delta is week-on-week like
  // every other KPI — at a 26-week period there is no prior window to compare
  // against, so a period-on-period figure would silently read zero.
  const windowed = windowUnits(units, period);
  const unitsPeriod = windowed.units.reduce((a, b) => a + b, 0);

  const rosNow = stockists[LAST_WEEK] === 0 ? 0 : units[LAST_WEEK] / stockists[LAST_WEEK];
  const rosPrev =
    stockists[LAST_WEEK - 1] === 0 ? 0 : units[LAST_WEEK - 1] / stockists[LAST_WEEK - 1];

  return {
    unitsPeriod,
    unitsDelta: pctChange(units[LAST_WEEK], units[LAST_WEEK - 1]),
    rateOfSale: rosNow,
    rateOfSaleDelta: pctChange(rosNow, rosPrev),
    listings: stockists[LAST_WEEK],
    listingsDelta: pctChange(stockists[LAST_WEEK], stockists[LAST_WEEK - 1]),
    accuracy: weightedAccuracy(series, period, LAST_WEEK),
    accuracyDelta: pctChange(
      weightedAccuracy(series, period, LAST_WEEK),
      weightedAccuracy(series, period, LAST_WEEK - 1),
    ),
  };
}

export interface MarketStat {
  name: string;
  units: number;
  share: number;
  /** Deseasonalised units per week gained or lost, as a % of current volume. */
  growth: number;
}

/** Market standings are always global — the point is to compare them. */
export function buildMarketStats(channels: string[], period: Period): MarketStat[] {
  const markets = [...new Set(SERIES.map((s) => s.market))];
  const stats = markets.map((name) => {
    const own = SERIES.filter(
      (s) => s.market === name && (channels.length === 0 || channels.includes(s.channel)),
    );
    const units = sumUnits(own);
    const windowed = windowUnits(units, period);
    const { trendPerWeek } = forecast(windowed.units, windowed.startWeek);
    const latest = units[LAST_WEEK];
    return {
      name,
      units: latest,
      share: 0,
      growth: latest === 0 ? 0 : (trendPerWeek / latest) * 100,
    };
  });
  const total = stats.reduce((sum, m) => sum + m.units, 0);
  return stats
    .map((m) => ({ ...m, share: total === 0 ? 0 : (m.units / total) * 100 }))
    .sort((a, b) => b.units - a.units);
}

export interface ChannelStat {
  channel: string;
  units: number;
  share: number;
}

export function buildChannelStats(series: Series[]): ChannelStat[] {
  const channels = [...new Set(SERIES.map((s) => s.channel))];
  const stats = channels.map((channel) => ({
    channel,
    units: series
      .filter((s) => s.channel === channel)
      .reduce((sum, s) => sum + s.units[LAST_WEEK], 0),
    share: 0,
  }));
  const total = stats.reduce((sum, c) => sum + c.units, 0);
  return stats
    .map((c) => ({ ...c, share: total === 0 ? 0 : (c.units / total) * 100 }))
    .sort((a, b) => b.units - a.units);
}
