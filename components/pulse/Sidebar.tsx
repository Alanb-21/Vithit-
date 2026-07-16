"use client";

import { cn } from "@/lib/cn";
import { NAV, Wordmark, type NavId, type View } from "./nav";

/**
 * Full rail at lg and up, icon rail between md and lg, bottom tab bar below md.
 * Same nav model drives all three.
 */
export function Sidebar({
  view,
  onSelect,
}: {
  view: View;
  onSelect: (id: NavId) => void;
}) {
  return (
    <nav
      aria-label="Sections"
      className="fixed inset-y-0 left-0 z-30 hidden w-16 flex-col border-r border-border bg-surface md:flex lg:w-60"
    >
      <div className="flex h-16 items-center border-b border-border px-3 lg:px-5">
        <span className="lg:hidden">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-accent text-sm font-black text-white">
            V
          </span>
        </span>
        <span className="hidden lg:block">
          <Wordmark />
        </span>
      </div>

      <ul className="flex flex-1 flex-col gap-1 p-2 lg:p-3">
        {NAV.map((item) => {
          const active = item.id === view;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSelect(item.id)}
                aria-current={active ? "page" : undefined}
                title={item.label}
                className={cn(
                  "flex min-h-11 w-full items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
                  "justify-center lg:justify-start",
                  active
                    ? "bg-accent-soft text-ink"
                    : "text-muted hover:bg-bg hover:text-ink",
                )}
              >
                <span className={cn(active && "text-accent")}>{item.icon}</span>
                <span className="hidden lg:inline">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <p className="hidden px-5 pb-5 text-[11px] leading-relaxed text-muted lg:block">
        Demo concept · illustrative data · built by MTMN Digital
      </p>
    </nav>
  );
}

export function BottomTabs({
  view,
  onSelect,
}: {
  view: View;
  onSelect: (id: NavId) => void;
}) {
  return (
    <nav
      aria-label="Sections"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid grid-cols-5">
        {NAV.map((item) => {
          const active = item.id === view;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSelect(item.id)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "flex min-h-14 w-full flex-col items-center justify-center gap-1 px-1 text-[10px] font-medium transition-colors",
                  active ? "text-accent" : "text-muted",
                )}
              >
                {item.icon}
                <span className="leading-none">{item.label}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
