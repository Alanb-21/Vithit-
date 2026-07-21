import { EXPIRY_SOON_DAYS, weekLabel } from "@/lib/mockData";
import { cn } from "@/lib/cn";

/**
 * Best-before flag for the earliest on-hand batch. Only renders when the stock
 * is close enough to date to matter (FEFO: rotate or discount before it ages
 * out). Under two weeks reads red, otherwise amber.
 */
export function ExpiryFlag({
  bestBefore,
  days,
  className,
}: {
  bestBefore: string;
  days: number;
  className?: string;
}) {
  if (days > EXPIRY_SOON_DAYS) return null;
  const urgent = days <= 14;
  return (
    <span
      className={cn(
        "tnum inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold",
        urgent ? "bg-red/10 text-red" : "bg-amber/10 text-amber",
        className,
      )}
      title={`Earliest batch best before ${weekLabel(bestBefore)}`}
    >
      <svg viewBox="0 0 24 24" className="h-3 w-3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </svg>
      BBE {weekLabel(bestBefore)} · {days}d
    </span>
  );
}
