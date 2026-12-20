import { queryOptions, useSuspenseQuery } from "@tanstack/react-query";
import type { Tables } from "@/integrations/supabase/types";
import { getCatalog } from "./catalog.functions";

export type Product = Tables<"products">;
export type Category = Tables<"categories">;
export type StoreSettings = Tables<"store_settings">;

export const catalogQuery = queryOptions({
  queryKey: ["catalog"],
  queryFn: () => getCatalog(),
  staleTime: 60_000,
});

const DEFAULT_SETTINGS: StoreSettings = {
  id: 1,
  store_name: "Rosechocolate",
  phone: "",
  email: "",
  address: "",
  instagram_url: "",
  legal_business_name: "",
  tax_office: "",
  tax_number: "",
  returns_email: "",
  kvkk_contact: "",
  facebook_url: "",
  whatsapp: "",
  shipping_fee: 79.9,
  free_shipping_threshold: 1000,
  bank_name: "",
  bank_account_holder: "",
  bank_iban: "",
  updated_at: "",
};

export function useCatalog() {
  const { data } = useSuspenseQuery(catalogQuery);
  const settings = data.settings ?? DEFAULT_SETTINGS;
  return { categories: data.categories, products: data.products, settings };
}

/** Brand details are placeholders until the owner fills them in under Yönetim > Ayarlar. */
export function brandName(_settings: StoreSettings): string {
  return "Rosechocolate";
}

export function productImage(product: Pick<Product, "images">): string {
  return product.images[0] ?? "";
}
