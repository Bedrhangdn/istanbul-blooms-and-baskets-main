import { describe, expect, it } from "vitest";
import { formatDate, formatPrice, slugify } from "./format";
import { cartTotals, discountPercent, effectivePrice } from "./pricing";

const nbsp = (s: string) => s.replace(/\u00a0/g, " ");

describe("Turkish formatting", () => {
  it("shows prices in Turkish Lira with Turkish separators", () => {
    expect(nbsp(formatPrice(1249.9))).toBe("₺1.249,90");
  });

  it("shows dates as DD.MM.YYYY", () => {
    expect(formatDate("2026-12-14")).toBe("14.12.2026");
    expect(formatDate("2026-03-05T09:00:00Z")).toBe("05.03.2026");
  });

  it("builds web addresses from Turkish names", () => {
    expect(slugify("Çikolatalı Çilek Kutusu (12 Adet)")).toBe("cikolatali-cilek-kutusu-12-adet");
  });
});

describe("pricing", () => {
  it("charges the discounted price when one is set", () => {
    expect(effectivePrice({ price: 1249, discount_price: 1099 })).toBe(1099);
    expect(effectivePrice({ price: 899, discount_price: null })).toBe(899);
    expect(discountPercent({ price: 1000, discount_price: 750 })).toBe(25);
  });

  it("adds the delivery fee below the free-delivery limit and waives it at the limit", () => {
    const rules = { shipping_fee: 79.9, free_shipping_threshold: 1000 };
    expect(cartTotals([{ unitPrice: 649, quantity: 1 }], rules)).toEqual({ subtotal: 649, discount: 0, shipping: 79.9, total: 728.9 });
    expect(cartTotals([{ unitPrice: 500, quantity: 2 }], rules).shipping).toBe(0);
  });

  it("applies a coupon before checking the free-delivery limit", () => {
    const rules = { shipping_fee: 79.9, free_shipping_threshold: 1000 };
    expect(cartTotals([{ unitPrice: 1050, quantity: 1 }], rules, 105)).toEqual({ subtotal: 1050, discount: 105, shipping: 79.9, total: 1024.9 });
  });
});
