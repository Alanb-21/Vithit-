"use client";

import { RDCS } from "@/lib/rdc";
import { Card, fmt, fmt1, SectionTitle } from "./ui";

/** OTIF below target reads amber, well below reads red. */
function otifTone(otif: number): string {
  if (otif < 95) return "text-red";
  if (otif < 97) return "text-amber";
  return "text-ok";
}

/**
 * Ship-to-depot view: pallet volume into each grocery RDC, the cover held there,
 * delivery performance and the next booked inbound slot. This is the distribution
 * model VITHIT actually runs - book a slot, fan out from the RDC to the banner's
 * stores - so it sits alongside the channel and market breakdowns.
 */
export function DepotBreakdown() {
  const totalCases = RDCS.reduce((sum, r) => sum + r.casesWeek, 0);
  const widest = Math.max(...RDCS.map((r) => r.casesWeek));

  return (
    <Card>
      <SectionTitle
        title="Retail distribution centres"
        hint={`${fmt.format(totalCases)} cases dispatched into ${RDCS.length} grocery RDCs, latest week`}
      />
      <ul className="space-y-3">
        {RDCS.map((rdc) => (
          <li key={rdc.id} className="rounded-lg border border-border p-3">
            <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">
                  {rdc.operator}
                  <span className="ml-2 font-normal text-muted">{rdc.name}</span>
                </p>
                <p className="mt-0.5 text-xs text-muted">
                  {rdc.location} · {rdc.banners}
                </p>
              </div>
              <div className="text-right">
                <p className="tnum text-sm font-semibold text-ink">{fmt.format(rdc.casesWeek)} cs</p>
                <p className="tnum text-xs text-muted">{rdc.coverDays}d cover at depot</p>
              </div>
            </div>

            <div className="mt-2.5 h-2 w-full overflow-hidden rounded-full bg-bg">
              <div
                className="h-full rounded-full bg-accent"
                style={{ width: `${widest === 0 ? 0 : (rdc.casesWeek / widest) * 100}%` }}
              />
            </div>

            <div className="mt-2 flex items-center justify-between text-xs">
              <span className="text-muted">
                Next inbound slot <span className="font-semibold text-ink">{rdc.nextSlot}</span>
              </span>
              <span className={`tnum font-semibold ${otifTone(rdc.otif)}`}>
                {fmt1.format(rdc.otif)}% OTIF
              </span>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
