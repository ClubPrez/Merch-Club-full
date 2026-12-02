import { Router } from 'express';
import { printProducts, productPath, printImportDate } from '../../../merch-club/src/print/catalog';
import { artworkManifest } from '../../../merch-club/src/print/artwork';
import { readReviewStates } from '../lib/catalog-review';

const router = Router();
const origin = 'https://merchclub.com';
router.get('/print/openapi.json', (_req, res) => res.json({
  openapi: '3.1.0', info: { title: 'Merch Club print discovery', version: '1.0.0', description: 'Product discovery, configuration-specific artwork references and estimated quotes. Purchases and artwork approval require the Merch Club project process.' },
  servers: [{ url: origin + '/api' }],
  paths: {
    '/print/products': { get: { operationId: 'findPrintProducts', summary: 'Search the current visible catalog', parameters: ['q', 'section', 'page'].map(name => ({ name, in: 'query', schema: { type: 'string' } })), responses: { '200': { description: 'Visible products with stable IDs and product URLs.' }, '503': { description: 'Catalog visibility unavailable.' } } } },
    '/print/products/{handle}': { get: { operationId: 'getPrintProduct', summary: 'Get exact variants and their artwork links', parameters: [{ name: 'handle', in: 'path', required: true, schema: { type: 'string' } }], responses: { '200': { description: 'Product, variants, images, estimated prices and checkout eligibility.' }, '404': { description: 'Product not in current collection.' } } } },
    '/print/products/{handle}/artwork': { get: { operationId: 'getArtworkSpecifications', summary: 'Read artwork requirements and template verification status', parameters: [{ name: 'handle', in: 'path', required: true, schema: { type: 'string' } }, { name: 'variant_id', in: 'query', schema: { type: 'string' } }], responses: { '200': { description: 'Selected size, quantity rules, template resources and unknowns.' }, '400': { description: 'Unknown variant.' } } } },
    '/print/quote': { post: { operationId: 'estimatePrintProject', summary: 'Recheck estimated product pricing and shipping when available', requestBody: { required: true, content: { 'application/json': { schema: { type: 'object', required: ['handle', 'variantId', 'quantity'], properties: { handle: { type: 'string' }, variantId: { type: 'string' }, quantity: { type: 'integer', minimum: 1 }, zip: { type: 'string' } } } } } }, responses: { '200': { description: 'Estimated selling prices. Null shipping or production means confirmation is required. No order is created.' }, '400': { description: 'Invalid product, variant, quantity or ZIP.' }, '422': { description: 'Custom dimensions require a project quote.' }, '503': { description: 'Price check unavailable.' } } } },
  },
}));
router.get(['/print/products', '/print/products/:handle', '/print/products/:handle/artwork'], async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const states = await readReviewStates();
    const visible = printProducts.filter(p => states[p.id] !== 'hidden');
    const handle = req.params.handle;
    if (!handle) {
      const q = typeof req.query.q === 'string' ? req.query.q.toLowerCase().slice(0, 160) : '';
      const section = typeof req.query.section === 'string' ? req.query.section : '';
      const page = Math.max(1, Math.min(1000, Number.parseInt(String(req.query.page ?? '1'), 10) || 1));
      const matches = visible.filter(p => (!section || p.section === section) && (!q || `${p.title} ${p.category}`.toLowerCase().includes(q)));
      res.json({ schema_version: '1.0', page, page_size: 24, total: matches.length, products: matches.slice((page - 1) * 24, page * 24).map(p => ({ product_id: p.id, title: p.title, category: p.category, url: origin + productPath(p), image: p.images[0]?.src, details_url: origin + '/api/print/products/' + p.handle })) }); return;
    }
    const p = visible.find(p => p.handle === handle);
    if (!p) { res.status(404).json({ error: 'Product is not in the current collection.' }); return; }
    const variantId = typeof req.query.variant_id === 'string' ? req.query.variant_id : undefined;
    const variant = variantId ? p.variants.find(v => v.id === variantId) : undefined;
    if (variantId && !variant) { res.status(400).json({ error: 'Choose a variant from this product.' }); return; }
    if (req.path.endsWith('/artwork')) { res.json(artworkManifest(p, variant)); return; }
    res.json({ schema_version: '1.0', product_id: p.id, title: p.title, description: p.description, url: origin + productPath(p), images: p.images, options: p.options,
      variants: p.variants.map(v => ({ item_id: p.id + ':' + v.id, variant_id: v.id, url: origin + productPath(p) + '?variant=' + v.id, image: v.image || p.images[0]?.src, options: Object.fromEntries(p.options.map((o, i) => [o.name, v.values[i]])), units_per_pack: v.packSize, fixed_bundle: v.fixedQuantity, estimated_pack_price: v.sellingPackCents === null ? null : (v.sellingPackCents / 100).toFixed(2), currency: 'USD', availability: 'requires_confirmation', artwork_url: origin + '/api/print/products/' + p.handle + '/artwork?variant_id=' + v.id })),
      price_status: 'catalog_estimate', catalog_updated_at: printImportDate, checkoutable: false, checkoutability_reason: 'Final pricing, shipping, artwork and payment are confirmed with the Merch Club project team.', continue_url: origin + productPath(p) + '#build-your-signs', requires_artwork_approval: true });
  } catch { res.status(503).json({ error: 'The current catalog could not be loaded. Please try again.' }); }
});
export default router;
