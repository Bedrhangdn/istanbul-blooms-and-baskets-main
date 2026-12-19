export interface PricedProduct {
  price: number;
  discount_price: number | null;
}

export interface ShippingRules {
  shipping_fee: number;
  free_shipping_threshold: number;
}

/** The price the customer pays: the discounted price when one is set and lower. */
export function effectivePrice(product: PricedProduct): number {
  if (product.discount_price !== null && product.discount_price < product.price) return product.discount_price;
  return product.price;
}

export function discountPercent(product: PricedProduct): number {
  if (product.discount_price === null || product.discount_price >= product.price || product.price <= 0) return 0;
  return Math.round(((product.price - product.discount_price) / product.price) * 100);
}

export interface CartTotals {
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
}

const round2 = (n: number) => Math.round(n * 100) / 100;

/** Mirrors the place_order database routine, which is the source of truth. */
export function cartTotals(
  lines: { unitPrice: number; quantity: number }[],
  rules: ShippingRules,
  discount = 0,
): CartTotals {
  const subtotal = round2(lines.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0));
  const appliedDiscount = round2(Math.min(Math.max(discount, 0), subtotal));
  const afterDiscount = subtotal - appliedDiscount;
  const shipping = subtotal === 0 || afterDiscount >= rules.free_shipping_threshold ? 0 : rules.shipping_fee;
  return { subtotal, discount: appliedDiscount, shipping, total: round2(afterDiscount + shipping) };
}
