import type { PlannerRow } from "./forecast";
import { weekLabel } from "./mockData";

/** Quote anything that could break a cell; double up embedded quotes. */
function cell(value: string | number): string {
  const text = String(value);
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

const HEADERS = [
  "SKU",
  "Format",
  "Stock on hand",
  "Days of cover",
  "Forecast demand next 3 weeks",
  "Recommended production",
  "Status",
  "Rate of sale",
  "Active stockists",
  "Earliest best-before",
];

export function plannerToCsv(rows: PlannerRow[], statusLabel: (row: PlannerRow) => string): string {
  const lines = [HEADERS.map(cell).join(",")];
  for (const row of rows) {
    lines.push(
      [
        row.name,
        row.format,
        row.stock,
        Number.isFinite(row.daysOfCover) ? Math.round(row.daysOfCover) : "",
        row.demand3Weeks,
        row.recommendedProduction,
        statusLabel(row),
        row.rateOfSale.toFixed(2),
        row.stockists,
        weekLabel(row.bestBefore),
      ]
        .map(cell)
        .join(","),
    );
  }
  return lines.join("\n");
}

/** Hand the browser a file. Object URL is revoked once the click is dispatched. */
export function downloadCsv(filename: string, csv: string): void {
  const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
