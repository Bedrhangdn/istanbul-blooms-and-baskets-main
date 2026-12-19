import { useMemo, useState } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import type { Product } from "@/lib/catalog";
import { effectivePrice } from "@/lib/pricing";
import { ProductGrid } from "./product-card";

type Sort = "onerilen" | "fiyat-artan" | "fiyat-azalan" | "yeni" | "puan";

export function ProductListing({ products, emptyText }: { products: Product[]; emptyText?: string }) {
  const [sort, setSort] = useState<Sort>("onerilen");
  const sorted = useMemo(() => {
    const list = [...products];
    if (sort === "fiyat-artan") list.sort((a, b) => effectivePrice(a) - effectivePrice(b));
    if (sort === "fiyat-azalan") list.sort((a, b) => effectivePrice(b) - effectivePrice(a));
    if (sort === "yeni") list.sort((a, b) => b.created_at.localeCompare(a.created_at));
    if (sort === "puan") list.sort((a, b) => b.rating - a.rating);
    if (sort === "onerilen") list.sort((a, b) => Number(b.is_bestseller) - Number(a.is_bestseller));
    return list;
  }, [products, sort]);

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">{products.length} ürün listeleniyor</p>
        <Select value={sort} onValueChange={(v) => setSort(v as Sort)}>
          <SelectTrigger className="h-10 w-52 rounded-full bg-card" aria-label="Sıralama">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="onerilen">Önerilen Sıralama</SelectItem>
            <SelectItem value="fiyat-artan">Fiyat: Düşükten Yükseğe</SelectItem>
            <SelectItem value="fiyat-azalan">Fiyat: Yüksekten Düşüğe</SelectItem>
            <SelectItem value="yeni">En Yeniler</SelectItem>
            <SelectItem value="puan">En Yüksek Puan</SelectItem>
          </SelectContent>
        </Select>
      </div>
      <ProductGrid products={sorted} {...(emptyText ? { emptyText } : {})} />
    </div>
  );
}
