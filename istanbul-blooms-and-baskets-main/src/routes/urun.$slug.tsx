import { useState } from "react";
import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Check, Gift, Minus, Plus, ShoppingBag, Truck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { addProductToCart, FavoriteButton, PriceTag, ProductGrid, SectionHeading, Stars } from "@/components/shop/product-card";
import { catalogQuery, useCatalog } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { discountPercent } from "@/lib/pricing";
import { productFallbackImage } from "@/lib/image-fallbacks";
import { MAX_QUANTITY } from "@/lib/shop-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/urun/$slug")({
  loader: async ({ context, params }) => {
    const catalog = await context.queryClient.ensureQueryData(catalogQuery);
    const product = catalog.products.find((p) => p.slug === params.slug);
    if (!product) throw notFound();
    return { product };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Ürün bulunamadı" }, { name: "robots", content: "noindex" }] };
    const { product } = loaderData;
    const title = `${product.name} | Online Sipariş`;
    const description = product.description.slice(0, 155) || `${product.name} ürününü inceleyin ve online sipariş verin.`;
    const image = product.images[0];
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "product" },
        ...(image?.startsWith("https://")
          ? [
              { property: "og:image", content: image },
              { name: "twitter:image", content: image },
            ]
          : []),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="container-shop py-24 text-center">
      <h1 className="text-4xl font-semibold">Ürün bulunamadı</h1>
      <p className="mt-3 text-muted-foreground">Bu ürün satıştan kaldırılmış ya da adresi değişmiş olabilir.</p>
      <Button asChild className="mt-6">
        <Link to="/urunler">Tüm Ürünlere Git</Link>
      </Button>
    </div>
  ),
  component: ProductPage,
});

function ProductPage() {
  const { slug } = Route.useParams();
  const { products, categories, settings } = useCatalog();
  const product = products.find((p) => p.slug === slug);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  if (!product) return null;

  const category = categories.find((c) => c.id === product.category_id);
  const related = products.filter((p) => p.id !== product.id && p.category_id === product.category_id);
  const others = products.filter((p) => p.id !== product.id && p.category_id !== product.category_id && p.is_bestseller);
  const suggestions = [...related, ...others].slice(0, 4);
  const percent = discountPercent(product);
  const soldOut = product.stock <= 0;
  const maxQty = Math.min(product.stock, MAX_QUANTITY);
  const image = product.images[activeImage] ?? product.images[0];

  return (
    <div className="container-shop py-8 sm:py-12">
      <nav aria-label="Sayfa yolu" className="mb-6 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-primary">Ana Sayfa</Link>
        <span>/</span>
        {category && (
          <>
            <Link to="/kategori/$slug" params={{ slug: category.slug }} className="hover:text-primary">{category.name}</Link>
            <span>/</span>
          </>
        )}
        <span className="text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-14">
        <div>
          <div className="relative aspect-square overflow-hidden rounded-[2rem] bg-cream shadow-soft">
            {image ? (
              <img key={image} src={image} alt={product.name} width={900} height={900} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = productFallbackImage(product.code); }} className="size-full animate-fade-up object-cover" />
            ) : (
              <div className="grid size-full place-items-center text-muted-foreground">Görsel eklenecek</div>
            )}
            {percent > 0 && <span className="absolute left-4 top-4 rounded-full bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground">%{percent} İndirim</span>}
            <FavoriteButton productId={product.id} className="absolute right-4 top-4 size-12" />
          </div>
          {product.images.length > 1 && (
            <div className="mt-4 grid grid-cols-5 gap-3">
              {product.images.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setActiveImage(i)}
                  aria-label={`${i + 1}. görseli göster`}
                  className={cn("aspect-square overflow-hidden rounded-2xl border-2 bg-cream transition", i === activeImage ? "border-primary" : "border-transparent opacity-70 hover:opacity-100")}
                >
                  <img src={src} alt="" loading="lazy" width={160} height={160} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = productFallbackImage(product.code); }} className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col">
          {category && <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">{category.name}</p>}
          <h1 className="text-4xl font-semibold leading-tight sm:text-5xl">{product.name}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-muted-foreground">
            <span className="flex items-center gap-2">
              <Stars rating={product.rating} className="[&_svg]:size-4" />
              <span className="font-medium text-foreground">{product.rating.toFixed(1).replace(".", ",")}</span>
              <span>({product.review_count} değerlendirme)</span>
            </span>
            <span>Ürün Kodu: <span className="font-medium text-foreground">{product.code}</span></span>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-4">
            <PriceTag product={product} size="lg" />
            {percent > 0 && <span className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold text-secondary-foreground">{formatPrice(product.price - (product.discount_price ?? product.price))} kazanç</span>}
          </div>

          <p className={cn("mt-4 inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium", soldOut ? "bg-destructive/10 text-destructive" : "bg-accent text-accent-foreground")}>
            {soldOut ? "Stokta yok" : product.stock <= 5 ? <><Check className="size-4" /> Son {product.stock} ürün</> : <><Check className="size-4" /> Stokta var</>}
          </p>

          <p className="mt-6 whitespace-pre-line leading-relaxed text-muted-foreground">{product.description}</p>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <div className="flex h-13 items-center rounded-full border border-input bg-card">
              <button type="button" aria-label="Adedi azalt" disabled={quantity <= 1} onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="grid size-13 place-items-center rounded-full text-foreground transition hover:text-primary disabled:opacity-40">
                <Minus className="size-4" />
              </button>
              <span className="w-8 text-center font-semibold" aria-live="polite">{quantity}</span>
              <button type="button" aria-label="Adedi artır" disabled={soldOut || quantity >= maxQty} onClick={() => setQuantity((q) => Math.min(maxQty, q + 1))} className="grid size-13 place-items-center rounded-full text-foreground transition hover:text-primary disabled:opacity-40">
                <Plus className="size-4" />
              </button>
            </div>
            <Button size="xl" className="flex-1" disabled={soldOut} onClick={() => addProductToCart(product, quantity)}>
              <ShoppingBag /> {soldOut ? "Stokta Yok" : "Sepete Ekle"}
            </Button>
          </div>

          <ul className="mt-8 grid gap-3 rounded-3xl bg-cream p-5 text-sm sm:grid-cols-2">
            <li className="flex items-start gap-3"><Truck className="mt-0.5 size-5 shrink-0 text-leaf" /><span><strong className="block">Aynı gün teslimat</strong>Teslimat tarihini sipariş adımında seçebilirsiniz.</span></li>
            <li className="flex items-start gap-3"><Gift className="mt-0.5 size-5 shrink-0 text-leaf" /><span><strong className="block">Ücretsiz hediye notu</strong>{formatPrice(settings.free_shipping_threshold)} üzeri teslimat ücretsiz.</span></li>
          </ul>
        </div>
      </div>

      {suggestions.length > 0 && (
        <section className="mt-20">
          <SectionHeading eyebrow="Bunlar da hoşunuza gidebilir" title="Benzer Ürünler" />
          <ProductGrid products={suggestions} />
        </section>
      )}
    </div>
  );
}
