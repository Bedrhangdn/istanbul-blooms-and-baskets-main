import { createFileRoute, Link } from "@tanstack/react-router";
import { z } from "zod";
import { PageHeader } from "@/components/shop/product-card";
import { ProductListing } from "@/components/shop/product-listing";
import { useCatalog } from "@/lib/catalog";
import { discountPercent } from "@/lib/pricing";
import { cn } from "@/lib/utils";

const searchSchema = z.object({
  q: z.string().max(80).optional(),
  filtre: z.enum(["cok-satanlar", "yeni", "indirim"]).optional(),
});

const FILTERS = [
  { value: undefined, label: "Tümü" },
  { value: "cok-satanlar", label: "Çok Satanlar" },
  { value: "yeni", label: "Yeni Gelenler" },
  { value: "indirim", label: "İndirimdekiler" },
] as const;

export const Route = createFileRoute("/urunler")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Tüm Ürünler | Meyve Sepetleri, Çikolatalar ve Çiçekler" },
      { name: "description", content: "Meyve sepetleri, çikolatalı çilekler, meyve buketleri, çikolata ve hediye kutuları ile çiçek aranjmanlarının tamamını inceleyin." },
      { property: "og:title", content: "Tüm Ürünler | Meyve Sepetleri, Çikolatalar ve Çiçekler" },
      { property: "og:description", content: "Tüm hediye seçeneklerini tek sayfada keşfedin, dilediğiniz gibi sıralayın." },
    ],
  }),
  component: ProductsPage,
});

const normalize = (s: string) => s.toLocaleLowerCase("tr-TR");

function ProductsPage() {
  const { q, filtre } = Route.useSearch();
  const { products } = useCatalog();
  const term = q?.trim() ?? "";

  let list = products;
  if (filtre === "cok-satanlar") list = list.filter((p) => p.is_bestseller);
  if (filtre === "yeni") list = list.filter((p) => p.is_new);
  if (filtre === "indirim") list = list.filter((p) => discountPercent(p) > 0);
  if (term) {
    const needle = normalize(term);
    list = list.filter((p) => normalize(`${p.name} ${p.description} ${p.code}`).includes(needle));
  }

  return (
    <>
      <PageHeader
        title={term ? `“${term}” için sonuçlar` : "Tüm Ürünler"}
        crumb={term ? "Arama" : "Tüm Ürünler"}
        {...(term ? {} : { description: "Taze meyveler, el yapımı çikolatalar ve çiçeklerle hazırlanan tüm hediyelerimiz." })}
      />
      <div className="container-shop py-10">
        <div className="no-scrollbar mb-8 flex gap-2 overflow-x-auto">
          {FILTERS.map((f) => (
            <Link
              key={f.label}
              to="/urunler"
              search={{ ...(term ? { q: term } : {}), ...(f.value ? { filtre: f.value } : {}) }}
              className={cn(
                "shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition",
                filtre === f.value ? "border-primary bg-primary text-primary-foreground" : "border-border bg-card hover:border-primary hover:text-primary",
              )}
            >
              {f.label}
            </Link>
          ))}
        </div>
        <ProductListing products={list} emptyText={term ? "Aramanızla eşleşen ürün bulunamadı. Farklı bir kelime deneyebilirsiniz." : "Bu filtreye uygun ürün bulunamadı."} />
      </div>
    </>
  );
}
