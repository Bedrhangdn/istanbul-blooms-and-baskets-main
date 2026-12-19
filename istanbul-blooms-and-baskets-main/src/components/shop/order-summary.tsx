import { formatPrice } from "@/lib/format";
import type { CartTotals } from "@/lib/pricing";

export function TotalsList({ totals, couponCode }: { totals: CartTotals; couponCode?: string | null }) {
  return (
    <dl className="space-y-3 text-sm">
      <div className="flex justify-between">
        <dt className="text-muted-foreground">Ara Toplam</dt>
        <dd className="font-medium">{formatPrice(totals.subtotal)}</dd>
      </div>
      {totals.discount > 0 && (
        <div className="flex justify-between text-leaf">
          <dt>İndirim{couponCode ? ` (${couponCode})` : ""}</dt>
          <dd className="font-medium">−{formatPrice(totals.discount)}</dd>
        </div>
      )}
      <div className="flex justify-between">
        <dt className="text-muted-foreground">Teslimat</dt>
        <dd className="font-medium">{totals.shipping === 0 ? "Ücretsiz" : formatPrice(totals.shipping)}</dd>
      </div>
      <div className="flex items-baseline justify-between border-t border-border pt-4">
        <dt className="font-semibold">Toplam</dt>
        <dd className="font-display text-2xl font-semibold">{formatPrice(totals.total)}</dd>
      </div>
    </dl>
  );
}
