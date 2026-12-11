import { rainierMens, rainierWomens } from "./hologic-additional-options";

export const ORDER_SIZES = ["XS", "S", "M", "L", "XL", "2XL"] as const;
export type OrderSize = (typeof ORDER_SIZES)[number];
export type SizeRun = Record<OrderSize, number>;

export const RAINIER_PRICING = {
  unitPrice: 164.42,
  msrp: 200,
  get savingsPerUnit(): number {
    return Number((this.msrp - this.unitPrice).toFixed(2));
  },
  get savingsPercent(): number {
    return Math.round(((this.msrp - this.unitPrice) / this.msrp) * 100);
  },
} as const;

export const sumRun = (run: SizeRun): number =>
  ORDER_SIZES.reduce((total, size) => total + run[size], 0);

const addRuns = (a: SizeRun, b: SizeRun): SizeRun =>
  ORDER_SIZES.reduce((acc, size) => {
    acc[size] = a[size] + b[size];
    return acc;
  }, {} as SizeRun);

const makeRun = (partial: Partial<SizeRun>): SizeRun =>
  ORDER_SIZES.reduce((acc, size) => {
    acc[size] = partial[size] ?? 0;
    return acc;
  }, {} as SizeRun);

/** 2026 Champions Club vests ordered last year */
export const history2026Mens = makeRun({ S: 5, M: 15, L: 20, XL: 20, "2XL": 10 });
export const history2026WomensFirstOrder = makeRun({ XS: 3, S: 9, M: 10, L: 2 });
export const history2026WomensAdditionalOrder = makeRun({ XS: 5, S: 10, M: 15, L: 10, XL: 10, "2XL": 5 });
export const history2026Womens = addRuns(history2026WomensFirstOrder, history2026WomensAdditionalOrder);

/** Requested after the 2026 program ended (Nov 2026) */
export const postProgram2026RequestsMens = makeRun({ L: 2, "2XL": 1 });
export const postProgram2026RequestsWomens = makeRun({ S: 2 });

/** 2027 Rainier — Option A: Match last year (2026 orders + 5 post-program requests) */
export const option2027AMens = addRuns(history2026Mens, postProgram2026RequestsMens);
export const option2027AWomens = addRuns(history2026Womens, postProgram2026RequestsWomens);

/** 2027 Rainier — Option B extras (+10 jackets in highest-demand sizes) */
export const option2027BExtrasMens = makeRun({ M: 1, L: 2, XL: 2 });
export const option2027BExtrasWomens = makeRun({ S: 2, M: 2, L: 1 });

/** 2027 Rainier — Option B: Match + 10 on hand */
export const option2027BMens = addRuns(option2027AMens, option2027BExtrasMens);
export const option2027BWomens = addRuns(option2027AWomens, option2027BExtrasWomens);

/** 2026 Sales Leadership quarter-zips (separate program, reference only) */
export const salesLeadership2026Mens = makeRun({ M: 7, L: 10, XL: 9, "2XL": 7 });
export const salesLeadership2026Womens = makeRun({ S: 5, M: 6, L: 5, XL: 5 });

export const orderPlanTotals = {
  history2026: {
    mens: sumRun(history2026Mens),
    womensFirst: sumRun(history2026WomensFirstOrder),
    womensAdditional: sumRun(history2026WomensAdditionalOrder),
    womens: sumRun(history2026Womens),
    grand: sumRun(history2026Mens) + sumRun(history2026Womens),
    postProgramRequests: sumRun(postProgram2026RequestsMens) + sumRun(postProgram2026RequestsWomens),
  },
  optionA: {
    mens: sumRun(option2027AMens),
    womens: sumRun(option2027AWomens),
    grand: sumRun(option2027AMens) + sumRun(option2027AWomens),
  },
  optionB: {
    mens: sumRun(option2027BMens),
    womens: sumRun(option2027BWomens),
    extras: sumRun(option2027BExtrasMens) + sumRun(option2027BExtrasWomens),
    grand: sumRun(option2027BMens) + sumRun(option2027BWomens),
  },
  salesLeadership2026: {
    mens: sumRun(salesLeadership2026Mens),
    womens: sumRun(salesLeadership2026Womens),
    grand: sumRun(salesLeadership2026Mens) + sumRun(salesLeadership2026Womens),
  },
} as const;

/** Normalize inventory size labels so 2XL and XXL match cleanly. */
const normalizeSize = (size: string): string => {
  const upper = size.trim().toUpperCase();
  if (upper === "XXL" || upper === "2XL") return "2XL";
  return upper;
};

const parseQty = (q: number | string): number => {
  if (typeof q === "number") return Number.isFinite(q) ? q : 0;
  const parsed = Number.parseInt(q.replace(/[^0-9]/g, ""), 10);
  return Number.isFinite(parsed) ? parsed : 0;
};

const toStockMap = (rows?: { size: string; quantity: number | string }[]): Record<string, number> => {
  const map: Record<string, number> = {};
  if (!rows) return map;
  for (const row of rows) {
    const key = normalizeSize(row.size);
    map[key] = (map[key] ?? 0) + parseQty(row.quantity);
  }
  return map;
};

export interface StockCheckRow {
  size: OrderSize;
  needed: number;
  available: number;
  covered: boolean;
  shortfall: number;
}

const buildStockCheck = (run: SizeRun, stockMap: Record<string, number>): StockCheckRow[] =>
  ORDER_SIZES.filter((size) => run[size] > 0).map((size) => {
    const needed = run[size];
    const available = stockMap[normalizeSize(size)] ?? 0;
    const shortfall = Math.max(0, needed - available);
    return {
      size,
      needed,
      available,
      covered: available >= needed,
      shortfall,
    };
  });

const mensStockMap = toStockMap(rainierMens.inventory);
const womensPrimaryRows = rainierWomens.inventory ?? rainierWomens.inventoryGroups?.[0]?.inventory;
const womensAltRows = rainierWomens.inventoryGroups?.[1]?.inventory;
const womensStockMap = toStockMap(womensPrimaryRows);
const womensAltStockMap = toStockMap(womensAltRows);

export const stockCheckOptionB = {
  mens: buildStockCheck(option2027BMens, mensStockMap),
  womens: buildStockCheck(option2027BWomens, womensStockMap),
  womensXlAltAvailable: womensAltStockMap["XL"] ?? 0,
};

export const womensXlStockCheck = stockCheckOptionB.womens.find((r) => r.size === "XL") ?? null;

export const formatUsd = (amount: number): string =>
  amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

export const formatWholeUsd = (amount: number): string =>
  amount.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  });
