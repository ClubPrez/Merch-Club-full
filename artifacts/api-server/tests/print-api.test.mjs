import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import app from '../dist/vercel/serverless.mjs';

const products = JSON.parse(readFileSync(new URL('../../merch-club/src/print/catalog.json', import.meta.url))).products;
const product = products.find(p => p.handle === 'yard-sign-and-h-stake-1');
const variant = product.variants[0];
const fetchActual = globalThis.fetch;
let server, origin;
let supplierCalls = [];
let shipping = 15;
let calculatorRates = null;
let quoteProduction = '3 business days';
before(async () => {
  delete process.env.SOARDIST_LIVE_KEY;
  globalThis.fetch = async (url, init) => {
    if (String(url) === 'https://www.soardistusa.com/catalog.json') return Response.json({
      cats: [], prods: products.map(p => ({ h: p.handle, v: p.variants.map(v => [v.label]), a: [{ t: 'Production Time', items: [
        { t: '1 Business Day 10-100pcs', p: 0 }, { t: '2 Business Day 301-500pcs', p: 0 }, { t: '5 Business Day 20001-3000pcs', p: 0 },
      ] }] })),
    });
    if (String(url) === 'https://www.soardistusa.com/api/ship-rates') {
      supplierCalls.push({ url: String(url), body: JSON.parse(init.body), headers: init.headers });
      return calculatorRates === null ? Response.json({}, { status: 503 }) : Response.json({ rates: [calculatorRates] });
    }
    if (String(url).startsWith('https://b2b.soardistusa.com/')) {
      supplierCalls.push({ url: String(url) });
      const handle = /products\/([^/]+)\.json/.exec(String(url))[1];
      const selected = products.find(p => p.handle === handle);
      return Response.json({ product: { handle, variants: selected.variants.map(v => ({ id: v.id, title: v.label, price: '29.00', available: true })) } });
    }
    if (String(url).startsWith('https://www.soardistusa.com/api/v1/')) {
      supplierCalls.push({ url: String(url), body: init?.body ? JSON.parse(init.body) : null });
      if (String(url).endsWith('/quote')) return Response.json({ items: [{ handle: JSON.parse(init.body).items[0].handle, amount: 60, production_time: quoteProduction }], subtotal: 60, shipping_cost: shipping });
      const handle = String(url).split('/').at(-1);
      const selected = products.find(p => p.handle === handle);
      return Response.json({ handle, variants: selected.variants.map((v, i) => ({ index: 37 + i, title: v.label })) });
    }
    return fetchActual(url, init);
  };
  server = createServer(app); await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}`;
});
after(async () => { globalThis.fetch = fetchActual; delete process.env.SOARDIST_LIVE_KEY; await new Promise(resolve => server.close(resolve)); });
async function quote(body) {
  const r = await fetchActual(origin + '/api/print/quote', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ handle: product.handle, variantId: variant.id, quantity: 30, ...body }) });
  return { status: r.status, body: await r.json() };
}
test('public catalog recheck prices complete sign sheets and leaves shipping unknown', async () => {
  const r = await quote({ zip: '68124' });
  assert.equal(r.status, 200); assert.equal(r.body.subtotalCents, 14500);
  assert.equal(r.body.shippingCents, null); assert.equal(r.body.totalBeforeTaxCents, null);
  assert.equal(r.body.source, 'published-catalog');
  for (const key of ['costCents', 'supplierCost', 'raw', 'apiKey']) assert.equal(key in r.body, false);
});
test('bulk sign pricing selects the exact size, decoration and bundle quantity', async () => {
  const r = await quote({ quantity: 100 });
  assert.equal(r.status, 200);
  assert.equal(r.body.subtotalCents, 4833);
  assert.ok(supplierCalls.some(c => /yard-sign-and-h-stake-24-x-18\.json$/.test(c.url)));
});
test('a quantity listing never replaces a cheaper matching sheet configuration', async () => {
  const r = await quote({ quantity: 10 });
  assert.equal(r.status, 200); assert.equal(r.body.subtotalCents, 4833);
});
test('invalid quantities, products and ZIP codes never reach the supplier', async () => {
  const start = supplierCalls.length;
  for (const body of [{ quantity: 21 }, { quantity: 0 }, { quantity: -10 }, { quantity: 0.5 }, { handle: 'https://example.com' }, { variantId: 'wrong' }, { zip: 'bad zip' }]) assert.equal((await quote(body)).status, 400);
  assert.equal(supplierCalls.length, start);
});
test('account quote uses the matched API variant index and separate freight markup', async () => {
  process.env.SOARDIST_LIVE_KEY = 'sd_live_test_fixture_not_a_credential';
  const r = await quote({ zip: '68124' });
  assert.equal(r.status, 200); assert.equal(r.body.source, 'account-api');
  assert.equal(r.body.subtotalCents, 10000); assert.equal(r.body.shippingCents, 1590); assert.equal(r.body.totalBeforeTaxCents, 11590);
  const request = supplierCalls.find(c => c.url.endsWith('/quote'));
  assert.equal(request.body.items[0].variant, 37); assert.equal(request.body.items[0].qty, 3);
  assert.equal(supplierCalls.some(c => c.url.includes('/orders')), false);
  shipping = undefined;
  assert.equal((await quote({ zip: '68124' })).body.shippingCents, null);
});
test('the storefront calculator prices complete packs, filters unsupported air services and applies 6% once', async () => {
  quoteProduction = null;
  calculatorRates = { ground: 17.25, '2day': 24.9, overnight: 40.77 };
  const r = await quote({ zip: '68124' });
  assert.equal(r.status, 200); assert.equal(r.body.shippingCents, 1829);
  assert.equal(r.body.totalBeforeTaxCents, 11829);
  assert.deepEqual(r.body.shippingOptions, [{ method: 'ground', label: 'FedEx Ground', amountCents: 1829 }]);
  assert.equal(r.body.productionTime, '1 business day');
  assert.equal(r.body.productionStatus, 'published_quantity_guidance');
  const request = supplierCalls.filter(c => c.url.endsWith('/ship-rates')).at(-1);
  assert.equal(request.body.jobs[0].sel.qty, 3);
  assert.equal(request.body.jobs[0].sel.vi, 0);
  assert.equal(request.headers.Authorization, undefined);
  assert.equal(JSON.stringify(r.body).includes('sd_live_'), false);
});
test('missing rates remain unknown, explicit zero is free and production gaps remain unconfirmed', async () => {
  calculatorRates = {};
  let r = await quote({ zip: '68124', quantity: 200 });
  assert.equal(r.body.shippingCents, null); assert.equal(r.body.productionTime, null);
  calculatorRates = { ground: 0 };
  r = await quote({ zip: '68124', quantity: 350 });
  assert.equal(r.body.shippingCents, 0); assert.equal(r.body.productionTime, '2 business days');
  calculatorRates = null;
  r = await quote({ zip: '68124', quantity: 3000 });
  assert.equal(r.body.shippingCents, null); assert.equal(r.body.productionTime, null);
  assert.equal(supplierCalls.some(c => c.url.includes('/orders')), false);
});
