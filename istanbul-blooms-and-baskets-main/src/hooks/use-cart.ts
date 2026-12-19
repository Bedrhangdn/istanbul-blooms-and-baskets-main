import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useCatalog, type Product } from "@/lib/catalog";
import { cartTotals, effectivePrice } from "@/lib/pricing";
import { useShopState } from "@/lib/shop-store";

export interface CartLine {
  product: Product;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

/** Cart lines priced from the live catalogue, plus coupon and delivery totals. */
export function useCart() {
  const { products, settings } = useCatalog();
  const { cart, coupon } = useShopState();

  const lines: CartLine[] = cart.flatMap((item) => {
    const product = products.find((p) => p.id === item.productId);
    if (!product) return [];
    const unitPrice = effectivePrice(product);
    return [{ product, quantity: item.quantity, unitPrice, lineTotal: unitPrice * item.quantity }];
  });
  const subtotal = cartTotals(lines, settings).subtotal;

  const couponQuery = useQuery({
    queryKey: ["coupon", coupon, subtotal],
    queryFn: async () => {
      const { data, error } = await supabase.rpc("calculate_coupon_discount", { _code: coupon, _subtotal: subtotal });
      if (error) throw new Error(error.message);
      return Number(data);
    },
    enabled: coupon !== "" && subtotal > 0,
    retry: false,
    staleTime: 30_000,
  });

  const discount = coupon && couponQuery.isSuccess ? couponQuery.data : 0;
  const totals = cartTotals(lines, settings, discount);
  const hasStockIssue = lines.some((l) => l.quantity > l.product.stock);

  return {
    lines,
    totals,
    settings,
    coupon,
    couponValid: coupon !== "" && couponQuery.isSuccess,
    couponError: coupon !== "" && couponQuery.isError ? couponQuery.error.message : null,
    couponChecking: coupon !== "" && couponQuery.isFetching,
    hasStockIssue,
  };
}
