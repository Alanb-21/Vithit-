"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { SKUS } from "@/lib/mockData";
import { productImage, flavourColor } from "@/lib/brand";
import { cn } from "@/lib/cn";
import type { View } from "./nav";

interface Item {
  id: string;
  kind: "view" | "sku";
  label: string;
  hint: string;
  run: () => void;
}

const VIEW_ITEMS: { id: View; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "forecast", label: "Forecast" },
  { id: "planner", label: "Production & stock" },
  { id: "distribution", label: "Distribution" },
];

/**
 * Command palette. Cmd/Ctrl-K opens it anywhere; type to filter every view and
 * SKU, arrow to move, Enter to jump. Reuses the app's own navigation so it can
 * never drift from what the chrome offers.
 */
export function CommandPalette({
  onSelectView,
  onOpenSku,
}: {
  onSelectView: (view: View) => void;
  onOpenSku: (sku: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      } else if (e.key === "Escape") {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    // Let the mobile search icon reuse the palette by dispatching this event.
    const onOpen = () => setOpen(true);
    window.addEventListener("open-cmdk", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("open-cmdk", onOpen);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setActive(0);
      // Focus after the overlay paints.
      const t = window.setTimeout(() => inputRef.current?.focus(), 0);
      return () => window.clearTimeout(t);
    }
  }, [open]);

  const items = useMemo<Item[]>(() => {
    const views: Item[] = VIEW_ITEMS.map((v) => ({
      id: `view-${v.id}`,
      kind: "view",
      label: v.label,
      hint: "View",
      run: () => onSelectView(v.id),
    }));
    const skus: Item[] = SKUS.map((s) => ({
      id: `sku-${s.id}`,
      kind: "sku",
      label: s.name,
      hint: s.format,
      run: () => onOpenSku(s.id),
    }));
    const q = query.trim().toLowerCase();
    const all = [...views, ...skus];
    return q ? all.filter((i) => i.label.toLowerCase().includes(q)) : all;
  }, [query, onSelectView, onOpenSku]);

  if (!open) return null;

  const clampActive = Math.min(active, Math.max(0, items.length - 1));

  const choose = (item: Item | undefined) => {
    if (!item) return;
    item.run();
    setOpen(false);
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center p-4 pt-[12vh]">
      <button
        type="button"
        aria-label="Close command palette"
        onClick={() => setOpen(false)}
        className="absolute inset-0 bg-black/50"
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        className="relative w-full max-w-lg overflow-hidden rounded-xl border border-border bg-surface shadow-lg"
      >
        <div className="flex items-center gap-2 border-b border-border px-3">
          <svg viewBox="0 0 24 24" className="h-4 w-4 shrink-0 text-muted" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3-3" />
          </svg>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowDown") {
                e.preventDefault();
                setActive((a) => Math.min(a + 1, items.length - 1));
              } else if (e.key === "ArrowUp") {
                e.preventDefault();
                setActive((a) => Math.max(a - 1, 0));
              } else if (e.key === "Enter") {
                e.preventDefault();
                choose(items[clampActive]);
              }
            }}
            placeholder="Jump to a view or SKU"
            className="min-h-12 w-full bg-transparent text-sm text-ink outline-none placeholder:text-muted"
          />
          <kbd className="hidden shrink-0 rounded border border-border px-1.5 py-0.5 text-[10px] font-medium text-muted sm:block">
            ESC
          </kbd>
        </div>

        {items.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-muted">No match for &ldquo;{query}&rdquo;</p>
        ) : (
          <ul className="max-h-[46vh] overflow-y-auto p-2">
            {items.map((item, i) => {
              const src = item.kind === "sku" ? productImage(item.id.replace("sku-", "")) : undefined;
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setActive(i)}
                    onClick={() => choose(item)}
                    className={cn(
                      "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left transition-colors",
                      i === clampActive ? "bg-accent-soft" : "hover:bg-bg",
                    )}
                  >
                    {item.kind === "sku" ? (
                      <span
                        aria-hidden
                        className="grid h-6 w-6 shrink-0 place-items-center overflow-hidden rounded border border-border bg-white"
                      >
                        {src ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={src} alt="" className="h-full w-full object-contain p-0.5" />
                        ) : (
                          <span
                            className="h-2.5 w-2.5 rounded-full"
                            style={{ background: flavourColor(item.id.replace("sku-", "")) }}
                          />
                        )}
                      </span>
                    ) : (
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded border border-border text-muted">
                        <svg viewBox="0 0 24 24" className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <path d="M4 6h16M4 12h10M4 18h7" />
                        </svg>
                      </span>
                    )}
                    <span className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{item.label}</span>
                    <span className="shrink-0 text-xs text-muted">{item.hint}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
