import Image from "next/image";
import { flavourColor, productImage } from "@/lib/brand";
import { cn } from "@/lib/cn";
import { STATUS_LABEL, type PlannerStatus } from "@/lib/forecast";

export const fmt = new Intl.NumberFormat("en-IE");

export const fmt1 = new Intl.NumberFormat("en-IE", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

/**
 * Card weights, so a view is not a stack of identical bordered boxes:
 * - default: the standard bordered panel (a real, self-contained module)
 * - hero:    the lead block of a view, larger and rounder, no border
 * - flush:   a secondary/preview block, tinted and borderless so it reads as
 *            a glance rather than another full module
 * - bare:    spacing only, for groups that should not look boxed at all
 */
export type CardVariant = "default" | "hero" | "flush" | "bare";

const CARD_VARIANT: Record<CardVariant, string> = {
  default: "rounded-xl border border-border bg-surface p-4 sm:p-5",
  hero: "rounded-2xl bg-surface p-5 sm:p-6 ring-1 ring-border",
  flush: "rounded-xl border border-border/60 bg-bg/50 p-4 sm:p-5",
  bare: "p-0",
};

export function Card({
  children,
  className,
  variant = "default",
}: {
  children: React.ReactNode;
  className?: string;
  variant?: CardVariant;
}) {
  return <section className={cn(CARD_VARIANT[variant], className)}>{children}</section>;
}

/** One figure. Single source for every "label / big number / sub" tile. */
export function StatTile({
  label,
  value,
  sub,
  accent,
  variant = "default",
}: {
  label: string;
  value: React.ReactNode;
  sub?: string;
  accent?: string;
  variant?: CardVariant;
}) {
  return (
    <Card variant={variant}>
      <p className="text-xs font-medium text-muted">{label}</p>
      <p className={cn("tnum mt-2 text-2xl font-bold tracking-tight", accent ?? "text-ink")}>{value}</p>
      {sub ? <p className="mt-1 text-xs text-muted">{sub}</p> : null}
    </Card>
  );
}

/**
 * N figures in ONE card, split by hairlines. Reads as a single headline band
 * rather than a row of identical tiles, so a view's hero looks distinct from
 * the bordered four-card strip used elsewhere.
 */
export function StatBand({
  items,
  variant = "hero",
}: {
  items: { label: string; value: React.ReactNode; sub?: string; accent?: string }[];
  variant?: CardVariant;
}) {
  return (
    <Card variant={variant}>
      <div className="grid grid-cols-2 gap-y-4 divide-border sm:flex sm:divide-x">
        {items.map((it, i) => (
          <div key={i} className="min-w-0 px-1 sm:flex-1 sm:px-6 sm:first:pl-0 sm:last:pr-0">
            <p className="text-xs font-medium text-muted">{it.label}</p>
            <p className={cn("tnum mt-1.5 text-2xl font-bold tracking-tight sm:text-3xl", it.accent ?? "text-ink")}>
              {it.value}
            </p>
            {it.sub ? <p className="mt-1 truncate text-xs text-muted">{it.sub}</p> : null}
          </div>
        ))}
      </div>
    </Card>
  );
}

/** Tiny trend line, no axes. Lets a preview hint at a chart without repeating it. */
export function Sparkline({
  data,
  height = 40,
  color = "var(--color-accent)",
}: {
  data: number[];
  height?: number;
  color?: string;
}) {
  if (data.length < 2) return null;
  const w = 140;
  const max = Math.max(...data);
  const min = Math.min(...data);
  const span = max - min || 1;
  const pts = data.map((d, i) => [(i / (data.length - 1)) * w, height - ((d - min) / span) * (height - 4) - 2]);
  const line = pts.map((p, i) => `${i ? "L" : "M"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${height}`} width="100%" height={height} preserveAspectRatio="none" className="block">
      <path d={`${line} L${w},${height} L0,${height} Z`} fill={color} opacity={0.12} />
      <path d={line} fill="none" stroke={color} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/** "Open planner" preview link that switches view. */
export function LinkButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group inline-flex items-center gap-1 text-xs font-semibold text-accent transition-colors hover:text-ink"
    >
      {label}
      <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 12h14M13 6l6 6-6 6" />
      </svg>
    </button>
  );
}

export function SectionTitle({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <h2 className="text-sm font-semibold tracking-tight text-ink">{title}</h2>
        {hint ? <p className="mt-0.5 text-xs text-muted">{hint}</p> : null}
      </div>
      {children}
    </div>
  );
}

/** Week-on-week change. Up is green, down is red, flat is muted. */
export function Delta({ pct, suffix }: { pct: number; suffix: string }) {
  const flat = Math.abs(pct) < 0.05;
  const up = pct > 0;
  return (
    <p className={cn("tnum mt-2 text-xs font-medium", flat ? "text-muted" : up ? "text-ok" : "text-red")}>
      <span aria-hidden>{flat ? "→" : up ? "↑" : "↓"}</span>{" "}
      <span className="sr-only">{flat ? "no change" : up ? "up" : "down"}</span>
      {fmt1.format(Math.abs(pct))}% <span className="text-muted">{suffix}</span>
    </p>
  );
}

const STATUS_STYLE: Record<PlannerStatus, string> = {
  red: "bg-red/10 text-red",
  amber: "bg-amber/10 text-amber",
  green: "bg-ok/10 text-ok",
  blue: "bg-blue/10 text-blue",
};

export function StatusPill({ status }: { status: PlannerStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-semibold",
        STATUS_STYLE[status],
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}

/** SKU identity colour as a small dot. */
export function FlavourDot({ sku, className }: { sku: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("inline-block h-2.5 w-2.5 shrink-0 rounded-full", className)}
      style={{ background: flavourColor(sku) }}
    />
  );
}

/**
 * Real pack-shot on a soft tile, or the flavour dot where no photo exists.
 * `next/image` keeps the harvested JPGs optimised without extra config.
 */
export function ProductThumb({
  sku,
  name,
  size = 40,
}: {
  sku: string;
  name: string;
  size?: number;
}) {
  const src = productImage(sku);
  return (
    <span
      className="grid shrink-0 place-items-center overflow-hidden rounded-lg border border-border bg-white"
      style={{ width: size, height: size }}
    >
      {src ? (
        <Image
          src={src}
          alt={name}
          width={size}
          height={size}
          className="h-full w-full object-contain p-1"
        />
      ) : (
        <FlavourDot sku={sku} className="h-3 w-3" />
      )}
    </span>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("skeleton rounded-lg", className)} aria-hidden />;
}

export function EmptyState({ title, hint }: { title: string; hint: string }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-lg border border-dashed border-border px-6 py-12 text-center">
      <p className="text-sm font-semibold text-ink">{title}</p>
      <p className="mt-1 max-w-sm text-xs text-muted">{hint}</p>
    </div>
  );
}

/** 44px minimum touch target, shared by every button in the chrome. */
export const TAP = "min-h-11 min-w-11";

export function Button({
  variant = "secondary",
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" }) {
  return (
    <button
      className={cn(
        "inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-3 text-sm font-medium transition-colors",
        variant === "primary"
          ? "bg-accent text-white hover:bg-accent/90"
          : "border border-border bg-surface text-ink hover:border-accent",
        className,
      )}
      {...props}
    />
  );
}
