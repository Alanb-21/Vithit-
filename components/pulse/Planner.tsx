"use client";

import { STATUS_LABEL, type PlannerRow } from "@/lib/forecast";
import { downloadCsv, plannerToCsv } from "@/lib/csv";
import { Button, Card, EmptyState, fmt, ProductThumb, SectionTitle, Skeleton, StatusPill } from "./ui";
import { CoverChart } from "./CoverChart";
import { ExpiryFlag } from "./ExpiryFlag";
import { toast } from "./motion";

const cover = (row: PlannerRow): string =>
  Number.isFinite(row.daysOfCover) ? String(Math.round(row.daysOfCover)) : "—";

const production = (row: PlannerRow): string =>
  row.recommendedProduction > 0 ? fmt.format(row.recommendedProduction) : "—";

export function PlannerSkeleton() {
  return (
    <Card>
      <Skeleton className="h-3 w-40" />
      {[0, 1, 2, 3, 4].map((i) => (
        <Skeleton key={i} className="mt-3 h-12 w-full" />
      ))}
    </Card>
  );
}

/** Label:value pairs — the shape the table collapses into below md. */
function MobileRow({ row, onOpen }: { row: PlannerRow; onOpen: () => void }) {
  const fields = [
    { label: "Stock on hand", value: fmt.format(row.stock) },
    { label: "Days of cover", value: cover(row) },
    { label: "Demand, next 3 wks", value: fmt.format(row.demand3Weeks) },
    { label: "Recommended production", value: production(row) },
  ];
  return (
    <li>
      <button
        type="button"
        onClick={onOpen}
        className="w-full rounded-lg border border-border p-3 text-left transition-colors hover:border-accent"
      >
        <span className="flex items-start justify-between gap-3">
          <span className="flex items-center gap-3">
            <ProductThumb sku={row.sku} name={row.name} />
            <span>
              <span className="block text-sm font-semibold text-ink">{row.name}</span>
              <span className="block text-xs text-muted">{row.format}</span>
            </span>
          </span>
          <span className="flex flex-col items-end gap-1">
            <StatusPill status={row.status} />
            <ExpiryFlag bestBefore={row.bestBefore} days={row.daysToBestBefore} />
          </span>
        </span>
        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2">
          {fields.map((field) => (
            <div key={field.label}>
              <dt className="text-[11px] text-muted">{field.label}</dt>
              <dd className="tnum text-sm font-semibold text-ink">{field.value}</dd>
            </div>
          ))}
        </dl>
      </button>
    </li>
  );
}

const HEAD = "px-3 py-2 text-xs font-medium text-muted";
const CELL = "tnum px-3 py-3 text-sm text-ink";

export function Planner({
  rows,
  onOpenSku,
  scopeLabel,
  search,
}: {
  rows: PlannerRow[];
  onOpenSku: (sku: string) => void;
  scopeLabel: string;
  search: string;
}) {
  const exportCsv = () => {
    downloadCsv(
      `vithit-pulse-planner-${scopeLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.csv`,
      plannerToCsv(rows, (row) => STATUS_LABEL[row.status]),
    );
    toast(`Exported ${rows.length} SKU${rows.length === 1 ? "" : "s"} to CSV`);
  };

  return (
    <Card>
      <SectionTitle
        title="Production & stock planner"
        hint="Cover assumes next week's projected run rate. Most urgent first."
      >
        <Button onClick={exportCsv} disabled={rows.length === 0}>
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
          </svg>
          Export planner
        </Button>
      </SectionTitle>

      {rows.length === 0 ? (
        <EmptyState
          title={search ? `No SKU matches "${search}"` : "No SKUs in this selection"}
          hint={
            search
              ? "Clear the search to see the full planner."
              : "The current market and channel filters return no stock to plan. Widen a filter to bring rows back."
          }
        />
      ) : (
        <>
          <div className="mb-5 rounded-lg border border-border p-4">
            <p className="mb-3 text-xs font-medium text-muted">Weeks of cover by SKU</p>
            <CoverChart rows={rows} />
          </div>

          <ul className="space-y-2 md:hidden">
            {rows.map((row) => (
              <MobileRow key={row.sku} row={row} onOpen={() => onOpenSku(row.sku)} />
            ))}
          </ul>

          <table className="hidden w-full border-collapse md:table">
            <thead>
              <tr className="border-b border-border text-left">
                <th className={HEAD}>SKU</th>
                <th className={`${HEAD} text-right`}>Stock on hand</th>
                <th className={`${HEAD} text-right`}>Days of cover</th>
                <th className={`${HEAD} text-right`}>Demand, next 3 wks</th>
                <th className={`${HEAD} text-right`}>Recommended production</th>
                <th className={`${HEAD} text-right`}>Status</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr
                  key={row.sku}
                  onClick={() => onOpenSku(row.sku)}
                  className="cursor-pointer border-b border-border transition-colors last:border-0 hover:bg-bg"
                >
                  <td className="px-3 py-3">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenSku(row.sku);
                      }}
                      className="flex items-center gap-3 text-left"
                    >
                      <ProductThumb sku={row.sku} name={row.name} />
                      <span>
                        <span className="block text-sm font-semibold text-ink">{row.name}</span>
                        <span className="mt-0.5 flex items-center gap-2">
                          <span className="text-xs text-muted">{row.format}</span>
                          <ExpiryFlag bestBefore={row.bestBefore} days={row.daysToBestBefore} />
                        </span>
                      </span>
                    </button>
                  </td>
                  <td className={`${CELL} text-right`}>{fmt.format(row.stock)}</td>
                  <td className={`${CELL} text-right font-semibold`}>{cover(row)}</td>
                  <td className={`${CELL} text-right`}>{fmt.format(row.demand3Weeks)}</td>
                  <td className={`${CELL} text-right font-semibold`}>{production(row)}</td>
                  <td className="px-3 py-3 text-right">
                    <StatusPill status={row.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </Card>
  );
}
