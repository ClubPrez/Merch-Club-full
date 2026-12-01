import { readFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { resolve } from 'node:path';

const productPath = new URL('../src/catalog/products.json', import.meta.url);
{
  const path = process.argv[2];
  if (!path || path.startsWith('--')) throw new Error('Usage: node scripts/catalog-import.mjs <supplier-snapshot.jsonl>');
  const source = pathToFileURL(resolve(path));
  const input = (await readFile(source, 'utf8')).trim().split('\n').map(line => JSON.parse(line));
  const catalog = new Map();
  for (const [department, sku, title, , quantities, prices] of input) {
    const id = sku.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const tiers = quantities.map((quantity, index) => ({
      quantity: Number(quantity.replaceAll(',', '')),
      price: Number(prices[index].replace(/[$,]/g, '')),
    }));
    if (!id || !title || tiers.some(tier => tier.quantity < 1 || !Number.isFinite(tier.price))) {
      throw new Error('Invalid listing: ' + sku);
    }
    const product = catalog.get(id) ?? { id, sku, title, departments: [], tiers };
    if (product.sku !== sku || product.title !== title || JSON.stringify(tiers) !== JSON.stringify(product.tiers)) {
      throw new Error('Conflicting product identifier: ' + sku);
    }
    if (!product.departments.includes(department)) product.departments.push(department);
    catalog.set(id, product);
  }
  if (!catalog.size) throw new Error('The supplier snapshot contains no products.');
  await writeFile(productPath, JSON.stringify([...catalog.values()]) + '\n');
  console.log('Imported ' + catalog.size + ' products.');
}
