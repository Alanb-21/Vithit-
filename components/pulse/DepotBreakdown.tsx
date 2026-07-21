"use client";

import { RDCS } from "@/lib/rdc";
import { Card, fmt, fmt1, SectionTitle } from "./ui";

/** OTIF below target reads amber, well below reads red. */
function otifTone(otif: number): string {
  if (otif < 95) return "text-red";
  if (otif < 97) return "text-amber";
  return "text-ok";
}

const HEAD = "px-3 py-2 text-xs font-medium text-muted";
// No text colour here: cells set their own so the OTIF tone class isn't
// overridden by a hardcoded text-ink.
const CELL = "px-3 py-3 text-sm";

/**
 * Ship-to-depot roster: pallet volume into each grocery RDC, cover held there,
 * delivery performance and the next booked inbound slot. Deliberately a table,
 * not another bar chart - the channel breakdown already owns the bar treatment,
 * so this reads as a logistics ledger instead of repeating the same visual.
 */
export function DepotBreakdown() {
  const totalCases = RDCS.reduce((sum, r) => sum + r.casesWeek, 0);

  return (
    <Card>
      <SectionTitle
        title="Retail distribution centres"
        hint={`${fmt.format(totalCases)} cases dispatched into ${RDCS.length} grocery RDCs, latest week`}
      />

      {/* Stacked on mobile */}
      <ul className="space-y-2 md:hidden">
        {RDCS.map((rdc) => (
          <li key={rdc.id} className="rounded-lg border border-border p-3">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-semibold text-ink">{rdc.operator}</p>
                <p className="mt-0.5 text-xs text-muted">{rdc.location}</p>
              </div>
              <p className="tnum shrink-0 text-sm font-semibold text-ink">{fmt.format(rdc.casesWeek)} cs</p>
            </div>
            <dl className="mt-3 grid grid-cols-3 gap-2">
              <div>
                <dt className="text-[11px] text-muted">Cover</dt>
                <dd className="tnum text-sm font-semibold text-ink">{rdc.coverDays}d</dd>
              </div>
              <div>
                <dt className="text-[11px] text-muted">Next slot</dt>
                <dd className="text-sm font-semibold text-ink">{rdc.nextSlot}</dd>
              </div>
              <div>
                <dt className="text-[11px] text-muted">OTIF</dt>
                <dd className={`tnum text-sm font-semibold ${otifTone(rdc.otif)}`}>{fmt1.format(rdc.otif)}%</dd>
              </div>
            </dl>
          </li>
        ))}
      </ul>

      <table className="hidden w-full border-collapse md:table">
        <thead>
          <tr className="border-b border-border text-left">
            <th className={HEAD}>RDC</th>
            <th className={HEAD}>Banners</th>
            <th className={`${HEAD} text-right`}>Cases / wk</th>
            <th className={`${HEAD} text-right`}>Cover</th>
            <th className={`${HEAD} text-right`}>Next slot</th>
            <th className={`${HEAD} text-right`}>OTIF</th>
          </tr>
        </thead>
        <tbody>
          {RDCS.map((rdc) => (
            <tr key={rdc.id} className="border-b border-border last:border-0">
              <td className={`${CELL} text-ink`}>
                <span className="block font-semibold">{rdc.operator}</span>
                <span className="block text-xs text-muted">{rdc.location}</span>
              </td>
              <td className={`${CELL} text-muted`}>{rdc.banners}</td>
              <td className={`tnum ${CELL} text-right font-semibold text-ink`}>{fmt.format(rdc.casesWeek)}</td>
              <td className={`tnum ${CELL} text-right text-ink`}>{rdc.coverDays}d</td>
              <td className={`${CELL} text-right text-ink`}>{rdc.nextSlot}</td>
              <td className={`tnum ${CELL} text-right font-semibold ${otifTone(rdc.otif)}`}>{fmt1.format(rdc.otif)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
