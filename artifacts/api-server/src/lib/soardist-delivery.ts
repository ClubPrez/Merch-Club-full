import { dollarsToCents, sellingShippingCents } from './print-pricing';

// Public storefront contracts verified against SOARDIST's current calculator.
// These reads never use a customer session or send our account key to web endpoints.
const origin = 'https://www.soardistusa.com';
let cached: { at: number; body: any } | undefined;
let pending: Promise<any> | undefined;
async function read(path: string, body?: unknown) {
  const response = await fetch(origin + path, {
    method: body ? 'POST' : 'GET', signal: AbortSignal.timeout(10_000),
    headers: { Accept: 'application/json', 'User-Agent': 'Mozilla/5.0', ...(body ? { 'Content-Type': 'application/json' } : {}) },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!response.ok) throw new Error('Delivery estimate unavailable.');
  return response.json();
}
async function metadata() {
  if (cached && Date.now() - cached.at < 300_000) return cached.body;
  if (!pending) pending = read('/catalog.json').then(body => {
    if (!Array.isArray(body.prods) || !Array.isArray(body.cats)) throw new Error('Delivery metadata unavailable.');
    cached = { at: Date.now(), body }; return body;
  }).finally(() => { pending = undefined; });
  return pending;
}

export function quantityProduction(addons: any[], quantity: number): string | null {
  const labels = (addons || []).filter(a => /^(?:production time|turnaround(?: time)?)$/i.test(String(a.t || '').trim()))
    .flatMap(a => Array.isArray(a.items) ? a.items : []);
  const matches = labels.flatMap(item => {
    const label = String(item.t || '');
    const days = /^(\d+)\s*business\s*days?\b/i.exec(label);
    const range = /(\d+)\s*[-–]\s*(\d+)\s*(?:pcs|pieces)\b/i.exec(label);
    // Never repair typos, fill missing quantity bands or assume a paid rush option.
    if (!days || !range || Number(item.p) !== 0) return [];
    const lo = Number(range[1]), hi = Number(range[2]);
    return lo <= hi && quantity >= lo && quantity <= hi ? [Number(days[1])] : [];
  });
  const unique = [...new Set(matches)];
  return unique.length === 1 && unique[0] > 0 && unique[0] <= 60 ? `${unique[0]} business ${unique[0] === 1 ? 'day' : 'days'}` : null;
}

export type ShippingOption = { method: string; label: string; amountCents: number };
export async function deliveryEstimate(handle: string, title: string, quantity: number, packSize: number, zip: string) {
  const catalog = await metadata();
  const product = catalog.prods.find((p: any) => p.h === handle);
  const index = product?.v?.findIndex((v: any) => v[0] === title);
  if (!product || !Number.isInteger(index) || index < 0) throw new Error('Configuration changed.');
  const productionTime = quantityProduction(product.a, quantity);
  if (!zip) return { productionTime, shippingOptions: [] as ShippingOption[] };
  const group = catalog.cats.find((g: any) => g.s?.some((s: any) => s.p?.includes(handle)))?.k;
  const groundOnly = /yard[\s-]?sign/i.test(handle) || group === 'global';
  let response: any;
  try {
    response = await read('/api/ship-rates', {
      jobs: [{ h: handle, sel: { vi: index, qty: quantity / packSize }, ship: { method: 'ground', addr: { zip: zip.slice(0, 5) } } }],
    });
  } catch { return { productionTime, shippingOptions: [] as ShippingOption[] }; }
  // One configured job, one rate record. A missing rate is never free shipping.
  const rates = Array.isArray(response.rates) && response.rates.length === 1 ? response.rates[0] : null;
  const methods = groundOnly ? ['ground'] : ['ground', '2day', 'overnight'];
  const names: Record<string, string> = { ground: 'FedEx Ground', '2day': 'FedEx 2Day', overnight: 'FedEx Overnight' };
  const shippingOptions = methods.flatMap(method => {
    const cents = dollarsToCents(rates?.[method]);
    return cents === null ? [] : [{ method, label: names[method], amountCents: sellingShippingCents(cents)! }];
  });
  return { productionTime, shippingOptions };
}
