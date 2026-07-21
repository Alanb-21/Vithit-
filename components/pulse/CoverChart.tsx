import type { PlannerRow, PlannerStatus } from "@/lib/forecast";
import { fmt1 } from "./ui";

// Bars share the status palette so height (weeks of cover) and colour (status)
// tell the same story. Ported from the sister demo's cover-distribution chart.
const BAR_COLOR: Record<PlannerStatus, string> = {
  red: "var(--color-red)",
  amber: "var(--color-amber)",
  green: "var(--color-ok)",
  blue: "var(--color-blue)",
};

/** Weeks of cover per SKU as vertical bars. Rows arrive worst-cover first. */
export function CoverChart({ rows, height = 150 }: { rows: PlannerRow[]; height?: number }) {
  const weeks = rows.map((r) => ({
    sku: r.sku,
    label: r.name,
    status: r.status,
    // Overstock cover can be huge; cap the plotted value so one SKU does not
    // flatten the rest. The real figure still reads off the label on top.
    value: Number.isFinite(r.daysOfCover) ? r.daysOfCover / 7 : 16,
  }));
  if (weeks.length === 0) return null;

  const plotMax = Math.min(12, Math.max(...weeks.map((w) => w.value), 1));
  const barMax = height - 22;

  return (
    <div className="w-full overflow-x-auto">
      <div className="min-w-[360px]">
        <div className="flex items-end gap-2.5" style={{ height }}>
          {weeks.map((w) => (
            <div key={w.sku} className="flex min-w-0 flex-1 flex-col items-center justify-end gap-1.5">
              <span className="tnum text-[11px] leading-none text-muted">{fmt1.format(w.value)}w</span>
              <div
                className="w-full max-w-[42px] rounded-t-[3px]"
                style={{
                  height: Math.max(2, (Math.min(w.value, plotMax) / plotMax) * barMax),
                  background: BAR_COLOR[w.status],
                }}
              />
            </div>
          ))}
        </div>
        <div className="mt-2.5 flex gap-2.5 border-t border-border pt-2.5">
          {weeks.map((w) => (
            <span
              key={w.sku}
              title={w.label}
              className="min-w-0 flex-1 truncate text-center text-[10px] uppercase tracking-wide text-muted"
            >
              {w.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
