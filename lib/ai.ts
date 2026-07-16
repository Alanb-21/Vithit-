// A local intent matcher. No network, no model — it maps a typed question onto
// the same selector output the rest of the app renders, then writes the answer
// from those figures. A real API could replace `answerFor` without any caller
// noticing.

import { STATUS_LABEL, type PlannerRow, type Scenario } from "./forecast";
import { MONTH_NAMES, SEASONAL_INDEX, SKUS } from "./mockData";
import type { ChannelStat, Filters, MarketStat } from "./selectors";

export interface AiContext {
  rows: PlannerRow[];
  markets: MarketStat[];
  channels: ChannelStat[];
  filters: Filters;
  scenario: Scenario;
}

export interface AiAnswer {
  text: string;
  /** Set when the answer is about one SKU, so the reply can open its drawer. */
  sku?: string;
}

export interface Starter {
  id: string;
  label: string;
}

export const STARTERS: Starter[] = [
  { id: "stockout", label: "Which SKUs are at stockout risk?" },
  { id: "produce", label: "How much Boost should we produce next month?" },
  { id: "market", label: "Which market is underperforming?" },
  { id: "season", label: "What's driving the summer spike?" },
];

const n = (value: number): string => Math.round(value).toLocaleString("en-IE");

const list = (items: string[]): string =>
  items.length <= 1
    ? (items[0] ?? "")
    : `${items.slice(0, -1).join(", ")} and ${items[items.length - 1]}`;

function scopeNote(filters: Filters): string {
  const channels =
    filters.channels.length === 0 ? "all channels" : list(filters.channels).toLowerCase();
  return `${filters.market}, ${channels}, last ${filters.period} weeks`;
}

function scenarioNote(scenario: Scenario): string {
  if (!scenario.heatwave && scenario.demandDelta === 0) return "";
  const parts: string[] = [];
  if (scenario.heatwave) parts.push("heatwave uplift on Jun–Aug");
  if (scenario.demandDelta !== 0) {
    parts.push(`${scenario.demandDelta > 0 ? "+" : ""}${Math.round(scenario.demandDelta * 100)}% demand`);
  }
  return `\n\nThese figures include your active scenario (${list(parts)}).`;
}

function answerStockout(ctx: AiContext): AiAnswer {
  const red = ctx.rows.filter((r) => r.status === "red");
  if (red.length === 0) {
    const tightest = ctx.rows[0];
    return {
      text: tightest
        ? `Nothing is at stockout risk in ${scopeNote(ctx.filters)}. The tightest is ${
            tightest.name
          } at ${Math.round(tightest.daysOfCover)} days of cover, which is ${STATUS_LABEL[
            tightest.status
          ].toLowerCase()}.${scenarioNote(ctx.scenario)}`
        : "No SKUs match the current filters, so there is nothing to check.",
      sku: tightest?.sku,
    };
  }
  const lines = red.map(
    (r) =>
      `• ${r.name} — ${Math.round(r.daysOfCover)} days of cover, ${n(
        r.stock,
      )} units on hand. Produce ${n(r.recommendedProduction)}.`,
  );
  return {
    text: `${red.length} ${red.length === 1 ? "SKU is" : "SKUs are"} at stockout risk in ${scopeNote(
      ctx.filters,
    )} — under seven days of cover against next week's projected run rate:\n\n${lines.join(
      "\n",
    )}${scenarioNote(ctx.scenario)}`,
    sku: red[0].sku,
  };
}

function answerProduce(ctx: AiContext, row: PlannerRow): AiAnswer {
  if (row.recommendedProduction === 0) {
    return {
      text: `${row.name} needs no production run right now. You hold ${n(
        row.stock,
      )} units against ${n(
        row.demand3Weeks,
      )} units of projected demand over the next three weeks — ${Math.round(
        row.daysOfCover,
      )} days of cover.${scenarioNote(ctx.scenario)}`,
      sku: row.sku,
    };
  }
  return {
    text: `Produce ${n(row.recommendedProduction)} units of ${row.name}.\n\nThat covers ${n(
      row.demand3Weeks,
    )} units of projected demand over the next three weeks plus a week of safety stock, less the ${n(
      row.stock,
    )} units already on hand. It is sitting at ${Math.round(
      row.daysOfCover,
    )} days of cover, which reads ${STATUS_LABEL[row.status].toLowerCase()}.${scenarioNote(
      ctx.scenario,
    )}`,
    sku: row.sku,
  };
}

function answerMarket(ctx: AiContext): AiAnswer {
  if (ctx.markets.length === 0) return { text: "No market data matches the current filters." };
  const declining = ctx.markets.filter((m) => m.growth < 0).sort((a, b) => a.growth - b.growth);
  const smallest = ctx.markets[ctx.markets.length - 1];

  if (declining.length > 0) {
    const worst = declining[0];
    return {
      text: `${worst.name} is the one to look at. It is shrinking at ${Math.abs(
        worst.growth,
      ).toFixed(2)}% per week on the deseasonalised trend, and holds ${worst.share.toFixed(
        1,
      )}% of global volume at ${n(worst.units)} units last week.\n\nSmallest market by share is ${
        smallest.name
      } at ${smallest.share.toFixed(1)}%, though it is not declining.`,
    };
  }
  return {
    text: `No market is declining on trend. The smallest by share is ${
      smallest.name
    } at ${smallest.share.toFixed(1)}% of global volume — ${n(
      smallest.units,
    )} units last week, growing ${smallest.growth.toFixed(2)}% per week.`,
  };
}

function answerSeason(ctx: AiContext): AiAnswer {
  const ranked = SEASONAL_INDEX.map((index, month) => ({ index, month })).sort(
    (a, b) => b.index - a.index,
  );
  const peaks = ranked.slice(0, 3).sort((a, b) => a.month - b.month);
  const troughs = ranked.slice(-2).sort((a, b) => a.month - b.month);

  const peakNames = list(peaks.map((p) => MONTH_NAMES[p.month]));
  const troughNames = list(troughs.map((t) => MONTH_NAMES[t.month]));
  const topPeak = ranked[0];
  const swing = ((topPeak.index / ranked[ranked.length - 1].index - 1) * 100).toFixed(0);

  return {
    text: `Seasonality, not growth. Every week carries a multiplier for its month, and ${peakNames} run hottest — ${
      MONTH_NAMES[topPeak.month]
    } peaks at ${topPeak.index.toFixed(
      2,
    )}× the baseline. ${troughNames} are the floor at around ${ranked[ranked.length - 1].index.toFixed(
      2,
    )}×, so peak weeks sell roughly ${swing}% more than the quietest ones.\n\nThe forecast divides each recorded week by its month's index before fitting the trend, then multiplies it back in on the way out. That way a hot July reads as July, not as a business that has suddenly changed shape.${scenarioNote(
      ctx.scenario,
    )}`,
  };
}

function answerChannel(ctx: AiContext): AiAnswer {
  const live = ctx.channels.filter((c) => c.units > 0);
  if (live.length === 0) return { text: "No channel data matches the current filters." };
  const lines = live.map((c) => `• ${c.channel} — ${n(c.units)} units, ${c.share.toFixed(1)}%`);
  return {
    text: `Units by channel last week in ${scopeNote(ctx.filters)}:\n\n${lines.join(
      "\n",
    )}\n\n${live[0].channel} leads at ${live[0].share.toFixed(1)}% of the selection.`,
  };
}

function answerSkuForecast(ctx: AiContext, row: PlannerRow): AiAnswer {
  const direction = row.rateOfSaleTrend >= 0 ? "up" : "down";
  return {
    text: `${row.name} is projected to sell ${n(
      row.demand3Weeks,
    )} units over the next three weeks in ${scopeNote(ctx.filters)}.\n\nIt holds ${n(
      row.stock,
    )} units — ${Math.round(row.daysOfCover)} days of cover, reading ${STATUS_LABEL[
      row.status
    ].toLowerCase()}. Rate of sale is ${row.rateOfSale.toFixed(
      1,
    )} units per store per week across ${n(row.stockists)} stockists, ${direction} ${Math.abs(
      row.rateOfSaleTrend,
    ).toFixed(1)}% over four weeks. The fit scores ${row.accuracy.toFixed(
      1,
    )}% accuracy on this window.${scenarioNote(ctx.scenario)}`,
    sku: row.sku,
  };
}

function answerFallback(ctx: AiContext): AiAnswer {
  const red = ctx.rows.filter((r) => r.status === "red");
  const top = ctx.rows[0];
  const summary =
    ctx.rows.length === 0
      ? "Nothing matches the current filters, so there is no summary to give."
      : `Right now in ${scopeNote(ctx.filters)}: ${
          red.length > 0
            ? `${red.length} ${red.length === 1 ? "SKU" : "SKUs"} at stockout risk (${list(
                red.map((r) => r.name),
              )})`
            : "nothing at stockout risk"
        }, and ${top.name} is the most urgent at ${Math.round(top.daysOfCover)} days of cover.`;

  return {
    text: `I'm a demo assistant, so I only recognise a handful of question shapes. In the shipped version this answers anything live from the same data.\n\nTry asking about stockout risk, how much of a SKU to produce, market performance, channel mix, or the summer spike. Here's the headline meanwhile:\n\n${summary}`,
    sku: top?.sku,
  };
}

const has = (text: string, words: string[]): boolean => words.some((w) => text.includes(w));

/** First SKU whose name (or a distinctive word from it) appears in the question. */
function findSku(text: string, rows: PlannerRow[]): PlannerRow | undefined {
  for (const sku of SKUS) {
    const name = sku.name.toLowerCase();
    const words = name.split(/[^a-z]+/).filter((w) => w.length > 3 && w !== "vithit");
    if (text.includes(name) || words.some((w) => text.includes(w))) {
      const row = rows.find((r) => r.sku === sku.id);
      if (row) return row;
    }
  }
  return undefined;
}

export function answerFor(question: string, ctx: AiContext): AiAnswer {
  const text = question.toLowerCase().trim();
  const row = findSku(text, ctx.rows);

  if (has(text, ["stockout", "stock out", "risk", "run out", "critical", "short"])) {
    return answerStockout(ctx);
  }
  if (has(text, ["produce", "production", "order", "make", "brew", "how much", "how many"])) {
    return row ? answerProduce(ctx, row) : answerStockout(ctx);
  }
  if (has(text, ["summer", "season", "spike", "peak", "heatwave", "why is", "driving"])) {
    return answerSeason(ctx);
  }
  if (has(text, ["market", "country", "region", "underperform", "worst", "ireland", "export market"])) {
    return answerMarket(ctx);
  }
  if (has(text, ["channel", "grocery", "convenience", "foodservice", "dtc", "wholesale"])) {
    return answerChannel(ctx);
  }
  if (row && has(text, ["forecast", "demand", "cover", "stock", "selling", "sell", "how is"])) {
    return answerSkuForecast(ctx, row);
  }
  if (row) return answerSkuForecast(ctx, row);

  return answerFallback(ctx);
}

/** Starter buttons route through the same matcher the typed input uses. */
export function answerStarter(id: string, ctx: AiContext): AiAnswer {
  const starter = STARTERS.find((s) => s.id === id);
  return answerFor(starter?.label ?? "", ctx);
}
