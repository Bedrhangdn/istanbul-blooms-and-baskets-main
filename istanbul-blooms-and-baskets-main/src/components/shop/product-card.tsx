import { Link } from "@tanstack/react-router";
import { Heart, ShoppingBag, Star } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatPrice } from "@/lib/format";
import { discountPercent, effectivePrice } from "@/lib/pricing";
import { productImage, type Product } from "@/lib/catalog";
import { productFallbackImage } from "@/lib/image-fallbacks";
import { shopActions, useShopState } from "@/lib/shop-store";

export function Stars({ rating, className }: { rating: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-0.5", className)} aria-label={`5 üzerinden ${rating.toFixed(1)} puan`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star key={i} className={cn("size-3.5", i <= Math.round(rating) ? "fill-gold text-gold" : "fill-muted text-border")} />
      ))}
    </span>
  );
}

export function PriceTag({ product, size = "md" }: { product: Product; size?: "md" | "lg" }) {
  const price = effectivePrice(product);
  const hasDiscount = price < product.price;
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className={cn("font-display font-semibold text-foreground", size === "lg" ? "text-3xl" : "text-lg")}>{formatPrice(price)}</span>
      {hasDiscount && (
        <span className={cn("text-muted-foreground line-through", size === "lg" ? "text-lg" : "text-sm")}>{formatPrice(product.price)}</span>
      )}
    </div>
  );
}

export function FavoriteButton({ productId, className }: { productId: string; className?: string }) {
  const { favorites } = useShopState();
  const active = favorites.includes(productId);
  return (
    <button
      type="button"
      aria-label={active ? "Favorilerden çıkar" : "Favorilere ekle"}
      aria-pressed={active}
      onClick={(e) => {
        e.preventDefault();
        const added = shopActions.toggleFavorite(productId);
        toast.success(added ? "Favorilerinize eklendi" : "Favorilerinizden çıkarıldı");
      }}
      className={cn(
        "grid size-10 place-items-center rounded-full bg-background/90 text-foreground shadow-soft backdrop-blur transition hover:scale-110 hover:text-primary",
        active && "text-primary",
        className,
      )}
    >
      <Heart className={cn("size-[18px]", active && "fill-primary")} />
    </button>
  );
}

export function addProductToCart(product: Product, quantity = 1) {
  if (product.stock <= 0) {
    toast.error("Bu ürün şu anda stokta yok");
    return;
  }
  shopActions.addToCart(product.id, quantity);
  toast.success("Sepetinize eklendi", { description: product.name });
}

export function ProductCard({ product }: { product: Product }) {
  const percent = discountPercent(product);
  const soldOut = product.stock <= 0;
  return (
    <article className="group relative flex flex-col overflow-hidden rounded-3xl border border-border/70 bg-card shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-lift">
      <Link to="/urun/$slug" params={{ slug: product.slug }} className="relative block aspect-square overflow-hidden bg-cream">
        {productImage(product) ? (
          <img
            src={productImage(product)}
            alt={product.name}
            loading="lazy"
            decoding="async"
            width={600}
            height={600}
            onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = productFallbackImage(product.code); }}
            className={cn("size-full object-cover transition duration-700 group-hover:scale-105", soldOut && "opacity-60")}
          />
        ) : (
          <div className="grid size-full place-items-center text-sm text-muted-foreground">Görsel eklenecek</div>
        )}
        <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
          {percent > 0 && <span className="rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">%{percent} İndirim</span>}
          {product.is_new && <span className="rounded-full bg-leaf px-2.5 py-1 text-xs font-semibold text-leaf-foreground">Yeni</span>}
          {soldOut && <span className="rounded-full bg-cocoa px-2.5 py-1 text-xs font-semibold text-cocoa-foreground">Tükendi</span>}
        </div>
      </Link>
      <FavoriteButton productId={product.id} className="absolute right-3 top-3" />
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <Stars rating={product.rating} />
          <span>({product.review_count})</span>
        </div>
        <Link to="/urun/$slug" params={{ slug: product.slug }} className="line-clamp-2 min-h-[2.75rem] font-medium leading-snug text-foreground transition-colors hover:text-primary">
          {product.name}
        </Link>
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <PriceTag product={product} />
        </div>
        <Button className="mt-1 w-full" disabled={soldOut} onClick={() => addProductToCart(product)}>
          <ShoppingBag />
          {soldOut ? "Stokta Yok" : "Sepete Ekle"}
        </Button>
      </div>
    </article>
  );
}

export function ProductGrid({ products, emptyText }: { products: Product[]; emptyText?: string }) {
  if (products.length === 0) {
    return <p className="rounded-3xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">{emptyText ?? "Bu bölümde henüz ürün bulunmuyor."}</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} product={p} />
      ))}
    </div>
  );
}

export function SectionHeading({ eyebrow, title, action }: { eyebrow?: string; title: string; action?: React.ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">{eyebrow}</p>}
        <h2 className="text-3xl font-semibold text-foreground sm:text-4xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function PageHeader({ title, description, crumb }: { title: string; description?: string; crumb?: string }) {
  return (
    <div className="border-b border-border/70 bg-cream">
      <div className="container-shop py-10 sm:py-14">
        <nav aria-label="Sayfa yolu" className="mb-3 flex items-center gap-2 text-sm text-muted-foreground">
          <Link to="/" className="hover:text-primary">
            Ana Sayfa
          </Link>
          <span>/</span>
          <span className="text-foreground">{crumb ?? title}</span>
        </nav>
        <h1 className="text-4xl font-semibold sm:text-5xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-muted-foreground">{description}</p>}
      </div>
    </div>
  );
}
