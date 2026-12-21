import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DELIVERY_CITY,
  ISTANBUL_DISTRICTS,
  EMPTY_ADDRESS,
  validateAddress,
  type AddressErrors,
  type AddressValues,
} from "@/lib/delivery-address";
export { DELIVERY_CITY, ISTANBUL_DISTRICTS, EMPTY_ADDRESS, validateAddress };
export type { AddressErrors, AddressValues };

function Field({
  id,
  label,
  error,
  children,
}: {
  id: string;
  label: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

export function AddressFields({
  values,
  errors,
  onChange,
  idPrefix = "adres",
}: {
  values: AddressValues;
  errors: AddressErrors;
  onChange: (next: AddressValues) => void;
  idPrefix?: string;
}) {
  const set =
    (key: keyof AddressValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      onChange({ ...values, [key]: e.target.value });
  const selectClass =
    "flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-hidden focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring";
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field id={`${idPrefix}-title`} label="Adres Başlığı" error={errors.title}>
        <Input
          id={`${idPrefix}-title`}
          value={values.title}
          onChange={set("title")}
          placeholder="Ev, İş, Annemin evi…"
          maxLength={40}
        />
      </Field>
      <Field id={`${idPrefix}-name`} label="Alıcı Adı Soyadı" error={errors.full_name}>
        <Input
          id={`${idPrefix}-name`}
          value={values.full_name}
          onChange={set("full_name")}
          autoComplete="name"
          maxLength={120}
        />
      </Field>
      <Field id={`${idPrefix}-phone`} label="Alıcı Telefonu" error={errors.phone}>
        <Input
          id={`${idPrefix}-phone`}
          type="tel"
          inputMode="tel"
          value={values.phone}
          onChange={set("phone")}
          placeholder="05xx xxx xx xx"
          maxLength={20}
        />
      </Field>
      <Field id={`${idPrefix}-city`} label="İl" error={errors.city}>
        <select
          id={`${idPrefix}-city`}
          value={values.city}
          onChange={(e) => onChange({ ...values, city: e.target.value })}
          className={selectClass}
        >
          <option value={DELIVERY_CITY}>{DELIVERY_CITY}</option>
        </select>
      </Field>
      <Field id={`${idPrefix}-district`} label="İlçe" error={errors.district}>
        <select
          id={`${idPrefix}-district`}
          value={values.district}
          onChange={(e) => onChange({ ...values, district: e.target.value })}
          className={selectClass}
        >
          <option value="">İlçe seçin</option>
          {ISTANBUL_DISTRICTS.map((district) => (
            <option key={district} value={district}>
              {district}
            </option>
          ))}
        </select>
      </Field>
      <div className="sm:col-span-2">
        <Field id={`${idPrefix}-line`} label="Açık Adres" error={errors.address_line}>
          <Textarea
            id={`${idPrefix}-line`}
            value={values.address_line}
            onChange={set("address_line")}
            rows={3}
            maxLength={500}
            placeholder="Mahalle, cadde/sokak, bina ve daire numarası"
          />
        </Field>
      </div>
    </div>
  );
}
