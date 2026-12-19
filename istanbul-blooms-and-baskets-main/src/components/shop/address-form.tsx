import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export const addressSchema = z.object({
  title: z.string().trim().min(2, "Adres başlığı girin (ör. Ev, İş)").max(40, "Adres başlığı en fazla 40 karakter olabilir"),
  full_name: z.string().trim().min(3, "Alıcının adını ve soyadını girin").max(120, "Ad soyad en fazla 120 karakter olabilir"),
  phone: z
    .string()
    .trim()
    .max(20, "Telefon numarası çok uzun")
    .refine((v) => v.replace(/\D/g, "").length >= 10, "Geçerli bir telefon numarası girin"),
  city: z.string().trim().min(2, "İl bilgisini girin").max(60, "İl adı çok uzun"),
  district: z.string().trim().min(2, "İlçe bilgisini girin").max(60, "İlçe adı çok uzun"),
  address_line: z.string().trim().min(10, "Açık adresi eksiksiz girin (mahalle, sokak, bina ve daire no)").max(500, "Adres en fazla 500 karakter olabilir"),
});

export type AddressValues = z.infer<typeof addressSchema>;
export type AddressErrors = Partial<Record<keyof AddressValues, string>>;

export const EMPTY_ADDRESS: AddressValues = { title: "", full_name: "", phone: "", city: "", district: "", address_line: "" };

export function validateAddress(values: AddressValues): { data: AddressValues | null; errors: AddressErrors } {
  const parsed = addressSchema.safeParse(values);
  if (parsed.success) return { data: parsed.data, errors: {} };
  const errors: AddressErrors = {};
  for (const issue of parsed.error.issues) {
    const key = issue.path[0] as keyof AddressValues | undefined;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return { data: null, errors };
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string | undefined; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

export function AddressFields({ values, errors, onChange, idPrefix = "adres" }: { values: AddressValues; errors: AddressErrors; onChange: (next: AddressValues) => void; idPrefix?: string }) {
  const set = (key: keyof AddressValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => onChange({ ...values, [key]: e.target.value });
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field id={`${idPrefix}-title`} label="Adres Başlığı" error={errors.title}>
        <Input id={`${idPrefix}-title`} value={values.title} onChange={set("title")} placeholder="Ev, İş, Annemin evi…" maxLength={40} />
      </Field>
      <Field id={`${idPrefix}-name`} label="Alıcı Adı Soyadı" error={errors.full_name}>
        <Input id={`${idPrefix}-name`} value={values.full_name} onChange={set("full_name")} autoComplete="name" maxLength={120} />
      </Field>
      <Field id={`${idPrefix}-phone`} label="Alıcı Telefonu" error={errors.phone}>
        <Input id={`${idPrefix}-phone`} type="tel" inputMode="tel" value={values.phone} onChange={set("phone")} placeholder="05xx xxx xx xx" maxLength={20} />
      </Field>
      <Field id={`${idPrefix}-city`} label="İl" error={errors.city}>
        <Input id={`${idPrefix}-city`} value={values.city} onChange={set("city")} maxLength={60} />
      </Field>
      <Field id={`${idPrefix}-district`} label="İlçe" error={errors.district}>
        <Input id={`${idPrefix}-district`} value={values.district} onChange={set("district")} maxLength={60} />
      </Field>
      <div className="sm:col-span-2">
        <Field id={`${idPrefix}-line`} label="Açık Adres" error={errors.address_line}>
          <Textarea id={`${idPrefix}-line`} value={values.address_line} onChange={set("address_line")} rows={3} maxLength={500} placeholder="Mahalle, cadde/sokak, bina ve daire numarası" />
        </Field>
      </div>
    </div>
  );
}
