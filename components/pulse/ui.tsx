import Image from "next/image";
import { flavourColor, productImage } from "@/lib/brand";
import { cn } from "@/lib/cn";
import { STATUS_LABEL, type PlannerStatus } from "@/lib/forecast";

export const fmt = new Intl.NumberFormat("en-IE");

export const fmt1 = new Intl.NumberFormat("en-IE", {
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function Card({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={cn(
        "rounded-xl border border-border bg-surface p-4 shadow-[0_1px_2px_rgba(18,36,27,0.04)] sm:p-5",
        className,
      )}
    >
      {children}
    </section>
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
