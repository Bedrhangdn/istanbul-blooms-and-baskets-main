import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader, ProductGrid } from "@/components/shop/product-card";
import { useCatalog } from "@/lib/catalog";
import { useShopState } from "@/lib/shop-store";

export const Route = createFileRoute("/favoriler")({
  head: () => ({
    meta: [
      { title: "Favorilerim" },
      { name: "description", content: "Beğendiğiniz ürünleri favorilerinizde saklayın, dilediğiniz zaman sepetinize ekleyin." },
      { property: "og:title", content: "Favorilerim" },
      { property: "og:description", content: "Beğendiğiniz hediyeleri favorilerinizde saklayın." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: FavoritesPage,
});

function FavoritesPage() {
  const { products } = useCatalog();
  const { favorites } = useShopState();
  const list = products.filter((p) => favorites.includes(p.id));
  return (
    <>
      <PageHeader title="Favorilerim" description="Beğendiğiniz ürünler bu cihazda sizin için saklanır." />
      <div className="container-shop py-10">
        {list.length === 0 ? (
          <div className="py-12 text-center">
            <span className="mx-auto grid size-20 place-items-center rounded-full bg-secondary text-primary">
              <Heart className="size-8" />
            </span>
            <h2 className="mt-6 text-3xl font-semibold">Henüz favori ürününüz yok</h2>
            <p className="mt-2 text-muted-foreground">Ürünlerdeki kalp simgesine dokunarak favorilerinize ekleyebilirsiniz.</p>
            <Button asChild size="lg" className="mt-6">
              <Link to="/urunler">Ürünleri Keşfet</Link>
            </Button>
          </div>
        ) : (
          <ProductGrid products={list} />
        )}
      </div>
    </>
  );
}
