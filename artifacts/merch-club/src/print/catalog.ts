import snapshot from './catalog.json';

export const printProducts = snapshot.products;
export type PrintProduct = (typeof printProducts)[number];
export type PrintVariant = PrintProduct['variants'][number];
export const printImportDate = snapshot.importedAt;
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const productPath = (p: PrintProduct) => `/${p.section}/${p.handle}`;
export const printCategories = [...new Set(printProducts.filter(p => p.section === 'trade-show').map(p => p.category))];
export const unitCents = (v: PrintVariant) => v.sellingPackCents === null ? null : v.sellingPackCents / v.packSize;
export function lowestVariant(p: PrintProduct) {
  return p.variants.filter(v => v.available && (v.sellingPackCents ?? 0) > 0)
    .sort((a, b) => unitCents(a)! - unitCents(b)!)[0];
}
export const printMoney = (cents: number) => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(cents / 100);
export const sectionProducts = (section: string, category = '') => printProducts.filter(p => p.section === section && (!category || slug(p.category) === category));
export const printPageSize = 24;
// The supplier publishes better bulk prices as separate quantity-bundle listings.
// Use the matching bundle for an exact size/sides/stakes/quantity combination.
export function priceConfiguration(product: PrintProduct, variant: PrintVariant, quantity: number) {
  if (product.handle !== 'yard-sign-and-h-stake-1') return { product, variant };
  const size = /^(\d+)\D*x\D*(\d+)/i.exec(variant.values[0] || '');
  const handle = size ? `yard-sign-and-h-stake-${size[1]}-x-${size[2]}` : '';
  const bundle = printProducts.find(p => p.handle === handle);
  const match = bundle?.variants.find(v => v.fixedQuantity && v.packSize === quantity && v.values[1] === variant.values[1] && v.available && (v.sellingPackCents ?? 0) > 0);
  const originalTotal = variant.sellingPackCents === null ? Infinity : variant.sellingPackCents * quantity / variant.packSize;
  const bundleTotal = match?.sellingPackCents ?? Infinity;
  return bundle && match && bundleTotal < originalTotal ? { product: bundle, variant: match } : { product, variant };
}
export const printRouteMeta = [
  { path: '/yard-signs', title: 'Custom Yard Signs & H-Stakes', description: 'Custom yard signs for local businesses, franchises, real estate and campaigns. Compare sizes, printing options and quantity pricing with Merch Club.', image: printProducts.find(p => p.handle === 'yard-sign-and-h-stake-1')?.images[0]?.src },
  ...['', ...printCategories.map(slug)].flatMap(category => {
    const items = sectionProducts('trade-show', category);
    return Array.from({ length: Math.max(1, Math.ceil(items.length / printPageSize)) }, (_, i) => ({
      path: '/trade-show' + (category ? '/category/' + category : '') + (i ? '/page/' + (i + 1) : ''),
      title: (category ? items[0]?.category : 'Trade Show Displays & Event Essentials') + (i ? ' · Page ' + (i + 1) : ''),
      description: 'Build your brand presence with custom displays, booth kits, banners, table covers, tents and event print from Merch Club.', image: items[0]?.images[0]?.src,
    }));
  }),
  ...printProducts.map(p => ({ path: productPath(p), title: p.title, description: p.description, image: p.images[0]?.src, productId: p.id })),
];
