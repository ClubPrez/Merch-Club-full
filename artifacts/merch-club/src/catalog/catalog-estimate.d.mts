type Tier = {quantity: number; price: number};
export type Commerce = {
  checkedAt: string;
  freeShipping: boolean;
  configurations: {
    id: string;
    method: string;
    option: string;
    locations: number;
    setup: number;
    tiers: Tier[];
  }[];
};
export function estimateItem(
  product: {tiers: Tier[]},
  commerce: Commerce | undefined,
  input: {quantity: number; configurationId?: string}
): {
  quantity: number;
  configurationId: string;
  decoration: string;
  unitPrice: number;
  productCents: number;
  setupCents: number | null;
  subtotalCents: number | null;
  shippingCents: null;
  taxCents: null;
  totalCents: null;
};
