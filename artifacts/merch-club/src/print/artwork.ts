import { printImportDate, productPath, type PrintProduct, type PrintVariant } from './catalog';

export const isPrintedYardSign = (p: PrintProduct) => p.section === 'yard-signs' && !/^Economy Stakes/i.test(p.title);
export function productionGuidance(p: PrintProduct) {
  const published = p.facts.find(f => /\b(?:production time|standard production|turnaround|produced)\b/i.test(f) && /(?:\d+\s*(?:business\s*)?days?|24[ -]?hours?)/i.test(f));
  return {
    status: published ? 'published_guidance' : 'confirmation_required',
    estimate: published ? published.split(/(?<=\.)\s/)[0].slice(0, 300) : null,
    starts_after: 'artwork_approval', excludes_transit: true,
    rush: isPrintedYardSign(p) ? 'Ask about same-day shipping on qualifying print-ready orders. Cutoff, quantity and capacity apply.' : 'Ask about rush availability for your configuration.',
    source: published ? 'published_product_description' : 'project_confirmation',
  };
}

function dimensions(value: string) {
  value = value.replace(/[“”]/g, '"').replace(/[‘’]/g, "'");
  const m = /(\d+(?:\.\d+)?)\s*(''|"|″|inches?|ft|feet|')?\s*[x×]\s*(\d+(?:\.\d+)?)\s*(''|"|″|inches?|ft|feet|')/i.exec(value);
  if (!m) return null;
  const unit = m[4]?.toLowerCase();
  if (m[2] && m[2] !== m[4]) return null;
  const factor = unit === "'" || unit === 'ft' || unit === 'feet' ? 12 : 1;
  return { width_in: Number(m[1]) * factor, height_in: Number(m[3]) * factor, source_label: m[0] };
}
function stableId(url: string) {
  let n = 2166136261;
  for (const c of url) { n ^= c.charCodeAt(0); n = Math.imul(n, 16777619); }
  return (n >>> 0).toString(16).padStart(8, '0');
}
export function artworkManifest(product: PrintProduct, variant?: PrintVariant) {
  const sizeIndex = product.options.findIndex(o => /^size$/i.test(o.name.trim()));
  const sizeLabel = sizeIndex >= 0 && variant ? variant.values[sizeIndex] : product.title;
  const finished = dimensions(sizeLabel);
  const safeArea = isPrintedYardSign(product) && product.facts.some(f => /0\.25.*edge/i.test(f)) ? 0.25 : null;
  return {
    schema_version: '1.0', product_id: product.id, variant_id: variant?.id ?? null,
    product_url: 'https://merchclub.com' + productPath(product),
    selected_options: variant ? Object.fromEntries(product.options.map((o, i) => [o.name, variant.values[i]])) : null,
    finished_product_size: finished,
    // A booth footprint or finished sign size does not certify the print-file artboard.
    artboard_size: null, bleed_in: null, minimum_raster_dpi: null,
    safe_area: safeArea === null ? null : { inset_in: safeArea, source: 'published_product_note' },
    quantity: variant ? { units_per_pack: variant.packSize, fixed_bundle: variant.fixedQuantity, order_in_multiples_of: variant.packSize } : null,
    accepted_upload_formats: ['pdf', 'ai', 'eps', 'svg', 'jpg', 'png', 'webp'],
    templates: product.templates.map(t => ({
      template_id: product.id + ':template:' + stableId(t.url), label: t.label, url: t.url,
      resource_type: /\.pdf(?:\?|$)/i.test(t.url) ? 'pdf' : /dropbox\.com\/(?:scl\/fo|sh\/)/.test(t.url) ? 'template_collection' : 'supplier_resource',
      variant_match: 'not_verified', checksum_sha256: null,
    })),
    template_status: product.templates.length ? 'selection_requires_confirmation' : 'request_selected_size_template',
    requires_artwork_approval: true, print_ready_verified: false,
    instructions: [
      'Use the template for the exact selected size, sides and hardware configuration.',
      'Confirm artboard, bleed, safe area, resolution and color requirements with that template.',
      'Keep template guides on a separate layer and remove all non-printing guides from the production export.',
      'Outline fonts, embed linked artwork and preserve the approved text, dimensions and brand colors.',
      'A generated image or 3D mockup is a preview. It is not automatically a print-ready production file.',
      'Merch Club confirms the production file and proof before printing.',
    ],
    production: productionGuidance(product),
    checked_at: printImportDate,
  };
}

export function productStructuredData(p: PrintProduct) {
  return {
    '@context': 'https://schema.org', '@type': 'ProductGroup',
    '@id': 'https://merchclub.com' + productPath(p) + '#product',
    name: p.title, description: p.description, productGroupID: p.id,
    image: p.images.map(i => i.src), url: 'https://merchclub.com' + productPath(p),
    category: p.category,
    variesBy: p.options.map(o => /^size$/i.test(o.name) ? 'https://schema.org/size' : o.name),
    hasVariant: p.variants.map(v => ({
      '@type': 'Product', name: p.title + (v.label === 'Default Title' ? '' : ' — ' + v.label),
      sku: p.id + ':' + v.id, url: 'https://merchclub.com' + productPath(p) + '?variant=' + v.id,
      image: v.image || p.images[0]?.src,
      additionalProperty: p.options.map((o, i) => ({ '@type': 'PropertyValue', name: o.name, value: v.values[i] })),
    })),
    subjectOf: { '@type': 'DigitalDocument', name: 'Artwork specifications and template references', encodingFormat: 'application/json', url: 'https://merchclub.com/api/print/products/' + p.handle + '/artwork' },
    // Offers are added when exact configurations are checkoutable at confirmed prices.
  };
}
