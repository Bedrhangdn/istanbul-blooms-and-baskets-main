import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/shop/product-card";
import { TotalsList } from "@/components/shop/order-summary";
import { useCart } from "@/hooks/use-cart";
import { productImage } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { MAX_QUANTITY, shopActions } from "@/lib/shop-store";

export const Route = createFileRoute("/sepet")({
  head: () => ({
    meta: [
      { title: "Alışveriş Sepeti" },
      { name: "description", content: "Sepetinizdeki ürünleri gözden geçirin, kupon kodunuzu uygulayın ve siparişinizi tamamlayın." },
      { property: "og:title", content: "Alışveriş Sepeti" },
      { property: "og:description", content: "Sepetinizdeki ürünleri gözden geçirin ve siparişinizi tamamlayın." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { lines, totals, settings, coupon, couponValid, couponError, couponChecking, hasStockIssue } = useCart();
  const [code, setCode] = useState("");
  const remaining = settings.free_shipping_threshold - (totals.subtotal - totals.discount);

  const applyCoupon = (e: FormEvent) => {
    e.preventDefault();
    if (code.trim()) shopActions.setCoupon(code);
    setCode("");
  };

  if (lines.length === 0) {
    return (
      <>
        <PageHeader title="Alışveriş Sepeti" />
        <div className="container-shop py-20 text-center">
          <span className="mx-auto grid size-20 place-items-center rounded-full bg-secondary text-primary">
            <ShoppingBag className="size-8" />
          </span>
          <h2 className="mt-6 text-3xl font-semibold">Sepetiniz şu anda boş</h2>
          <p className="mt-2 text-muted-foreground">Sevdiklerinizi mutlu edecek hediyelere göz atın.</p>
          <Button asChild size="lg" className="mt-6">
            <Link to="/urunler">Alışverişe Başla</Link>
          </Button>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Alışveriş Sepeti" />
      <div className="container-shop grid gap-8 py-10 lg:grid-cols-[1fr_24rem]">
        <ul className="space-y-4">
          {lines.map(({ product, quantity, unitPrice, lineTotal }) => {
            const max = Math.min(product.stock, MAX_QUANTITY);
            return (
              <li key={product.id} className="flex gap-4 rounded-3xl border border-border/70 bg-card p-3 shadow-soft sm:p-4">
                <Link to="/urun/$slug" params={{ slug: product.slug }} className="size-24 shrink-0 overflow-hidden rounded-2xl bg-cream sm:size-28">
                  {productImage(product) && <img src={productImage(product)} alt={product.name} width={160} height={160} className="size-full object-cover" />}
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link to="/urun/$slug" params={{ slug: product.slug }} className="line-clamp-2 font-medium hover:text-primary">
                        {product.name}
                      </Link>
                      <p className="mt-1 text-xs text-muted-foreground">Ürün Kodu: {product.code} · Birim fiyat: {formatPrice(unitPrice)}</p>
                    </div>
                    <button type="button" aria-label={`${product.name} ürününü sepetten çıkar`} onClick={() => shopActions.removeFromCart(product.id)} className="grid size-9 shrink-0 place-items-center rounded-full text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive">
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  {quantity > product.stock && (
                    <p className="mt-1 text-sm text-destructive">{product.stock > 0 ? `Stokta yalnızca ${product.stock} adet kaldı. Lütfen adedi güncelleyin.` : "Bu ürün tükendi. Lütfen sepetinizden çıkarın."}</p>
                  )}
                  <div className="mt-auto flex items-center justify-between gap-3 pt-3">
                    <div className="flex h-10 items-center rounded-full border border-input">
                      <button type="button" aria-label="Adedi azalt" disabled={quantity <= 1} onClick={() => shopActions.setQuantity(product.id, quantity - 1)} className="grid size-10 place-items-center rounded-full transition hover:text-primary disabled:opacity-40">
                        <Minus className="size-4" />
                      </button>
                      <span className="w-7 text-center text-sm font-semibold">{quantity}</span>
                      <button type="button" aria-label="Adedi artır" disabled={quantity >= max} onClick={() => shopActions.setQuantity(product.id, quantity + 1)} className="grid size-10 place-items-center rounded-full transition hover:text-primary disabled:opacity-40">
                        <Plus className="size-4" />
                      </button>
                    </div>
                    <p className="font-display text-lg font-semibold">{formatPrice(lineTotal)}</p>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <aside className="h-fit space-y-6 rounded-3xl border border-border/70 bg-card p-6 shadow-soft lg:sticky lg:top-44">
          <h2 className="text-2xl font-semibold">Sipariş Özeti</h2>

          <div>
            {coupon ? (
              <div className="flex items-center justify-between gap-2 rounded-2xl bg-accent px-4 py-3 text-sm">
                <span className="flex items-center gap-2 font-medium text-accent-foreground">
                  <Tag className="size-4" /> {coupon}
                  {couponChecking && <span className="font-normal text-muted-foreground">kontrol ediliyor…</span>}
                  {couponValid && <span className="font-normal">uygulandı</span>}
                </span>
                <button type="button" aria-label="Kuponu kaldır" onClick={() => shopActions.setCoupon("")} className="text-muted-foreground hover:text-destructive">
                  <X className="size-4" />
                </button>
              </div>
            ) : (
              <form onSubmit={applyCoupon} className="flex gap-2">
                <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Kupon kodu" aria-label="Kupon kodu" maxLength={30} className="h-10 rounded-full uppercase" />
                <Button type="submit" variant="soft" className="h-10">
                  Uygula
                </Button>
              </form>
            )}
            {couponError && <p className="mt-2 text-sm text-destructive">{couponError}</p>}
          </div>

          <TotalsList totals={totals} couponCode={couponValid ? coupon : null} />

          {remaining > 0 && <p className="rounded-2xl bg-cream px-4 py-3 text-sm text-muted-foreground">Ücretsiz teslimat için sepetinize <strong className="text-foreground">{formatPrice(remaining)}</strong> değerinde ürün daha ekleyin.</p>}

          {hasStockIssue ? (
            <Button size="lg" className="w-full" disabled>
              Siparişi Tamamla
            </Button>
          ) : (
            <Button asChild size="lg" className="w-full">
              <Link to="/odeme">Siparişi Tamamla</Link>
            </Button>
          )}
          <Button asChild variant="link" className="w-full">
            <Link to="/urunler">Alışverişe Devam Et</Link>
          </Button>
        </aside>
      </div>
    </>
  );
}
