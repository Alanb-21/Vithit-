"use client";

import { Component, type ReactNode } from "react";

/**
 * Nothing here talks to a network, so the realistic failure is a bad render
 * from an unexpected data shape. Catch it and keep the shell usable rather
 * than blanking the page.
 */
export class ErrorBoundary extends Component<
  { children: ReactNode },
  { message: string | null }
> {
  state: { message: string | null } = { message: null };

  static getDerivedStateFromError(error: Error) {
    return { message: error.message };
  }

  render() {
    if (this.state.message === null) return this.props.children;
    return (
      <div className="rounded-xl border border-red/30 bg-surface p-6">
        <h2 className="text-sm font-semibold text-ink">This section failed to render</h2>
        <p className="mt-1 text-xs text-muted">{this.state.message}</p>
        <button
          type="button"
          onClick={() => this.setState({ message: null })}
          className="mt-4 inline-flex min-h-11 items-center rounded-lg bg-accent px-3 text-sm font-medium text-white"
        >
          Try again
        </button>
      </div>
    );
  }
}
