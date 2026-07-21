// Alerts are derived, never authored. Every one of these is a threshold read
// off the planner rows, so the feed moves when the data or scenario moves.

import type { PlannerRow } from "./forecast";
import { EXPIRY_SOON_DAYS, weekLabel } from "./mockData";

export type AlertKind = "stockout" | "overstock" | "velocity" | "accuracy" | "expiry";
export type AlertLevel = "red" | "amber" | "blue";

export interface Alert {
  id: string;
  kind: AlertKind;
  level: AlertLevel;
  sku: string;
  title: string;
  detail: string;
}

/** Rate of sale falling faster than this over four weeks is worth a flag. */
const VELOCITY_DROP_PCT = -3;
/** Below this the fit is drifting from what actually happened. */
const ACCURACY_FLOOR = 96;

const round = (n: number): string => Math.round(n).toLocaleString("en-IE");

export function buildAlerts(rows: PlannerRow[]): Alert[] {
  const alerts: Alert[] = [];

  for (const row of rows) {
    if (row.status === "red") {
      alerts.push({
        id: `stockout-${row.sku}`,
        kind: "stockout",
        level: "red",
        sku: row.sku,
        title: `${row.name} at stockout risk`,
        detail: `${Math.round(row.daysOfCover)} days of cover left. Produce ${round(
          row.recommendedProduction,
        )} units to hold three weeks plus safety stock.`,
      });
    }

    if (row.status === "blue") {
      alerts.push({
        id: `overstock-${row.sku}`,
        kind: "overstock",
        level: "blue",
        sku: row.sku,
        title: `${row.name} overstocked`,
        detail: `${round(row.stock)} units on hand, ${Math.round(
          row.daysOfCover,
        )} days of cover. Demand over the next three weeks is only ${round(row.demand3Weeks)}.`,
      });
    }

    if (row.rateOfSaleTrend < VELOCITY_DROP_PCT) {
      alerts.push({
        id: `velocity-${row.sku}`,
        kind: "velocity",
        level: "amber",
        sku: row.sku,
        title: `${row.name} losing rate of sale`,
        detail: `Down ${Math.abs(row.rateOfSaleTrend).toFixed(1)}% per store over four weeks across ${round(
          row.stockists,
        )} stockists. Volume can still grow while each door sells less.`,
      });
    }

    if (row.daysToBestBefore <= EXPIRY_SOON_DAYS) {
      alerts.push({
        id: `expiry-${row.sku}`,
        kind: "expiry",
        level: row.daysToBestBefore <= 14 ? "red" : "amber",
        sku: row.sku,
        title: `${row.name} nearing best-before`,
        detail: `Earliest on-hand batch is best before ${weekLabel(row.bestBefore)}, ${row.daysToBestBefore} days out, against ${Math.round(
          row.daysOfCover,
        )} days of cover. Rotate or discount it before it dates.`,
      });
    }

    if (row.accuracy < ACCURACY_FLOOR) {
      alerts.push({
        id: `accuracy-${row.sku}`,
        kind: "accuracy",
        level: "amber",
        sku: row.sku,
        title: `${row.name} forecast accuracy dipping`,
        detail: `Fit is running at ${row.accuracy.toFixed(
          1,
        )}%. Recent weeks are further from trend than usual.`,
      });
    }
  }

  const severity: Record<AlertLevel, number> = { red: 0, amber: 1, blue: 2 };
  return alerts.sort((a, b) => severity[a.level] - severity[b.level]);
}
