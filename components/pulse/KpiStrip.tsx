import type { Kpis, Period } from "@/lib/selectors";
import { Card, Delta, fmt, fmt1, Skeleton } from "./ui";

function Kpi({
  label,
  value,
  delta,
  deltaSuffix,
  hint,
}: {
  label: string;
  value: string;
  delta: number;
  deltaSuffix: string;
  hint: string;
}) {
  return (
    <Card>
      <p className="text-xs font-medium text-muted">{label}</p>
      {/* Sized to hold a 7-figure unit count inside a quarter-width card while
          the assistant is docked, which is the tightest this ever gets. */}
      <p className="tnum mt-2 text-2xl font-bold tracking-tight text-ink">{value}</p>
      <Delta pct={delta} suffix={deltaSuffix} />
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </Card>
  );
}

export function KpiStripSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {[0, 1, 2, 3].map((i) => (
        <Card key={i}>
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-3 h-8 w-32" />
          <Skeleton className="mt-3 h-3 w-28" />
          <Skeleton className="mt-2 h-3 w-36" />
        </Card>
      ))}
    </div>
  );
}

export function KpiStrip({ kpis, period }: { kpis: Kpis; period: Period }) {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <Kpi
        label="Units sold"
        value={fmt.format(Math.round(kpis.unitsPeriod))}
        delta={kpis.unitsDelta}
        deltaSuffix="vs last week"
        hint={`Total across the last ${period} weeks`}
      />
      <Kpi
        label="Rate of sale"
        value={fmt1.format(kpis.rateOfSale)}
        delta={kpis.rateOfSaleDelta}
        deltaSuffix="vs last week"
        hint="Units per store per week"
      />
      <Kpi
        label="Active listings"
        value={fmt.format(kpis.listings)}
        delta={kpis.listingsDelta}
        deltaSuffix="vs last week"
        hint="Distribution points stocking"
      />
      <Kpi
        label="Forecast accuracy"
        value={`${fmt1.format(kpis.accuracy)}%`}
        delta={kpis.accuracyDelta}
        deltaSuffix="vs last week"
        hint="100 − MAPE, volume-weighted by SKU"
      />
    </div>
  );
}
