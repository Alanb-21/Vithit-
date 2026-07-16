"use client";

import { cn } from "@/lib/cn";
import { HEATWAVE_UPLIFT, isScenarioActive, NO_SCENARIO, type Scenario } from "@/lib/forecast";
import { Card, fmt, SectionTitle } from "./ui";

const uplift = Math.round((HEATWAVE_UPLIFT - 1) * 100);

export function ScenarioPanel({
  scenario,
  onChange,
  unitsDelta,
  productionDelta,
}: {
  scenario: Scenario;
  onChange: (scenario: Scenario) => void;
  /** Change in projected 3-week demand against the baseline, in units. */
  unitsDelta: number;
  /** Change in total recommended production against the baseline, in units. */
  productionDelta: number;
}) {
  const active = isScenarioActive(scenario);
  const signed = (n: number): string => `${n > 0 ? "+" : n < 0 ? "−" : ""}${fmt.format(Math.abs(Math.round(n)))}`;

  return (
    <Card>
      <SectionTitle
        title="Scenario simulator"
        hint="Adjusts projected demand only. Recorded weeks stay as they were."
      >
        {active ? (
          <button
            type="button"
            onClick={() => onChange(NO_SCENARIO)}
            className="min-h-11 rounded-lg px-2 text-xs font-semibold text-muted transition-colors hover:text-ink"
          >
            Reset
          </button>
        ) : null}
      </SectionTitle>

      <div className="grid gap-4 md:grid-cols-2">
        <label
          className={cn(
            "flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-lg border p-3 transition-colors",
            scenario.heatwave ? "border-accent bg-accent-soft" : "border-border hover:border-accent",
          )}
        >
          <span>
            <span className="block text-sm font-semibold text-ink">Heatwave</span>
            <span className="block text-xs text-muted">
              Lifts the Jun–Aug seasonal peak by {uplift}%
            </span>
          </span>
          <input
            type="checkbox"
            checked={scenario.heatwave}
            onChange={(e) => onChange({ ...scenario, heatwave: e.target.checked })}
            className="h-5 w-5 shrink-0 accent-accent"
          />
        </label>

        <div className="rounded-lg border border-border p-3">
          <div className="flex items-baseline justify-between gap-3">
            <span className="text-sm font-semibold text-ink">Demand shift</span>
            <span className="tnum text-sm font-bold text-ink">
              {scenario.demandDelta > 0 ? "+" : ""}
              {Math.round(scenario.demandDelta * 100)}%
            </span>
          </div>
          <input
            type="range"
            min={-30}
            max={30}
            step={5}
            value={Math.round(scenario.demandDelta * 100)}
            onChange={(e) => onChange({ ...scenario, demandDelta: Number(e.target.value) / 100 })}
            aria-label="Demand shift percentage"
            className="mt-3 h-11 w-full accent-accent"
          />
          <div className="flex justify-between text-[11px] text-muted">
            <span>−30%</span>
            <span>Baseline</span>
            <span>+30%</span>
          </div>
        </div>
      </div>

      {active ? (
        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-border pt-4">
          <div>
            <dt className="text-[11px] text-muted">Projected 3-week demand</dt>
            <dd className="tnum mt-0.5 text-sm font-bold text-ink">
              {signed(unitsDelta)} units vs baseline
            </dd>
          </div>
          <div>
            <dt className="text-[11px] text-muted">Recommended production</dt>
            <dd className="tnum mt-0.5 text-sm font-bold text-ink">
              {signed(productionDelta)} units vs baseline
            </dd>
          </div>
        </dl>
      ) : null}
    </Card>
  );
}
