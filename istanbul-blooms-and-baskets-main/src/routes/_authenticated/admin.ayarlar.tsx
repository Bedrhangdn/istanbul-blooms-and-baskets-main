import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { AdminCard, AdminPage, AdminState, FormField } from "@/components/admin/admin-ui";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/_authenticated/admin/ayarlar")({
  component: AdminSettings,
});

const EMPTY = { store_name: "Rosechocolate", legal_business_name: "", tax_office: "", tax_number: "", returns_email: "", kvkk_contact: "", phone: "", email: "", address: "", instagram_url: "", facebook_url: "", whatsapp: "", shipping_fee: "", free_shipping_threshold: "", bank_name: "", bank_account_holder: "", bank_iban: "" };
type Form = typeof EMPTY;

const isUrl = (v: string) => v === "" || /^https:\/\/\S+$/.test(v);

function AdminSettings() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["admin", "settings"],
    queryFn: async () => {
      const { data, error } = await supabase.from("store_settings").select("*").eq("id", 1).single();
      if (error) throw error;
      return data;
    },
  });
  const [form, setForm] = useState<Form>(EMPTY);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const d = query.data;
    if (!d) return;
    setForm({ store_name: d.store_name.trim() || "Rosechocolate", legal_business_name: d.legal_business_name, tax_office: d.tax_office, tax_number: d.tax_number, returns_email: d.returns_email, kvkk_contact: d.kvkk_contact, phone: d.phone, email: d.email, address: d.address, instagram_url: d.instagram_url, facebook_url: d.facebook_url, whatsapp: d.whatsapp, shipping_fee: String(d.shipping_fee), free_shipping_threshold: String(d.free_shipping_threshold), bank_name: d.bank_name, bank_account_holder: d.bank_account_holder, bank_iban: d.bank_iban });
  }, [query.data]);

  const save = useMutation({
    mutationFn: async () => {
      const { error: err } = await supabase
        .from("store_settings")
        .update({
          store_name: form.store_name.trim(),
          legal_business_name: form.legal_business_name.trim(),
          tax_office: form.tax_office.trim(),
          tax_number: form.tax_number.trim(),
          returns_email: form.returns_email.trim(),
          kvkk_contact: form.kvkk_contact.trim(),
          phone: form.phone.trim(),
          email: form.email.trim(),
          address: form.address.trim(),
          instagram_url: form.instagram_url.trim(),
          facebook_url: form.facebook_url.trim(),
          whatsapp: form.whatsapp.trim(),
          shipping_fee: Number(form.shipping_fee.replace(",", ".")),
          free_shipping_threshold: Number(form.free_shipping_threshold.replace(",", ".")),
          bank_name: form.bank_name.trim(),
          bank_account_holder: form.bank_account_holder.trim(),
          bank_iban: form.bank_iban.trim(),
        })
        .eq("id", 1);
      if (err) throw err;
    },
    onSuccess: async () => {
      await Promise.all([queryClient.invalidateQueries({ queryKey: ["admin", "settings"] }), queryClient.invalidateQueries({ queryKey: ["catalog"] })]);
      toast.success("Ayarlar kaydedildi");
    },
    onError: () => toast.error("Ayarlar kaydedilemedi. Lütfen tekrar deneyin."),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const fee = Number(form.shipping_fee.replace(",", "."));
    const threshold = Number(form.free_shipping_threshold.replace(",", "."));
    if (!Number.isFinite(fee) || fee < 0 || !Number.isFinite(threshold) || threshold < 0) return setError("Teslimat ücreti ve ücretsiz teslimat sınırı için geçerli tutarlar girin.");
    if (form.email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) return setError("Geçerli bir e-posta adresi girin.");
    if (form.returns_email.trim() && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.returns_email.trim())) return setError("Geçerli bir iade bildirim e-postası girin.");
    if (!isUrl(form.instagram_url.trim()) || !isUrl(form.facebook_url.trim())) return setError("Sosyal medya bağlantıları https:// ile başlamalıdır.");
    setError(null);
    save.mutate();
  };

  const field = (key: keyof Form, label: string, props: { placeholder?: string; hint?: string; className?: string } = {}) => (
    <FormField id={`ayar-${key}`} label={label} {...(props.hint ? { hint: props.hint } : {})} {...(props.className ? { className: props.className } : {})}>
      <Input id={`ayar-${key}`} value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })} maxLength={300} {...(props.placeholder ? { placeholder: props.placeholder } : {})} />
    </FormField>
  );

  if (!query.data) {
    return <AdminPage title="Ayarlar"><AdminCard><AdminState loading={query.isPending} error={query.isError} onRetry={() => void query.refetch()} /></AdminCard></AdminPage>;
  }

  return (
    <AdminPage title="Ayarlar" description="Marka, iletişim, teslimat ve banka bilgilerinizi buradan güncelleyin">
      <form onSubmit={submit} className="space-y-6" noValidate>
        <AdminCard className="grid gap-4 p-6 sm:grid-cols-2">
          <h2 className="text-xl font-semibold sm:col-span-2">Marka ve İletişim</h2>
          {field("store_name", "Marka Adı", {  })}
          {field("phone", "Telefon", { placeholder: "0212 000 00 00" })}
          {field("email", "E-posta Adresi")}
          {field("whatsapp", "WhatsApp Numarası", { placeholder: "905xxxxxxxxx" })}
          {field("address", "İşletme Adresi", { className: "sm:col-span-2" })}
          {field("instagram_url", "Instagram Bağlantısı", { placeholder: "https://www.instagram.com/rosechocolate.tr/" })}
          {field("facebook_url", "Facebook Bağlantısı", { placeholder: "https://facebook.com/…" })}
        </AdminCard>
        <AdminCard className="grid gap-4 p-6 sm:grid-cols-2">
          <h2 className="text-xl font-semibold sm:col-span-2">İşletme Bilgileri</h2>
          {field("legal_business_name", "Ticari Unvan", { hint: "Yasal metinlerde ve sözleşmelerde gösterilir" })}
          {field("tax_office", "Vergi Dairesi")}
          {field("tax_number", "Vergi Numarası")}
          {field("returns_email", "İade Bildirim E-postası", { hint: "İade ve ayıplı ürün bildirimleri için gösterilir" })}
          {field("kvkk_contact", "KVKK İletişim Bilgileri", { className: "sm:col-span-2", hint: "E-posta, posta adresi veya başvuru yöntemi yazılabilir" })}
        </AdminCard>
        <AdminCard className="grid gap-4 p-6 sm:grid-cols-2">
          <h2 className="text-xl font-semibold sm:col-span-2">Teslimat</h2>
          {field("shipping_fee", "Teslimat Ücreti (₺)")}
          {field("free_shipping_threshold", "Ücretsiz Teslimat Sınırı (₺)", { hint: "Bu tutar ve üzerindeki siparişlerde teslimat ücretsizdir" })}
        </AdminCard>
        <AdminCard className="grid gap-4 p-6 sm:grid-cols-2">
          <h2 className="text-xl font-semibold sm:col-span-2">Havale / EFT Bilgileri</h2>
          {field("bank_name", "Banka Adı")}
          {field("bank_account_holder", "Hesap Sahibi")}
          {field("bank_iban", "IBAN", { placeholder: "TR00 0000 0000 0000 0000 0000 00", className: "sm:col-span-2", hint: "Havale ile ödeme seçen müşterilere sipariş sayfasında gösterilir" })}
        </AdminCard>
        {error && <p role="alert" className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
        <Button type="submit" size="lg" disabled={save.isPending}>{save.isPending ? "Kaydediliyor…" : "Ayarları Kaydet"}</Button>
      </form>
    </AdminPage>
  );
}
