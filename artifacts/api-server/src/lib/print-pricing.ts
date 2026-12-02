// Integer money at all supplier boundaries. Product cost / .60 is a 40% gross margin.
// Shipping is a separate 6% markup. Do not run shipping through the product divisor.
export function sellingProductCents(costCents: number): number {
  assertCents(costCents);
  return Math.round(costCents * 5 / 3);
}
export function sellingShippingCents(costCents: number | null): number | null {
  if (costCents === null) return null;
  assertCents(costCents);
  return Math.round(costCents * 106 / 100);
}
function assertCents(n: number) {
  if (!Number.isSafeInteger(n) || n < 0 || n > 100_000_000) throw new Error('Invalid supplier amount.');
}
export function dollarsToCents(value: unknown): number | null {
  if ((typeof value !== 'string' && typeof value !== 'number') || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) && n >= 0 && n <= 1_000_000 ? Math.round(n * 100) : null;
}
export function checkedQuantity(variant: { packSize: number; fixedQuantity: boolean }, value: unknown): number {
  const q = Number(value);
  if (!Number.isSafeInteger(q) || q < 1 || q > 100_000 || q % variant.packSize || (variant.fixedQuantity && q !== variant.packSize)) {
    throw new Error(`Choose a quantity in multiples of ${variant.packSize}.`);
  }
  return q;
}
