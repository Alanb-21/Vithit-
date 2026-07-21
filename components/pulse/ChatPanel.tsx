"use client";

import { useEffect, useRef, useState } from "react";
import { answerFor, STARTERS, type AiContext } from "@/lib/ai";
import { cn } from "@/lib/cn";

interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
  sku?: string;
}

/** Thinking time. Long enough to read as work, short enough not to annoy. */
const REPLY_DELAY_MS = 700;

export function ChatPanel({
  open,
  onClose,
  context,
  onOpenSku,
}: {
  open: boolean;
  onClose: () => void;
  context: AiContext;
  onOpenSku: (sku: string) => void;
}) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [typing, setTyping] = useState(false);

  // The answer is computed when the reply lands, not when it was asked, so it
  // reflects whatever the filters and scenario say by then.
  const contextRef = useRef(context);
  useEffect(() => {
    contextRef.current = context;
  }, [context]);

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nextId = useRef(0);
  const feedEnd = useRef<HTMLDivElement>(null);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  useEffect(() => {
    feedEnd.current?.scrollIntoView({ block: "end" });
  }, [messages, typing]);

  const ask = (question: string) => {
    const text = question.trim();
    if (!text || typing) return;

    setMessages((prev) => [...prev, { id: nextId.current++, role: "user", text }]);
    setDraft("");
    setTyping(true);

    timer.current = setTimeout(() => {
      const answer = answerFor(text, contextRef.current);
      setMessages((prev) => [
        ...prev,
        { id: nextId.current++, role: "assistant", text: answer.text, sku: answer.sku },
      ]);
      setTyping(false);
    }, REPLY_DELAY_MS);
  };

  if (!open) return null;

  return (
    <>
      {/* Backdrop is mobile-only; on desktop the panel docks beside the content. */}
      <button
        type="button"
        aria-label="Close assistant"
        onClick={onClose}
        className="fixed inset-0 z-40 bg-black/50 lg:hidden"
      />
      <aside
        role="dialog"
        aria-label="Ask AI"
        className={cn(
          "fixed z-40 flex flex-col border-border bg-surface",
          // Mobile: full-screen sheet. Desktop: docked right rail.
          "inset-0",
          "lg:left-auto lg:w-96 lg:border-l",
        )}
      >
        <header className="flex items-center justify-between gap-3 border-b border-border p-4">
          <div>
            <h2 className="text-sm font-bold tracking-tight text-ink">Ask AI</h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber" />
              Demo assistant · answers computed locally
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close assistant"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-lg text-muted transition-colors hover:bg-bg hover:text-ink"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round">
              <path d="M6 6l12 12M18 6 6 18" />
            </svg>
          </button>
        </header>

        <div className="flex-1 space-y-3 overflow-y-auto p-4">
          {messages.length === 0 ? (
            <div>
              <p className="text-xs leading-relaxed text-muted">
                Ask about stock cover, production, markets, channels or seasonality. Every answer is
                computed from the data behind the current filters.
              </p>
              <ul className="mt-3 space-y-2">
                {STARTERS.map((starter) => (
                  <li key={starter.id}>
                    <button
                      type="button"
                      onClick={() => ask(starter.label)}
                      className="w-full rounded-lg border border-border px-3 py-2.5 text-left text-xs font-medium text-ink transition-colors hover:border-accent hover:bg-bg"
                    >
                      {starter.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : (
            messages.map((message) => (
              <div
                key={message.id}
                className={cn("flex", message.role === "user" ? "justify-end" : "justify-start")}
              >
                <div
                  className={cn(
                    "max-w-[85%] rounded-xl px-3 py-2",
                    message.role === "user"
                      ? "bg-accent text-white"
                      : "border border-border bg-bg text-ink",
                  )}
                >
                  <p className="tnum whitespace-pre-line text-xs leading-relaxed">{message.text}</p>
                  {message.sku ? (
                    <button
                      type="button"
                      onClick={() => onOpenSku(message.sku as string)}
                      className="mt-2 text-xs font-semibold text-accent underline underline-offset-2"
                    >
                      Open SKU details
                    </button>
                  ) : null}
                </div>
              </div>
            ))
          )}

          {typing ? (
            <div className="flex justify-start" aria-live="polite" aria-label="Assistant is typing">
              <div className="flex gap-1 rounded-xl border border-border bg-bg px-3 py-3">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="typing-dot h-1.5 w-1.5 rounded-full bg-muted"
                    style={{ animationDelay: `${i * 0.15}s` }}
                  />
                ))}
              </div>
            </div>
          ) : null}
          <div ref={feedEnd} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            ask(draft);
          }}
          className="flex items-center gap-2 border-t border-border p-3"
        >
          <label className="min-w-0 flex-1">
            <span className="sr-only">Ask a question</span>
            <input
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Ask about the data"
              className="min-h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm text-ink placeholder:text-muted"
            />
          </label>
          <button
            type="submit"
            disabled={!draft.trim() || typing}
            className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-accent text-white transition-colors hover:bg-accent/90 disabled:opacity-40"
            aria-label="Send"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 12h15m0 0-5.5-5.5M19 12l-5.5 5.5" />
            </svg>
          </button>
        </form>
      </aside>
    </>
  );
}

export function ChatFab({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Ask AI"
      className="fixed bottom-20 right-4 z-30 grid h-14 w-14 place-items-center rounded-full bg-accent text-white shadow-lg transition-colors hover:bg-accent/90 md:bottom-6 lg:hidden"
    >
      <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d="m12 3 1.8 4.9L19 9.7l-4.5 2.6L13.4 18 12 13.3 10.6 18 9.5 12.3 5 9.7l5.2-1.8z" />
      </svg>
    </button>
  );
}
