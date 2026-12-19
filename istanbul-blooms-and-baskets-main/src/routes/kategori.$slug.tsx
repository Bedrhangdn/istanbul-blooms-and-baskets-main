import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shop/product-card";
import { ProductListing } from "@/components/shop/product-listing";
import { catalogQuery, useCatalog } from "@/lib/catalog";

export const Route = createFileRoute("/kategori/$slug")({
  loader: async ({ context, params }) => {
    const catalog = await context.queryClient.ensureQueryData(catalogQuery);
    const category = catalog.categories.find((c) => c.slug === params.slug);
    if (!category) throw notFound();
    return { category };
  },
  head: ({ loaderData }) => {
    if (!loaderData) return { meta: [{ title: "Kategori bulunamadı" }, { name: "robots", content: "noindex" }] };
    const { category } = loaderData;
    const title = `${category.name} | Online Sipariş ve Aynı Gün Teslimat`;
    const description = category.description || `${category.name} kategorisindeki tüm ürünleri inceleyin ve online sipariş verin.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        ...(category.image_url.startsWith("https://")
          ? [
              { property: "og:image", content: category.image_url },
              { name: "twitter:image", content: category.image_url },
            ]
          : []),
      ],
    };
  },
  notFoundComponent: () => (
    <div className="container-shop py-24 text-center">
      <h1 className="text-4xl font-semibold">Kategori bulunamadı</h1>
      <p className="mt-3 text-muted-foreground">Aradığınız kategori kaldırılmış ya da adresi değişmiş olabilir.</p>
      <Button asChild className="mt-6">
        <Link to="/urunler">Tüm Ürünlere Git</Link>
      </Button>
    </div>
  ),
  component: CategoryPage,
});

function CategoryPage() {
  const { slug } = Route.useParams();
  const { categories, products } = useCatalog();
  const category = categories.find((c) => c.slug === slug);
  if (!category) return null;
  const list = products.filter((p) => p.category_id === category.id);
  return (
    <>
      <PageHeader title={category.name} description={category.description} />
      <div className="container-shop py-10">
        <ProductListing products={list} emptyText="Bu kategoride henüz ürün bulunmuyor." />
      </div>
    </>
  );
}
