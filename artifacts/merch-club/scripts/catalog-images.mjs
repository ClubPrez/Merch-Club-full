import { createHash } from 'node:crypto';
import { copyFile, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(fileURLToPath(new URL('../package.json', import.meta.url)));
const work = join(root, '.catalog-media');
const manifestPath = join(work, 'references.json');
const publishedPath = join(root, 'src', 'catalog', 'product-media.json');
const products = JSON.parse(await readFile(join(root, 'src', 'catalog', 'products.json'), 'utf8'));
const [command, id, reviewName] = process.argv.slice(2);
const model = 'gpt-image-2.5-sunburst';
const shots = [
  ['studio', 'A clean product hero on a matte light gray seamless background. Keep the reference camera angle, proportions and product color. Use clean, realistic shadows.'],
  ['detail', 'An editorial crop of an existing feature plainly visible in the original. Do not reveal an unseen side, interior, texture, logo area or functional detail. Keep the product on a neutral background.'],
  ['context', 'Place the same product and pose in a simple, realistic setting appropriate to its use. Keep the product unobstructed without people, text, additional products or invented branding.'],
];
const imageTypes = { '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp' };

const digest = buffer => createHash('sha256').update(buffer).digest('hex');
const readJson = async (file, fallback) => {
  try { return JSON.parse(await readFile(file, 'utf8')); }
  catch (error) { if (error.code === 'ENOENT' && fallback !== undefined) return fallback; throw error; }
};
const atomicWrite = async (file, value) => {
  const temporary = file + '.tmp-' + process.pid;
  await writeFile(temporary, value);
  await rename(temporary, file);
};
const relativeInside = (base, path) => {
  const absolute = resolve(base, path);
  if (!absolute.startsWith(base + sep)) throw new Error('References must be in the media workspace.');
  return absolute;
};
const isWebp = buffer => buffer.length > 12 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP';

const references = await readJson(manifestPath, {});
const published = await readJson(publishedPath, {});

if (command === 'queue') {
  const queue = products.filter(product => !id || product.id === id).map(product => ({
    id: product.id,
    sku: product.sku,
    title: product.title,
    status: published[product.id] ? 'published' : references[product.id]?.rightsNote ? 'reference-listed' : 'needs-approved-reference',
  }));
  if (!queue.length) throw new Error('Unknown product ID: ' + id);
  console.log(JSON.stringify(queue, null, 2));
} else if (command === 'generate' || command === 'approve') {
  const product = products.find(item => item.id === id);
  if (!product) throw new Error('Choose exactly one known product ID.');
  const reference = references[id];
  if (!reference?.rightsNote?.trim() || !reference.variant?.trim() || !reference.files?.length) {
    throw new Error('Add reference files, an exact variant, and a rights note for this SKU first.');
  }
  const files = await Promise.all(reference.files.map(async name => {
    const path = relativeInside(work, name);
    const type = imageTypes[extname(path).toLowerCase()];
    if (!type) throw new Error('Reference must be a PNG, JPEG, or WebP: ' + name);
    const data = await readFile(path);
    if (!data.length || data.length > 12_000_000) throw new Error('Invalid reference file size: ' + name);
    return { name, type, data };
  }));
  const signature = digest(JSON.stringify([reference.variant, files.map(file => [file.name, digest(file.data)])])).slice(0, 16);
  const directory = join(work, id, signature);
  await mkdir(directory, { recursive: true });
  const lock = join(work, '.lock');
  try { await mkdir(lock); }
  catch (error) { if (error.code === 'EEXIST') throw new Error('Another image job holds the media workspace lock.'); throw error; }

  try {
    if (command === 'generate') {
      const apiKey = process.env.OPENAI_API_KEY;
      if (!apiKey) throw new Error('Set OPENAI_API_KEY in the job environment.');
      for (const [shot, direction] of shots) {
        const output = join(directory, shot + '.webp');
        try { if (isWebp(await readFile(output))) continue; }
        catch (error) { if (error.code !== 'ENOENT') throw error; }
        const prompt = [
          'Produce an accurate product listing image for Merch Club.',
          'Product: ' + product.title + '. Supplier SKU: ' + product.sku + '. Exact variant: ' + reference.variant + '.',
          'The supplied reference photos identify the item. Preserve the exact silhouette, proportions, color, hardware, labels, seam placement, openings and materials. Change only the framing, background, or lighting requested.',
          direction,
          'Do not add or remove product features. Do not combine different products or variants.',
        ].join('\n');
        const response = await fetch('https://api.openai.com/v1/images/edits', {
          method: 'POST',
          headers: { Authorization: 'Bearer ' + apiKey, 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model, prompt, size: '1024x1024', quality: 'high', output_format: 'webp', n: 1,
            images: files.map(file => ({ image_url: 'data:' + file.type + ';base64,' + file.data.toString('base64') })),
          }),
          signal: AbortSignal.timeout(180_000),
        });
        if (!response.ok) throw new Error('Image edit failed for ' + shot + ' (HTTP ' + response.status + '). Review before retrying.');
        const result = await response.json();
        const encoded = result.data?.[0]?.b64_json;
        const outputBytes = encoded ? Buffer.from(encoded, 'base64') : Buffer.alloc(0);
        if (!isWebp(outputBytes)) throw new Error('The image response did not contain a WebP for ' + shot);
        await atomicWrite(output, outputBytes);
        console.log('Created review candidate: ' + shot);
      }
      console.log('Review exact variant, color, structure, and visible details against the source files in ' + directory);
    } else {
      if (!reviewName?.trim()) throw new Error('Provide the name of the person who visually reviewed all images.');
      const final = join(root, 'public', 'product-images', id, signature);
      for (const [shot] of shots) {
        if (!isWebp(await readFile(join(directory, shot + '.webp')))) throw new Error('Invalid reviewed image: ' + shot);
      }
      await mkdir(final, { recursive: true });
      const images = [];
      for (const [shot] of shots) {
        await copyFile(join(directory, shot + '.webp'), join(final, shot + '.webp'));
        images.push({ shot, src: '/product-images/' + id + '/' + signature + '/' + shot + '.webp' });
      }
      published[id] = { variant: reference.variant, images };
      await atomicWrite(publishedPath, JSON.stringify(published, null, 2) + '\n');
      await atomicWrite(join(directory, 'review.json'), JSON.stringify({
        reviewedBy: reviewName.trim(), reviewedAt: new Date().toISOString(),
        sku: product.sku, signature, rightsNote: reference.rightsNote, model,
      }, null, 2) + '\n');
      console.log('Approved gallery for the next site build: ' + id);
    }
  } finally {
    await rm(lock, { recursive: true });
  }
} else {
  throw new Error('Usage: product-images.mjs queue [product-id] | generate <product-id> | approve <product-id> <reviewer>');
}
