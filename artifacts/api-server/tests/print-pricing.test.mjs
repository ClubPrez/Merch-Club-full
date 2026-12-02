import test from 'node:test';
import assert from 'node:assert/strict';
import { sellingProductCents, sellingShippingCents, checkedQuantity, dollarsToCents } from '../src/lib/print-pricing.ts';

test('product and freight use separate approved pricing rules', () => {
  assert.equal(sellingProductCents(6000), 10000);
  assert.equal(sellingShippingCents(1500), 1590);
  assert.equal(sellingShippingCents(0), 0);
  assert.equal(sellingShippingCents(null), null);
  assert.equal(sellingProductCents(2900), 4833);
  for (const n of [NaN, Infinity, -1, 0.1, 100000001]) assert.throws(() => sellingProductCents(n));
});
test('sign sheet and fixed-quantity bundles cannot silently turn into individual units', () => {
  const sheet = { packSize: 10, fixedQuantity: false };
  assert.equal(checkedQuantity(sheet, 50), 50);
  assert.throws(() => checkedQuantity(sheet, 51));
  assert.throws(() => checkedQuantity(sheet, 0));
  assert.throws(() => checkedQuantity(sheet, 12.5));
  const bundle = { packSize: 300, fixedQuantity: true };
  assert.equal(checkedQuantity(bundle, 300), 300);
  assert.throws(() => checkedQuantity(bundle, 600));
});
test('money parsing rejects missing or invalid amounts and preserves free shipping', () => {
  assert.equal(dollarsToCents('29.00'), 2900);
  assert.equal(dollarsToCents(0), 0);
  for (const n of [null, undefined, '', NaN, -1, {}, true]) assert.equal(dollarsToCents(n), null);
});
