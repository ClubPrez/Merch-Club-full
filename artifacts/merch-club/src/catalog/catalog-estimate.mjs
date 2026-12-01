export function estimateItem(product, commerce, { quantity, configurationId = '' }) {
  if (!Number.isSafeInteger(quantity) || quantity < 1 || quantity > 10_000_000) {
    throw new Error('Enter a whole-number quantity between 1 and 10,000,000.');
  }
  const configuration = commerce?.configurations.find(item => item.id === configurationId);
  if (configurationId && !configuration) throw new Error('Choose an available decoration option.');
  const tiers = configuration?.tiers ?? product.tiers;
  const applicable = tiers.filter(tier => tier.quantity <= quantity);
  const tier = applicable.at(-1);
  if (!tier) throw new Error('Minimum quantity is ' + tiers[0].quantity + '.');
  const productCents = Math.round(Math.round(tier.price * 1000) * quantity / 10);
  const setupCents = configuration ? Math.round(configuration.setup * 100) : null;
  const decoration = configuration
    ? [configuration.method, configuration.option, configuration.locations + ' location(s)'].join(' · ')
    : '';
  return {
    quantity, configurationId, decoration, unitPrice: tier.price, productCents, setupCents,
    subtotalCents: setupCents === null ? null : productCents + setupCents,
    shippingCents: null, taxCents: null, totalCents: null,
  };
}
