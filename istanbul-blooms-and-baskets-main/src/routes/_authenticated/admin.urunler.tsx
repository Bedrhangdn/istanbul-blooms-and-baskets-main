import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Textarea } from "@/components/ui/textarea";
import { AdminCard, AdminPage, AdminState, ConfirmDelete, FormField, ImageUploader } from "@/components/admin/admin-ui";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { formatPrice, slugify } from "@/lib/format";
import { productFallbackImage } from "@/lib/image-fallbacks";

export const Route = createFileRoute("/_authenticated/admin/urunler")({
  component: AdminProducts,
});

type Product = Tables<"products">;

interface FormState {
  name: string;
  code: string;
  category_id: string;
  price: string;
  discount_price: string;
  stock: string;
  description: string;
  images: string[];
  is_bestseller: boolean;
  is_new: boolean;
  is_active: boolean;
}

const EMPTY: FormState = { name: "", code: "", category_id: "", price: "", discount_price: "", stock: "0", description: "", images: [], is_bestseller: false, is_new: true, is_active: true };
const parseMoney = (v: string) => Number(v.replace(",", "."));

function AdminProducts() {
  const queryClient = useQueryClient();
  const products = useQuery({
    queryKey: ["admin", "products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").order("created_at", { ascending: false }).limit(1000);
      if (error) throw error;
      return data;
    },
  });
  const categories = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });

  const [term, setTerm] = useState("");
  const [editing, setEditing] = useState<Product | "new" | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  const refresh = () => Promise.all([queryClient.invalidateQueries({ queryKey: ["admin"] }), queryClient.invalidateQueries({ queryKey: ["catalog"] })]);

  const open = (target: Product | "new") => {
    setEditing(target);
    setErrors({});
    setForm(
      target === "new"
        ? EMPTY
        : {
            name: target.name,
            code: target.code,
            category_id: target.category_id ?? "",
            price: String(target.price),
            discount_price: target.discount_price === null ? "" : String(target.discount_price),
            stock: String(target.stock),
            description: target.description,
            images: target.images,
            is_bestseller: target.is_bestseller,
            is_new: target.is_new,
            is_active: target.is_active,
          },
    );
  };

  const save = useMutation({
    mutationFn: async () => {
      const payload = {
        name: form.name.trim(),
        code: form.code.trim().toUpperCase(),
        category_id: form.category_id || null,
        price: parseMoney(form.price),
        discount_price: form.discount_price.trim() ? parseMoney(form.discount_price) : null,
        stock: Number(form.stock),
        description: form.description.trim(),
        images: form.images,
        is_bestseller: form.is_bestseller,
        is_new: form.is_new,
        is_active: form.is_active,
      };
      const result = editing === "new" || editing === null ? await supabase.from("products").insert({ ...payload, slug: slugify(payload.name) }) : await supabase.from("products").update(payload).eq("id", editing.id);
      if (result.error) throw result.error;
    },
    onSuccess: async () => {
      await refresh();
      setEditing(null);
      toast.success("Ürün kaydedildi");
    },
    onError: (err: { code?: string }) => toast.error(err.code === "23505" ? "Bu ürün adı veya ürün kodu zaten kullanılıyor." : "Ürün kaydedilemedi. Lütfen tekrar deneyin."),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("products").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: async () => {
      await refresh();
      toast.success("Ürün silindi");
    },
    onError: () => toast.error("Ürün silinemedi. Lütfen tekrar deneyin."),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const found: Partial<Record<keyof FormState, string>> = {};
    const price = parseMoney(form.price);
    const discount = form.discount_price.trim() ? parseMoney(form.discount_price) : null;
    const stock = Number(form.stock);
    if (form.name.trim().length < 3) found.name = "Ürün adı en az 3 karakter olmalıdır";
    if (form.name.length > 150) found.name = "Ürün adı en fazla 150 karakter olabilir";
    if (form.code.trim().length < 2) found.code = "Ürün kodu girin";
    if (!form.price.trim() || !Number.isFinite(price) || price <= 0) found.price = "Geçerli bir fiyat girin";
    if (discount !== null && (!Number.isFinite(discount) || discount <= 0 || discount >= price)) found.discount_price = "İndirimli fiyat, normal fiyattan düşük olmalıdır";
    if (!Number.isInteger(stock) || stock < 0) found.stock = "Stok adedi 0 veya daha büyük bir tam sayı olmalıdır";
    if (form.description.length > 3000) found.description = "Açıklama en fazla 3000 karakter olabilir";
    setErrors(found);
    if (Object.keys(found).length === 0) save.mutate();
  };

  const categoryName = (id: string | null) => categories.data?.find((c) => c.id === id)?.name ?? "—";
  const needle = term.trim().toLocaleLowerCase("tr-TR");
  const list = (products.data ?? []).filter((p) => !needle || `${p.name} ${p.code}`.toLocaleLowerCase("tr-TR").includes(needle));

  return (
    <AdminPage title="Ürünler" description="Ürün ekleyin, fiyat ve stok bilgilerini güncelleyin" action={<Button onClick={() => open("new")}><Plus /> Yeni Ürün</Button>}>
      <div className="relative mb-4 max-w-sm">
        <Search className="absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={term} onChange={(e) => setTerm(e.target.value)} placeholder="Ürün adı veya koduyla ara" aria-label="Ürün ara" className="h-10 rounded-full bg-card pl-10" />
      </div>
      <AdminCard className="overflow-x-auto">
        <AdminState loading={products.isPending} error={products.isError} onRetry={() => void products.refetch()} />
        {products.data && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Ürün</TableHead>
                <TableHead>Kategori</TableHead>
                <TableHead>Fiyat</TableHead>
                <TableHead>Stok</TableHead>
                <TableHead>Durum</TableHead>
                <TableHead className="text-right">İşlemler</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.length === 0 && (
                <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">Ürün bulunamadı.</TableCell></TableRow>
              )}
              {list.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <div className="flex min-w-56 items-center gap-3">
                      <span className="size-12 shrink-0 overflow-hidden rounded-xl bg-cream">{p.images[0] && <img src={p.images[0]} alt="" loading="lazy" onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = productFallbackImage(p.code); }} className="size-full object-cover" />}</span>
                      <span><span className="block font-medium">{p.name}</span><span className="text-xs text-muted-foreground">{p.code}</span></span>
                    </div>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">{categoryName(p.category_id)}</TableCell>
                  <TableCell className="whitespace-nowrap">
                    {p.discount_price !== null ? (<><span className="font-medium">{formatPrice(p.discount_price)}</span> <span className="text-xs text-muted-foreground line-through">{formatPrice(p.price)}</span></>) : <span className="font-medium">{formatPrice(p.price)}</span>}
                  </TableCell>
                  <TableCell><span className={p.stock <= 5 ? "font-semibold text-destructive" : ""}>{p.stock}</span></TableCell>
                  <TableCell><span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${p.is_active ? "bg-accent text-accent-foreground" : "bg-muted text-muted-foreground"}`}>{p.is_active ? "Satışta" : "Gizli"}</span></TableCell>
                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Button size="icon" variant="ghost" aria-label="Düzenle" onClick={() => open(p)}><Pencil /></Button>
                      <ConfirmDelete title="Ürün silinsin mi?" description={`“${p.name}” kalıcı olarak silinecek. Geçmiş siparişlerdeki kayıtlar korunur.`} onConfirm={() => remove.mutate(p.id)} disabled={remove.isPending} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </AdminCard>

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader><DialogTitle className="font-display text-2xl">{editing === "new" ? "Yeni Ürün Ekle" : "Ürünü Düzenle"}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
            <FormField id="urun-ad" label="Ürün Adı" error={errors.name} className="sm:col-span-2">
              <Input id="urun-ad" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={150} />
            </FormField>
            <FormField id="urun-kod" label="Ürün Kodu" error={errors.code}>
              <Input id="urun-kod" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} maxLength={30} placeholder="MS-103" />
            </FormField>
            <FormField id="urun-kategori" label="Kategori">
              <Select value={form.category_id || "none"} onValueChange={(v) => setForm({ ...form, category_id: v === "none" ? "" : v })}>
                <SelectTrigger id="urun-kategori"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Kategorisiz</SelectItem>
                  {categories.data?.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </FormField>
            <FormField id="urun-fiyat" label="Fiyat (₺)" error={errors.price}>
              <Input id="urun-fiyat" inputMode="decimal" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="899,00" />
            </FormField>
            <FormField id="urun-indirim" label="İndirimli Fiyat (₺)" error={errors.discount_price} hint="İndirim yoksa boş bırakın">
              <Input id="urun-indirim" inputMode="decimal" value={form.discount_price} onChange={(e) => setForm({ ...form, discount_price: e.target.value })} />
            </FormField>
            <FormField id="urun-stok" label="Stok Adedi" error={errors.stock}>
              <Input id="urun-stok" inputMode="numeric" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </FormField>
            <div className="flex flex-col justify-end gap-3 text-sm">
              <label className="flex items-center gap-3"><Switch checked={form.is_active} onCheckedChange={(v) => setForm({ ...form, is_active: v })} /> Satışta göster</label>
              <label className="flex items-center gap-3"><Switch checked={form.is_bestseller} onCheckedChange={(v) => setForm({ ...form, is_bestseller: v })} /> Çok satanlarda göster</label>
              <label className="flex items-center gap-3"><Switch checked={form.is_new} onCheckedChange={(v) => setForm({ ...form, is_new: v })} /> Yeni ürün etiketi</label>
            </div>
            <FormField id="urun-aciklama" label="Ürün Açıklaması" error={errors.description} className="sm:col-span-2">
              <Textarea id="urun-aciklama" rows={5} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={3000} />
            </FormField>
            <div className="space-y-2 sm:col-span-2">
              <p className="text-sm font-medium">Ürün Görselleri</p>
              <ImageUploader images={form.images} onChange={(images) => setForm((f) => ({ ...f, images }))} />
              <p className="text-xs text-muted-foreground">İlk görsel ana görsel olarak kullanılır. En fazla 6 görsel, her biri en çok 5 MB.</p>
            </div>
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Vazgeç</Button>
              <Button type="submit" disabled={save.isPending}>{save.isPending ? "Kaydediliyor…" : "Kaydet"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminPage>
  );
}
