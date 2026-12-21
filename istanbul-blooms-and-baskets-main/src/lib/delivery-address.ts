import { z } from "zod";
export const DELIVERY_CITY = "\u0130stanbul";
export const ISTANBUL_DISTRICTS = [
  "Adalar",
  "Arnavutk\u00f6y",
  "Ata\u015fehir",
  "Avc\u0131lar",
  "Ba\u011fc\u0131lar",
  "Bah\u00e7elievler",
  "Bak\u0131rk\u00f6y",
  "Ba\u015fak\u015fehir",
  "Bayrampa\u015fa",
  "Be\u015fikta\u015f",
  "Beykoz",
  "Beylikd\u00fcz\u00fc",
  "Beyo\u011flu",
  "B\u00fcy\u00fck\u00e7ekmece",
  "\u00c7atalca",
  "\u00c7ekmek\u00f6y",
  "Esenler",
  "Esenyurt",
  "Ey\u00fcpsultan",
  "Fatih",
  "Gaziosmanpa\u015fa",
  "G\u00fcng\u00f6ren",
  "Kad\u0131k\u00f6y",
  "Ka\u011f\u0131thane",
  "Kartal",
  "K\u00fc\u00e7\u00fck\u00e7ekmece",
  "Maltepe",
  "Pendik",
  "Sancaktepe",
  "Sar\u0131yer",
  "Silivri",
  "Sultanbeyli",
  "Sultangazi",
  "\u015eile",
  "\u015ei\u015fli",
  "Tuzla",
  "\u00dcmraniye",
  "\u00dcsk\u00fcdar",
  "Zeytinburnu",
] as const;
export const addressSchema = z.object({
  title: z.string().trim().min(2, "Adres başlığını girin").max(40),
  full_name: z.string().trim().min(3, "Alıcının adını ve soyadını girin").max(120),
  phone: z
    .string()
    .trim()
    .max(20)
    .refine((v) => v.replace(/\D/g, "").length >= 10, "Geçerli bir telefon numarası girin"),
  city: z
    .string()
    .trim()
    .refine((value) => value === DELIVERY_CITY, "Yalnızca İstanbul'a teslimat yapılmaktadır."),
  district: z
    .string()
    .refine(
      (value): value is (typeof ISTANBUL_DISTRICTS)[number] =>
        (ISTANBUL_DISTRICTS as readonly string[]).includes(value),
      "İstanbul ilçelerinden birini seçin",
    ),
  address_line: z.string().trim().min(10, "Açık adresi eksiksiz girin").max(500),
});
export type AddressValues = z.infer<typeof addressSchema>;
export type AddressErrors = Partial<Record<keyof AddressValues, string>>;
export const EMPTY_ADDRESS = {
  title: "",
  full_name: "",
  phone: "",
  city: DELIVERY_CITY,
  district: "",
  address_line: "",
} as AddressValues;
export function validateAddress(values: AddressValues): {
  data: AddressValues | null;
  errors: AddressErrors;
} {
  const parsed = addressSchema.safeParse(values);
  if (parsed.success) return { data: parsed.data, errors: {} };
  const errors: AddressErrors = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0] as keyof AddressValues | undefined;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return { data: null, errors };
}
