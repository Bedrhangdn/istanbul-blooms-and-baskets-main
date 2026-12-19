import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdminCard, AdminPage, AdminState, ConfirmDelete, FormField } from "@/components/admin/admin-ui";
import { supabase } from "@/integrations/supabase/client";
import { formatDate, formatPrice } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/kuponlar")({
  component: AdminCoupons,
});

const EMPTY = { code: "", discount_type: "percent", value: "", min_order_amount: "0", expires_at: "" };

function AdminCoupons() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["admin", "coupons"],
    queryFn: async () => {
      const { data, error } = await supabase.from("coupons").select("*").order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [minimums, setMinimums] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const refresh = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["admin", "coupons"] }),
      queryClient.invalidateQueries({ queryKey: ["storefront", "active-coupon"] }),
    ]);
  };

  const create = useMutation({
    mutationFn: async () => {
      const { error: err } = await supabase.from("coupons").insert({
        code: form.code.trim().toUpperCase(),
        discount_type: form.discount_type,
        value: Number(form.value.replace(",", ".")),
        min_order_amount: Number(form.min_order_amount.replace(",", ".")) || 0,
        expires_at: form.expires_at ? new Date(`${form.expires_at}T23:59:59+03:00`).toISOString() : null,
      });
      if (err) throw err;
    },
    onSuccess: async () => {
      await refresh();
      setOpen(false);
      setForm(EMPTY);
      toast.success("Kupon oluşturuldu");
    },
    onError: (err: { code?: string }) => toast.error(err.code === "23505" ? "Bu kupon kodu zaten kullanılıyor." : "Kupon oluşturulamadı. Lütfen tekrar deneyin."),
  });

  const toggle = useMutation({
    mutationFn: async ({ id, is_active }: { id: string; is_active: boolean }) => {
      const { error: err } = await supabase.from("coupons").update({ is_active }).eq("id", id);
      if (err) throw err;
    },
    onSuccess: refresh,
    onError: () => toast.error("Kupon güncellenemedi."),
  });

  const updateMinimum = useMutation({
    mutationFn: async ({ id, value }: { id: string; value: string }) => {
      const amount = Number(value.replace(",", "."));
      if (!Number.isFinite(amount) || amount < 0) throw new Error("Geçerli bir minimum tutar girin.");
      const { error: err } = await supabase.from("coupons").update({ min_order_amount: amount }).eq("id", id);
      if (err) throw err;
    },
    onSuccess: refresh,
    onError: (err: Error) => toast.error(err.message || "Minimum tutar güncellenemedi."),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error: err } = await supabase.from("coupons").delete().eq("id", id);
      if (err) throw err;
    },
    onSuccess: async () => {
      await refresh();
      toast.success("Kupon silindi");
    },
    onError: () => toast.error("Kupon silinemedi."),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const value = Number(form.value.replace(",", "."));
    if (!/^[A-Za-z0-9]{3,30}$/.test(form.code.trim())) return setError("Kupon kodu 3-30 karakter olmalı, yalnızca harf ve rakam içermelidir");
    if (!Number.isFinite(value) || value <= 0) return setError("Geçerli bir indirim değeri girin");
    if (form.discount_type === "percent" && value > 100) return setError("Yüzde indirimi 100'den büyük olamaz");
    setError(null);
    create.mutate();
  };

  return (
    <AdminPage title="Kuponlar" description="İndirim kuponları oluşturun ve yönetin" action={<Button onClick={() => { setOpen(true); setError(null); }}><Plus /> Yeni Kupon</Button>}>
      <AdminCard className="overflow-x-auto">
        <AdminState loading={query.isPending} error={query.isError} onRetry={() => void query.refetch()} />
        {query.data && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Kod</TableHead>
                <TableHead>İndirim</TableHead>
                <TableHead>En Az Sepet Tutarı</TableHead>
                <TableHead>Son Kullanma</TableHead>
                <TableHead>Etkin</TableHead>
                <TableHead className="text-right">Sil</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {query.data.length === 0 && <TableRow><TableCell colSpan={6} className="py-10 text-center text-muted-foreground">Henüz kupon oluşturulmadı.</TableCell></TableRow>}
              {query.data.map((c) => (
                <TableRow key={c.id}>
                  <TableCell className="font-semibold tracking-wide">{c.code}</TableCell>
                  <TableCell>{c.discount_type === "percent" ? `%${c.value}` : formatPrice(c.value)}</TableCell>
                  <TableCell>
                    <Input
                      type="number"
                      min="0"
                      step="0.01"
                      value={minimums[c.id] ?? String(c.min_order_amount)}
                      onChange={(e) => setMinimums((current) => ({ ...current, [c.id]: e.target.value }))}
                      onBlur={() => updateMinimum.mutate({ id: c.id, value: minimums[c.id] ?? String(c.min_order_amount) })}
                      className="h-9 w-32"
                      aria-label={`${c.code} minimum sepet tutarı`}
                    />
                  </TableCell>
                  <TableCell>{c.expires_at ? formatDate(c.expires_at) : "Süresiz"}</TableCell>
                  <TableCell><Switch checked={c.is_active} onCheckedChange={(v) => toggle.mutate({ id: c.id, is_active: v })} aria-label="Kuponu etkinleştir" /></TableCell>
                  <TableCell className="text-right"><ConfirmDelete title="Kupon silinsin mi?" description={`${c.code} kuponu kalıcı olarak silinecek.`} onConfirm={() => remove.mutate(c.id)} disabled={remove.isPending} /></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </AdminCard>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader><DialogTitle className="font-display text-2xl">Yeni Kupon</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
            <FormField id="kupon-kod" label="Kupon Kodu" className="sm:col-span-2">
              <Input id="kupon-kod" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })} maxLength={30} className="uppercase" placeholder="BAHAR15" />
            </FormField>
            <FormField id="kupon-tur" label="İndirim Türü">
              <Select value={form.discount_type} onValueChange={(v) => setForm({ ...form, discount_type: v })}>
                <SelectTrigger id="kupon-tur"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="percent">Yüzde (%)</SelectItem>
                  <SelectItem value="fixed">Sabit Tutar (₺)</SelectItem>
                </SelectContent>
              </Select>
            </FormField>
            <FormField id="kupon-deger" label={form.discount_type === "percent" ? "İndirim Oranı (%)" : "İndirim Tutarı (₺)"}>
              <Input id="kupon-deger" inputMode="decimal" value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} />
            </FormField>
            <FormField id="kupon-min" label="En Az Sepet Tutarı (₺)">
              <Input id="kupon-min" type="number" min="0" step="0.01" inputMode="decimal" placeholder="500" value={form.min_order_amount} onChange={(e) => setForm({ ...form, min_order_amount: e.target.value })} />
            </FormField>
            <FormField id="kupon-son" label="Son Kullanma Tarihi" hint="Süresiz için boş bırakın">
              <Input id="kupon-son" type="date" lang="tr" value={form.expires_at} onChange={(e) => setForm({ ...form, expires_at: e.target.value })} />
            </FormField>
            {error && <p role="alert" className="text-sm text-destructive sm:col-span-2">{error}</p>}
            <DialogFooter className="sm:col-span-2">
              <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Vazgeç</Button>
              <Button type="submit" disabled={create.isPending}>{create.isPending ? "Kaydediliyor…" : "Kuponu Oluştur"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminPage>
  );
}
