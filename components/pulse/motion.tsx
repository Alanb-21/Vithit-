"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Counts a figure up from zero on first paint. Honours reduced-motion by
 * jumping straight to the final value. `format` keeps thousands separators and
 * suffixes consistent with the static render.
 */
export function CountUp({
  value,
  format,
  durationMs = 700,
}: {
  value: number;
  format: (n: number) => string;
  durationMs?: number;
}) {
  const [shown, setShown] = useState(value);
  const fromRef = useRef(value);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const from = fromRef.current;
    fromRef.current = value;
    if (reduce || from === value) {
      setShown(value);
      return;
    }
    let raf = 0;
    let start = 0;
    const tick = (t: number) => {
      if (!start) start = t;
      const p = Math.min(1, (t - start) / durationMs);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
      setShown(from + (value - from) * eased);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [value, durationMs]);

  return <>{format(shown)}</>;
}

// --- Toaster ---------------------------------------------------------------
// ponytail: event-based, no context/provider. `toast()` dispatches; one
// <Toaster/> mounted in the page listens and renders. Enough for demo feedback.

export function toast(message: string): void {
  window.dispatchEvent(new CustomEvent("vh-toast", { detail: message }));
}

interface Note {
  id: number;
  message: string;
}

export function Toaster() {
  const [notes, setNotes] = useState<Note[]>([]);
  const seq = useRef(0);

  useEffect(() => {
    const onToast = (e: Event) => {
      const message = (e as CustomEvent<string>).detail;
      const id = ++seq.current;
      setNotes((list) => [...list, { id, message }]);
      window.setTimeout(() => setNotes((list) => list.filter((n) => n.id !== id)), 3200);
    };
    window.addEventListener("vh-toast", onToast);
    return () => window.removeEventListener("vh-toast", onToast);
  }, []);

  if (notes.length === 0) return null;
  return (
    <div className="pointer-events-none fixed bottom-4 left-1/2 z-[60] flex -translate-x-1/2 flex-col items-center gap-2">
      {notes.map((n) => (
        <div
          key={n.id}
          role="status"
          className="pointer-events-auto rounded-lg border border-border bg-surface px-4 py-2.5 text-sm font-medium text-ink shadow-lg"
        >
          {n.message}
        </div>
      ))}
    </div>
  );
}
