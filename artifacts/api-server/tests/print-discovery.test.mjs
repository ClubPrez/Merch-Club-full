import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { readFileSync } from 'node:fs';
import app from '../dist/vercel/serverless.mjs';
const products = JSON.parse(readFileSync(new URL('../../merch-club/src/print/catalog.json', import.meta.url))).products;
const p = products.find(p => p.handle === 'yard-sign-and-h-stake-1');
const hidden = 'yard-sign-and-h-stake-24-x-36';
const originalFetch = globalThis.fetch;
let server, origin;
before(async () => {
  process.env.SUPABASE_URL = 'https://discovery-test.invalid';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-fixture-not-a-secret';
  globalThis.fetch = async (url, init) => String(url).startsWith('https://discovery-test.invalid/') ? Response.json([{ name: `soardist--${hidden}--1796170000000-00000000-0000-0000-0000-000000000000--hidden.json` }]) : originalFetch(url, init);
  server = createServer(app); await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  origin = `http://127.0.0.1:${server.address().port}/api/print`;
});
after(async () => { globalThis.fetch = originalFetch; delete process.env.SUPABASE_URL; delete process.env.SUPABASE_SERVICE_ROLE_KEY; await new Promise(r => server.close(r)); });
const get = async path => { const r = await originalFetch(origin + path); return { status: r.status, body: await r.json() }; };
test('discovery describes supported tools without claiming a checkout integration', async () => {
  const schema = await get('/openapi.json'); assert.equal(schema.body.openapi, '3.1.0'); assert.ok(schema.body.paths['/print/products/{handle}/artwork']);
  const detail = await get('/products/' + p.handle); assert.equal(detail.status, 200); assert.equal(detail.body.checkoutable, false);
  assert.equal(detail.body.variants[0].availability, 'requires_confirmation'); assert.equal('costCents' in detail.body, false);
});
test('selected artwork size and pack rules are explicit, unknown production fields remain unknown', async () => {
  const spec = await get('/products/' + p.handle + '/artwork?variant_id=' + p.variants[0].id);
  assert.equal(spec.status, 200); assert.equal(spec.body.finished_product_size.width_in, 24); assert.equal(spec.body.finished_product_size.height_in, 18);
  assert.equal(spec.body.quantity.units_per_pack, 10); assert.equal(spec.body.artboard_size, null); assert.equal(spec.body.bleed_in, null);
  assert.equal(spec.body.print_ready_verified, false); assert.equal(spec.body.requires_artwork_approval, true);
  assert.equal((await get('/products/' + p.handle + '/artwork?variant_id=wrong')).status, 400);
});
test('hidden products stay out of discovery, details and template endpoints', async () => {
  const list = await get('/products?section=yard-signs'); assert.equal(list.status, 200); assert.equal(list.body.products.some(p => p.product_id.endsWith(hidden)), false);
  assert.equal((await get('/products/' + hidden)).status, 404); assert.equal((await get('/products/' + hidden + '/artwork')).status, 404);
});
