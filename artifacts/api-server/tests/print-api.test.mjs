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
before(async () => {
  delete process.env.SOARDIST_LIVE_KEY;
  globalThis.fetch = async (url, init) => {
    if (String(url).startsWith('https://b2b.soardistusa.com/')) {
      supplierCalls.push({ url: String(url) });
      const handle = /products\/([^/]+)\.json/.exec(String(url))[1];
      const selected = products.find(p => p.handle === handle);
      return Response.json({ product: { handle, variants: selected.variants.map(v => ({ id: v.id, title: v.label, price: '29.00', available: true })) } });
    }
    if (String(url).startsWith('https://www.soardistusa.com/api/v1/')) {
      supplierCalls.push({ url: String(url), body: init?.body ? JSON.parse(init.body) : null });
      if (String(url).endsWith('/quote')) return Response.json({ items: [{ handle: product.handle, amount: 60, production_time: '3 business days' }], subtotal: 60, shipping_cost: shipping });
      return Response.json({ handle: product.handle, variants: [{ index: 37, title: variant.label }] });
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
  assert.match(supplierCalls.at(-1).url, /yard-sign-and-h-stake-24-x-18\.json$/);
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
