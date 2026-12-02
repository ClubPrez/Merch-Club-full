import type { PrintProduct, PrintVariant } from './catalog';

export function yardSize(product: PrintProduct, variant: PrintVariant) {
  const option = product.options.findIndex(o => /^size$/i.test(o.name));
  for (const value of [option >= 0 ? variant.values[option] : '', product.title]) {
    const match = /(\d+(?:\.\d+)?)\s*['"‘’“”′″]*\s*[x×]\s*(\d+(?:\.\d+)?)/i.exec(value || '');
    if (match) return { width: Number(match[1]), height: Number(match[2]) };
  }
  return null;
}

export function yardSizeAdvice(width: number, height: number) {
  if (width === 18 && height === 12) return 'A compact choice for walk-up messages, garden paths and close-range directions.';
  if (height <= 6) return 'A slim format for a short message, an arrow or a supporting sign.';
  if (height >= 36) return 'A taller canvas for a strong headline, your brand and a clear next step.';
  if (width === height) return 'A square canvas gives a bold logo or a simple campaign room to breathe.';
  return 'A versatile shape for contractor jobsites, front lawns and local promotions. Keep the headline simple.';
}
