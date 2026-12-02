import { Router } from 'express';
import { rateLimit } from '../lib/rate-limit';
import { checkedQuantity, dollarsToCents, sellingProductCents, sellingShippingCents } from '../lib/print-pricing';
import catalog from '../../../merch-club/src/print/catalog.json';
import { priceConfiguration } from '../../../merch-club/src/print/catalog';
import { productionGuidance } from '../../../merch-club/src/print/artwork';
import { deliveryEstimate, type ShippingOption } from '../lib/soardist-delivery';

const router = Router();
const limit = rateLimit({ windowMs: 60_000, max: 20, message: 'Please wait a moment before updating your estimate.' });
const cache = new Map<string, { at: number; body: any }>();
async function json(url: string, options: RequestInit = {}) {
  const response = await fetch(url, { ...options, signal: AbortSignal.timeout(10_000), headers: { Accept: 'application/json', ...options.headers } });
  if (!response.ok) throw new Error('Supplier pricing is temporarily unavailable.');
  return response.json();
}
async function publicProduct(handle: string) {
  const hit = cache.get(handle);
  if (hit && Date.now() - hit.at < 300_000) return hit.body;
  const body = await json(`https://b2b.soardistusa.com/products/${encodeURIComponent(handle)}.json`);
  if (!body?.product || body.product.handle !== handle) throw new Error('Product data unavailable.');
  if (cache.size >= 600) cache.clear();
  cache.set(handle, { at: Date.now(), body: body.product });
  return body.product;
}

router.post('/print/quote', limit, async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const product = catalog.products.find(p => p.handle === req.body?.handle);
  const variant = product?.variants.find(v => v.id === req.body?.variantId);
  if (!product || !variant) { res.status(400).json({ error: 'Choose an available product configuration.' }); return; }
  if (product.requiresQuote) { res.status(422).json({ error: 'This item is made to your dimensions. Send your project details for a complete quote.' }); return; }
  let quantity: number;
  try { quantity = checkedQuantity(variant, req.body?.quantity); }
  catch (e) { res.status(400).json({ error: (e as Error).message }); return; }
  const zip = String(req.body?.zip ?? '').trim();
  if (zip && !/^\d{5}(?:-\d{4})?$/.test(zip)) { res.status(400).json({ error: 'Enter a valid US ZIP code.' }); return; }
  try {
    const priced = priceConfiguration(product, variant, quantity);
    const pricingProduct = priced.product; const pricingVariant = priced.variant;
    // Independent reads run together so both two-request chains fit the function timeout.
    const deliveryPromise = deliveryEstimate(pricingProduct.handle, pricingVariant.label, quantity, pricingVariant.packSize, zip).catch(() => null);
    let costCents: number | null = null;
    let shippingCostCents: number | null = null;
    let productionTime: string | null = null;
    let productionSource: string | null = null;
    let shippingOptions: ShippingOption[] = [];
    let source = 'published-catalog';
    // Live reads use the account key. Sandbox prices are never used on the public website.
    const liveKey = process.env.SOARDIST_LIVE_KEY;
    if (liveKey?.startsWith('sd_live_')) {
      const headers = { Authorization: `Bearer ${liveKey}`, 'Content-Type': 'application/json' };
      const raw = await json(`https://www.soardistusa.com/api/v1/products/${encodeURIComponent(pricingProduct.handle)}`, { headers });
      const detail = raw.product ?? raw;
      // Shopify and API variant positions may differ. Match the supplier title first, then use its actual index.
      const match = detail.variants?.find((v: any) => v.title === pricingVariant.label && Number.isInteger(v.index));
      if (!match) throw new Error('This configuration needs a project quote.');
      const quote = await json('https://www.soardistusa.com/api/v1/quote', {
        method: 'POST', headers,
        body: JSON.stringify({ items: [{ handle: pricingProduct.handle, variant: match.index, qty: quantity / pricingVariant.packSize }], ...(zip ? { ship_to: { country: 'US', zip } } : {}) }),
      });
      if (!Array.isArray(quote.items) || quote.items.length !== 1 || quote.items[0].handle !== pricingProduct.handle) throw new Error('Please request a project quote for this configuration.');
      costCents = dollarsToCents(quote.items[0].amount);
      productionTime = typeof quote.items[0].production_time === 'string' ? quote.items[0].production_time.slice(0, 100) : null;
      if (productionTime) productionSource = 'supplier_quote';
      // Only an explicit shipping amount for the requested destination is usable. Unknown remains null.
      if (zip) shippingCostCents = dollarsToCents(quote.shipping_cost ?? quote.shipping?.amount);
      source = 'account-api';
    } else {
      const fresh = await publicProduct(pricingProduct.handle);
      const current = fresh.variants?.find((v: any) => String(v.id) === pricingVariant.id);
      if (!current || current.available === false || current.title !== pricingVariant.label) throw new Error('This configuration needs a project quote.');
      const packCostCents = dollarsToCents(current.price);
      if (packCostCents !== null) costCents = packCostCents * (quantity / pricingVariant.packSize);
    }
    if (costCents === null || costCents <= 0) throw new Error('Please request a project quote for this configuration.');
    // Shipping is a separate calculator on the supplier storefront, not a quote field.
    // Its failure must not erase a successful account price check.
    const delivery = await deliveryPromise;
    if (delivery) {
      shippingOptions = delivery.shippingOptions;
      if (!productionTime && delivery.productionTime) { productionTime = delivery.productionTime; productionSource = 'published_quantity_guidance'; }
    }
    const subtotalCents = sellingProductCents(costCents);
    const shippingCents = shippingOptions.find(o => o.method === 'ground')?.amountCents ?? sellingShippingCents(shippingCostCents);
    const publishedProduction = productionGuidance(product);
    res.json({
      handle: product.handle, variantId: variant.id, quantity, subtotalCents,
      unitCents: subtotalCents / quantity, shippingCents,
      totalBeforeTaxCents: shippingCents === null ? null : subtotalCents + shippingCents,
      productionTime: productionTime || publishedProduction.estimate, productionStatus: productionSource || publishedProduction.status,
      productionStartsAfter: 'artwork_approval', transitIncluded: false,
      shippingOptions, shippingService: shippingCents === null ? null : 'FedEx Ground',
      shippingMessage: shippingCents === null ? 'A destination-specific shipping quote is required before payment.' : 'Estimated for the requested destination.',
      source, estimated: true, currency: 'USD', quotedAt: new Date().toISOString(),
      shippingStatus: shippingCents === null ? 'pending' : 'estimated',
    });
  } catch {
    // Never send the supplier body, wholesale amount or credential back to the browser.
    res.status(503).json({ error: 'We’re checking this configuration. Send your project details and we’ll confirm pricing and shipping.' });
  }
});

export default router;
