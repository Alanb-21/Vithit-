// Illustrative data for the VITHIT Pulse demo. Deterministic: every figure is
// generated from a seeded PRNG at module load so server and client agree.

export type Format = "500ml bottle" | "330ml can";

export interface Sku {
  id: string;
  name: string;
  format: Format;
}

export interface Series {
  sku: string;
  channel: string;
  market: string;
  /** Units sold per week, oldest first. Length === HISTORY_WEEKS. */
  units: number[];
  /**
   * Stores actively stocking this SKU per week, oldest first. Kept as a series
   * so rate of sale (units ÷ stores) can move independently of volume.
   */
  stockistsWeekly: number[];
  /** Units of stock on hand right now. */
  stock: number;
}

/** Units per store per week for one series, at a given history week. */
export const rateOfSaleAt = (s: Series, week: number): number =>
  s.stockistsWeekly[week] === 0 ? 0 : s.units[week] / s.stockistsWeekly[week];

export const HISTORY_WEEKS = 26;
export const FORECAST_WEEKS = 8;

/** Monday of the most recent complete week. Fixed so the demo never drifts. */
const ANCHOR_WEEK = "2026-07-06";

export const SKUS: Sku[] = [
  { id: "boost", name: "Boost", format: "500ml bottle" },
  { id: "perform", name: "Perform", format: "500ml bottle" },
  { id: "detox", name: "Detox", format: "500ml bottle" },
  { id: "revive", name: "Revive", format: "500ml bottle" },
  { id: "lean-green", name: "Lean & Green", format: "500ml bottle" },
  { id: "hydrater", name: "The Hydrater", format: "500ml bottle" },
  { id: "rasp-watermelon", name: "Raspberry Watermelon", format: "330ml can" },
  { id: "mango-pineapple", name: "Mango Pineapple", format: "330ml can" },
  { id: "grapefruit-lime", name: "Pink Grapefruit Lime", format: "330ml can" },
  { id: "kids", name: "VITHIT Kids", format: "500ml bottle" },
];

export const CHANNELS = [
  "Grocery Multiples",
  "Convenience & Wholesale",
  "Foodservice",
  "Export",
  "DTC / Subscription",
] as const;

export const MARKETS = [
  "Ireland",
  "UK",
  "Belgium",
  "UAE",
  "Australia",
  "Spain",
  "Portugal",
  "Nordics",
  "USA",
] as const;

/**
 * Seasonal multiplier by calendar month (index 0 = January). Peaks Jun–Aug,
 * troughs Dec–Jan. The forecaster deseasonalises against exactly this table.
 */
export const SEASONAL_INDEX: number[] = [
  0.7, 0.76, 0.86, 0.97, 1.12, 1.31, 1.35, 1.3, 1.08, 0.94, 0.82, 0.72,
];

/**
 * A one-week event on the latest recorded week, per market, so the week-on-week
 * KPI deltas tell a real and varied story instead of all hovering near zero.
 * units and listings differ on purpose: a distribution push lifts listings
 * faster than volume converts, which reads as rate-of-sale dilution. Switching
 * the market filter now visibly changes every headline.
 */
const RECENT_EVENT: Record<string, { units: number; listings: number }> = {
  Ireland: { units: 1.025, listings: 1.09 }, // new doors outrun sell-in, ROS dilutes
  UK: { units: 0.949, listings: 1.004 }, // cooling after a strong spring
  Belgium: { units: 1.021, listings: 1.0 },
  UAE: { units: 1.112, listings: 1.038 }, // surging on a new distributor
  Australia: { units: 0.968, listings: 0.992 },
  Spain: { units: 0.902, listings: 0.968 }, // losing shelf to a competitor
  Portugal: { units: 1.03, listings: 1.0 },
  Nordics: { units: 1.061, listings: 1.021 },
  USA: { units: 1.134, listings: 1.052 }, // launch week in a new chain
};

/** Deseasonalised units/week for the whole market, all SKUs, all channels. */
const MARKET_BASE: Record<string, number> = {
  Ireland: 148_000,
  UK: 66_000,
  Belgium: 16_000,
  UAE: 10_500,
  Australia: 8_200,
  Spain: 6_600,
  Portugal: 4_400,
  Nordics: 5_500,
  USA: 13_000,
};

/**
 * Weekly trend modifier applied on top of each SKU's own trend. Spain is losing
 * distribution to a competitor and Belgium is drifting; the rest hold or grow.
 * Without this every market grows and "which market is underperforming" has no
 * honest answer.
 */
const MARKET_TREND: Record<string, number> = {
  Ireland: 0,
  UK: 0.001,
  Belgium: -0.003,
  UAE: 0.004,
  Australia: 0.002,
  Spain: -0.009,
  Portugal: 0,
  Nordics: 0.001,
  USA: 0.005,
};

/** Share of a market's volume by channel. Each row sums to 1. */
const CHANNEL_MIX: Record<string, Record<string, number>> = {
  Ireland: { "Grocery Multiples": 0.52, "Convenience & Wholesale": 0.22, Foodservice: 0.22, Export: 0, "DTC / Subscription": 0.04 },
  UK: { "Grocery Multiples": 0.46, "Convenience & Wholesale": 0.18, Foodservice: 0.14, Export: 0.18, "DTC / Subscription": 0.04 },
  Belgium: { "Grocery Multiples": 0.4, "Convenience & Wholesale": 0.14, Foodservice: 0.1, Export: 0.34, "DTC / Subscription": 0.02 },
  UAE: { "Grocery Multiples": 0.3, "Convenience & Wholesale": 0.12, Foodservice: 0.16, Export: 0.4, "DTC / Subscription": 0.02 },
  Australia: { "Grocery Multiples": 0.34, "Convenience & Wholesale": 0.16, Foodservice: 0.12, Export: 0.36, "DTC / Subscription": 0.02 },
  Spain: { "Grocery Multiples": 0.3, "Convenience & Wholesale": 0.18, Foodservice: 0.18, Export: 0.32, "DTC / Subscription": 0.02 },
  Portugal: { "Grocery Multiples": 0.28, "Convenience & Wholesale": 0.18, Foodservice: 0.18, Export: 0.34, "DTC / Subscription": 0.02 },
  Nordics: { "Grocery Multiples": 0.38, "Convenience & Wholesale": 0.16, Foodservice: 0.1, Export: 0.34, "DTC / Subscription": 0.02 },
  USA: { "Grocery Multiples": 0.26, "Convenience & Wholesale": 0.12, Foodservice: 0.1, Export: 0.4, "DTC / Subscription": 0.12 },
};

/** Share of volume by SKU. Sums to 1. */
const SKU_MIX: Record<string, number> = {
  boost: 0.2,
  perform: 0.09,
  detox: 0.13,
  revive: 0.1,
  "lean-green": 0.08,
  hydrater: 0.12,
  "rasp-watermelon": 0.09,
  "mango-pineapple": 0.07,
  "grapefruit-lime": 0.05,
  kids: 0.07,
};

/** Compounding week-on-week trend. Detox is declining, Kids is flat. */
const SKU_TREND: Record<string, number> = {
  boost: 0.004,
  perform: 0.002,
  detox: -0.001,
  revive: 0.005,
  "lean-green": 0.011,
  hydrater: 0.009,
  "rasp-watermelon": 0.014,
  "mango-pineapple": 0.012,
  "grapefruit-lime": 0.01,
  kids: 0,
};

/**
 * Weekly noise amplitude. Most SKUs sit at ±8%; Revive and Pink Grapefruit Lime
 * are promo-driven and genuinely erratic, which is what makes forecast accuracy
 * and the confidence band vary between SKUs rather than being flat everywhere.
 */
const SKU_NOISE: Record<string, number> = {
  boost: 0.08,
  perform: 0.08,
  detox: 0.08,
  revive: 0.17,
  "lean-green": 0.08,
  hydrater: 0.08,
  "rasp-watermelon": 0.08,
  "mango-pineapple": 0.08,
  "grapefruit-lime": 0.2,
  kids: 0.08,
};

/** Fraction of a channel's doors that carry this SKU. */
const SKU_LISTING_RATE: Record<string, number> = {
  boost: 1,
  perform: 0.74,
  detox: 0.95,
  revive: 0.82,
  "lean-green": 0.61,
  hydrater: 0.88,
  "rasp-watermelon": 0.55,
  "mango-pineapple": 0.48,
  "grapefruit-lime": 0.38,
  kids: 0.52,
};

/**
 * Weekly growth in doors carrying the SKU. Where this outruns SKU_TREND the
 * rate of sale falls even as volume climbs — the classic distribution trap.
 */
const SKU_LISTING_GROWTH: Record<string, number> = {
  boost: 0.001,
  perform: 0.006,
  detox: -0.002,
  revive: 0.002,
  "lean-green": 0.004,
  hydrater: 0.022,
  "rasp-watermelon": 0.009,
  "mango-pineapple": 0.006,
  "grapefruit-lime": 0.003,
  kids: 0.005,
};

/** Weeks of stock on hand per SKU — what drives the planner's status spread. */
const SKU_COVER_WEEKS: Record<string, number> = {
  boost: 0.7,
  perform: 1.6,
  detox: 4.2,
  revive: 3.6,
  "lean-green": 5,
  hydrater: 2.4,
  "rasp-watermelon": 0.85,
  "mango-pineapple": 3.2,
  "grapefruit-lime": 9.5,
  kids: 9,
};

/** Doors per channel per market. DTC is a single online storefront. */
const CHANNEL_DOORS: Record<string, Record<string, number>> = {
  Ireland: { "Grocery Multiples": 620, "Convenience & Wholesale": 1450, Foodservice: 880, Export: 0, "DTC / Subscription": 1 },
  UK: { "Grocery Multiples": 2400, "Convenience & Wholesale": 3800, Foodservice: 1500, Export: 12, "DTC / Subscription": 1 },
  Belgium: { "Grocery Multiples": 700, "Convenience & Wholesale": 500, Foodservice: 300, Export: 4, "DTC / Subscription": 1 },
  UAE: { "Grocery Multiples": 320, "Convenience & Wholesale": 260, Foodservice: 180, Export: 3, "DTC / Subscription": 1 },
  Australia: { "Grocery Multiples": 380, "Convenience & Wholesale": 300, Foodservice: 160, Export: 3, "DTC / Subscription": 1 },
  Spain: { "Grocery Multiples": 300, "Convenience & Wholesale": 260, Foodservice: 200, Export: 3, "DTC / Subscription": 1 },
  Portugal: { "Grocery Multiples": 200, "Convenience & Wholesale": 180, Foodservice: 140, Export: 2, "DTC / Subscription": 1 },
  Nordics: { "Grocery Multiples": 420, "Convenience & Wholesale": 240, Foodservice: 120, Export: 4, "DTC / Subscription": 1 },
  USA: { "Grocery Multiples": 520, "Convenience & Wholesale": 300, Foodservice: 180, Export: 5, "DTC / Subscription": 1 },
};

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function buildWeeks(): string[] {
  const anchor = new Date(`${ANCHOR_WEEK}T00:00:00Z`);
  const weeks: string[] = [];
  for (let i = 0; i < HISTORY_WEEKS + FORECAST_WEEKS; i++) {
    const offset = i - (HISTORY_WEEKS - 1);
    const day = new Date(anchor);
    day.setUTCDate(day.getUTCDate() + offset * 7);
    weeks.push(day.toISOString().slice(0, 10));
  }
  return weeks;
}

/** Week-start dates: HISTORY_WEEKS of history followed by FORECAST_WEEKS ahead. */
export const ALL_WEEKS: string[] = buildWeeks();

/** Calendar month (0 = January) for a week index into ALL_WEEKS. */
export function monthAt(weekIndex: number): number {
  return new Date(`${ALL_WEEKS[weekIndex]}T00:00:00Z`).getUTCMonth();
}

/** Seasonal multiplier for a week index into ALL_WEEKS. */
export function seasonalIndexAt(weekIndex: number): number {
  return SEASONAL_INDEX[monthAt(weekIndex)];
}

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

export function weekLabel(iso: string): string {
  const day = new Date(`${iso}T00:00:00Z`);
  return day.toLocaleDateString("en-IE", { day: "numeric", month: "short", timeZone: "UTC" });
}

function buildSeries(): Series[] {
  const out: Series[] = [];
  for (const market of MARKETS) {
    for (const channel of CHANNELS) {
      const channelShare = CHANNEL_MIX[market][channel];
      if (channelShare === 0) continue;
      for (const sku of SKUS) {
        const base = MARKET_BASE[market] * channelShare * SKU_MIX[sku.id];
        const trend = SKU_TREND[sku.id] + MARKET_TREND[market];
        const rand = mulberry32(hash(`${sku.id}|${channel}|${market}`));
        const units: number[] = [];
        for (let i = 0; i < HISTORY_WEEKS; i++) {
          // base is the level at the final history week; walk the trend backwards.
          const level = base * Math.pow(1 + trend, i - (HISTORY_WEEKS - 1));
          const noise = 1 + (rand() * 2 - 1) * SKU_NOISE[sku.id];
          units.push(Math.round(level * seasonalIndexAt(i) * noise));
        }
        // Doors carried today; walk the listing growth backwards for history.
        const doors = CHANNEL_DOORS[market][channel];
        const listedNow = Math.max(1, Math.round(doors * SKU_LISTING_RATE[sku.id]));
        const listingGrowth = SKU_LISTING_GROWTH[sku.id];
        const stockistsWeekly: number[] = [];
        for (let i = 0; i < HISTORY_WEEKS; i++) {
          const level = listedNow * Math.pow(1 + listingGrowth, i - (HISTORY_WEEKS - 1));
          const jitter = 1 + (rand() * 2 - 1) * 0.004;
          stockistsWeekly.push(Math.max(1, Math.round(level * jitter)));
        }
        const last = HISTORY_WEEKS - 1;
        // Stock on hand is planned off the natural run rate, before the event,
        // so the planner's status spread stays as designed.
        const stock = Math.round(units[last] * SKU_COVER_WEEKS[sku.id]);

        // Apply the market's one-week event to the latest recorded week only.
        const event = RECENT_EVENT[market];
        units[last] = Math.round(units[last] * event.units);
        stockistsWeekly[last] = Math.max(1, Math.round(listedNow * event.listings));

        out.push({
          sku: sku.id,
          channel,
          market,
          units,
          stockistsWeekly,
          stock,
        });
      }
    }
  }
  return out;
}

export const SERIES: Series[] = buildSeries();

export const skuName = (id: string): string =>
  SKUS.find((s) => s.id === id)?.name ?? id;

// --- Shelf life / best-before (FEFO) ---------------------------------------
// Earliest on-hand batch best-before, in weeks from the anchor "today". Slow,
// overstocked SKUs carry older stock so they age out first, which is the whole
// point of surfacing this next to days-of-cover: cover says "won't run out",
// best-before says "but rotate it before it dates". Deterministic, no clock.

/** Under this many days to best-before, the earliest batch is worth flagging. */
export const EXPIRY_SOON_DAYS = 42;

const SKU_BBE_WEEKS: Record<string, number> = {
  "grapefruit-lime": 2, // 9.5w cover, oldest stock, ages out first
  kids: 3, // 9w cover
  "lean-green": 5, // 5w cover
  detox: 7,
  "mango-pineapple": 9,
  revive: 11,
  hydrater: 14,
  perform: 20,
  boost: 26,
  "rasp-watermelon": 30,
};

const DAY_MS = 86_400_000;
const anchorMs = new Date(`${ANCHOR_WEEK}T00:00:00Z`).getTime();

/** ISO date of the earliest on-hand batch best-before for a SKU. */
export function bestBeforeFor(sku: string): string {
  const weeks = SKU_BBE_WEEKS[sku] ?? 20;
  return new Date(anchorMs + weeks * 7 * DAY_MS).toISOString().slice(0, 10);
}

/** Days from the anchor "today" to that best-before. */
export function daysToBestBefore(sku: string): number {
  return Math.round((new Date(`${bestBeforeFor(sku)}T00:00:00Z`).getTime() - anchorMs) / DAY_MS);
}
