// Explainable forecasting: deseasonalise, fit a straight line, reseasonalise.
// No ML, no black box — every number here can be defended in a meeting.

import { FORECAST_WEEKS, HISTORY_WEEKS, monthAt, seasonalIndexAt } from "./mockData";

/** Months the heatwave scenario lifts: June, July, August. */
export const HEATWAVE_MONTHS = [5, 6, 7];
export const HEATWAVE_UPLIFT = 1.18;

export interface Scenario {
  heatwave: boolean;
  /** Blanket demand shift applied to projections, e.g. 0.1 for +10%. */
  demandDelta: number;
}

export const NO_SCENARIO: Scenario = { heatwave: false, demandDelta: 0 };

export const isScenarioActive = (s: Scenario): boolean =>
  s.heatwave || s.demandDelta !== 0;

/**
 * How much the scenario moves a given week away from the baseline. Applied to
 * projections only — the recorded past is not up for negotiation.
 */
function scenarioMultiplier(absoluteWeek: number, scenario: Scenario): number {
  const heat =
    scenario.heatwave && HEATWAVE_MONTHS.includes(monthAt(absoluteWeek))
      ? HEATWAVE_UPLIFT
      : 1;
  return heat * (1 + scenario.demandDelta);
}

export interface ForecastPoint {
  /** Index into ALL_WEEKS. */
  weekIndex: number;
  /** Recorded units. Null for projected weeks. */
  actual: number | null;
  /** Projected units. Null for history, except the seam week. */
  forecast: number | null;
  lower: number | null;
  upper: number | null;
}

export interface ForecastResult {
  points: ForecastPoint[];
  /** 100 − MAPE of the fitted history, in percent. Scenario-independent. */
  accuracy: number;
  /** Projected units for the first week ahead. */
  nextWeek: number;
  /** Projected units for the next three weeks combined. */
  next3Weeks: number;
  /** Deseasonalised units gained (or lost) per week across the fitted window. */
  trendPerWeek: number;
}

/** z for an 80% two-sided interval. */
const Z_80 = 1.28;

/** Least-squares fit of y against its own index. Returns y = intercept + slope·i. */
function fitLine(y: number[]): { intercept: number; slope: number } {
  const n = y.length;
  const meanX = (n - 1) / 2;
  const meanY = y.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (i - meanX) * (y[i] - meanY);
    den += (i - meanX) ** 2;
  }
  const slope = den === 0 ? 0 : num / den;
  return { intercept: meanY - slope * meanX, slope };
}

/**
 * Project `FORECAST_WEEKS` beyond a history of weekly units.
 *
 * 1. Divide each week by its month's seasonal index.
 * 2. Fit a linear trend through the deseasonalised series.
 * 3. Project ahead, re-apply the seasonal index, then apply the scenario.
 * 4. Band = ±1.28σ of the fitted residuals, widened by √(1 + weeksAhead/10).
 *
 * @param units      Weekly units, oldest first.
 * @param startWeek  Index into ALL_WEEKS that `units[0]` corresponds to, so the
 *                   right seasonal index is used when the period is windowed.
 */
export function forecast(
  units: number[],
  startWeek = 0,
  scenario: Scenario = NO_SCENARIO,
): ForecastResult {
  const n = units.length;
  const absolute = (i: number) => startWeek + i;

  if (n === 0) {
    return { points: [], accuracy: 0, nextWeek: 0, next3Weeks: 0, trendPerWeek: 0 };
  }

  const deseasonalised = units.map((u, i) => u / seasonalIndexAt(absolute(i)));
  const { intercept, slope } = fitLine(deseasonalised);
  const fittedAt = (i: number) => (intercept + slope * i) * seasonalIndexAt(absolute(i));

  // Residual spread of the fit against the history it was fitted on.
  let sumSqResiduals = 0;
  let sumAbsPctError = 0;
  for (let i = 0; i < n; i++) {
    const fitted = fittedAt(i);
    sumSqResiduals += (units[i] - fitted) ** 2;
    if (units[i] !== 0) sumAbsPctError += Math.abs((units[i] - fitted) / units[i]);
  }
  const sigma = Math.sqrt(sumSqResiduals / Math.max(1, n - 2));
  const mape = (sumAbsPctError / n) * 100;

  const points: ForecastPoint[] = units.map((u, i) => ({
    weekIndex: absolute(i),
    actual: Math.round(u),
    forecast: null,
    lower: null,
    upper: null,
  }));

  // Seam: pin the projection to the last actual so the two lines meet.
  const last = points[n - 1];
  last.forecast = last.actual;
  last.lower = last.actual;
  last.upper = last.actual;

  for (let ahead = 1; ahead <= FORECAST_WEEKS; ahead++) {
    const i = n - 1 + ahead;
    const week = absolute(i);
    const mult = scenarioMultiplier(week, scenario);
    const value = Math.max(0, fittedAt(i) * mult);
    const band = Z_80 * sigma * Math.sqrt(1 + ahead / 10) * mult;
    points.push({
      weekIndex: week,
      actual: null,
      forecast: Math.round(value),
      lower: Math.round(Math.max(0, value - band)),
      upper: Math.round(value + band),
    });
  }

  const projected = points.slice(n).map((p) => p.forecast ?? 0);
  return {
    points,
    accuracy: Math.max(0, 100 - mape),
    nextWeek: projected[0],
    next3Weeks: projected.slice(0, 3).reduce((a, b) => a + b, 0),
    trendPerWeek: slope,
  };
}

export type PlannerStatus = "red" | "amber" | "green" | "blue";

export interface PlannerRow {
  sku: string;
  name: string;
  format: string;
  stock: number;
  daysOfCover: number;
  demand3Weeks: number;
  recommendedProduction: number;
  status: PlannerStatus;
  /** Units per store per week, latest recorded week. */
  rateOfSale: number;
  /** Change in rate of sale against four weeks earlier, as a percentage. */
  rateOfSaleTrend: number;
  accuracy: number;
  stockists: number;
  /** ISO best-before of the earliest on-hand batch (FEFO). */
  bestBefore: string;
  /** Days from "today" to that best-before. */
  daysToBestBefore: number;
}

export const STATUS_LABEL: Record<PlannerStatus, string> = {
  red: "Critical",
  amber: "Watch",
  green: "Healthy",
  blue: "Overstock",
};

export function statusFor(daysOfCover: number): PlannerStatus {
  if (daysOfCover < 7) return "red";
  if (daysOfCover <= 21) return "amber";
  if (daysOfCover > 60) return "blue";
  return "green";
}

/** Red first, then amber, green, blue — worst cover at the top of each band. */
const STATUS_ORDER: Record<PlannerStatus, number> = { red: 0, amber: 1, green: 2, blue: 3 };

export function sortByUrgency(rows: PlannerRow[]): PlannerRow[] {
  return [...rows].sort(
    (a, b) => STATUS_ORDER[a.status] - STATUS_ORDER[b.status] || a.daysOfCover - b.daysOfCover,
  );
}

/** Sum matching series week-by-week into one HISTORY_WEEKS-long vector. */
export function sumUnits(rows: { units: number[] }[]): number[] {
  const total = new Array<number>(HISTORY_WEEKS).fill(0);
  for (const row of rows) {
    for (let i = 0; i < HISTORY_WEEKS; i++) total[i] += row.units[i];
  }
  return total;
}

/** The most recent `period` weeks, and the ALL_WEEKS index they start at. */
export function windowUnits(units: number[], period: number): { units: number[]; startWeek: number } {
  const startWeek = Math.max(0, HISTORY_WEEKS - period);
  return { units: units.slice(startWeek), startWeek };
}
