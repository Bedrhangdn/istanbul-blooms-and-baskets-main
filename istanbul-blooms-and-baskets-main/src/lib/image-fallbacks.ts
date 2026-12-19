const FRUIT_BASKET = "/images/fruit-basket.jpg";
const CHOCOLATE_STRAWBERRIES = "/images/chocolate-strawberries.jpg";
const FLOWERS_FRUIT_BASKET = "/images/flowers-fruit-basket.jpg";

export function categoryFallbackImage(slug: string): string {
  if (slug.includes("cikolata") || slug.includes("cilek")) return CHOCOLATE_STRAWBERRIES;
  if (slug.includes("cicek") || slug.includes("yildonumu")) return FLOWERS_FRUIT_BASKET;
  return FRUIT_BASKET;
}

export function productFallbackImage(code: string): string {
  if (code.startsWith("CC") || code.startsWith("CK")) return CHOCOLATE_STRAWBERRIES;
  if (code.startsWith("CA") || code.startsWith("YD")) return FLOWERS_FRUIT_BASKET;
  return FRUIT_BASKET;
}
