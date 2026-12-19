import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { AdminCard, AdminPage, AdminState, ConfirmDelete, FormField, ImageUploader } from "@/components/admin/admin-ui";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { slugify } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/kategoriler")({
  component: AdminCategories,
});

type Category = Tables<"categories">;
const EMPTY = { name: "", description: "", sort_order: "0", image_url: "" };

function AdminCategories() {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["admin", "categories"],
    queryFn: async () => {
      const { data, error } = await supabase.from("categories").select("*").order("sort_order");
      if (error) throw error;
      return data;
    },
  });
  const [editing, setEditing] = useState<Category | "new" | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const refresh = () => Promise.all([queryClient.invalidateQueries({ queryKey: ["admin"] }), queryClient.invalidateQueries({ queryKey: ["catalog"] })]);

  const open = (target: Category | "new") => {
    setEditing(target);
    setError(null);
    setForm(target === "new" ? { ...EMPTY, sort_order: String((query.data?.length ?? 0) + 1) } : { name: target.name, description: target.description, sort_order: String(target.sort_order), image_url: target.image_url });
  };

  const save = useMutation({
    mutationFn: async () => {
      const payload = { name: form.name.trim(), description: form.description.trim(), sort_order: Number(form.sort_order) || 0, image_url: form.image_url };
      const result = editing === "new" || editing === null ? await supabase.from("categories").insert({ ...payload, slug: slugify(payload.name) }) : await supabase.from("categories").update(payload).eq("id", editing.id);
      if (result.error) throw result.error;
    },
    onSuccess: async () => {
      await refresh();
      setEditing(null);
      toast.success("Kategori kaydedildi");
    },
    onError: (err: { code?: string }) => toast.error(err.code === "23505" ? "Bu adda bir kategori zaten var." : "Kategori kaydedilemedi. Lütfen tekrar deneyin."),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error: err } = await supabase.from("categories").delete().eq("id", id);
      if (err) throw err;
    },
    onSuccess: async () => {
      await refresh();
      toast.success("Kategori silindi");
    },
    onError: () => toast.error("Kategori silinemedi. Lütfen tekrar deneyin."),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return setError("Kategori adı en az 2 karakter olmalıdır");
    if (form.name.length > 80) return setError("Kategori adı en fazla 80 karakter olabilir");
    setError(null);
    save.mutate();
  };

  return (
    <AdminPage title="Kategoriler" description="Mağazanızdaki kategorileri düzenleyin" action={<Button onClick={() => open("new")}><Plus /> Yeni Kategori</Button>}>
      <AdminCard>
        <AdminState loading={query.isPending} error={query.isError} onRetry={() => void query.refetch()} />
        {query.data?.length === 0 && <p className="p-8 text-center text-sm text-muted-foreground">Henüz kategori eklenmedi.</p>}
        <ul className="divide-y divide-border">
          {query.data?.map((c) => (
            <li key={c.id} className="flex items-center gap-4 p-4">
              <span className="size-14 shrink-0 overflow-hidden rounded-2xl bg-cream">{c.image_url && <img src={c.image_url} alt="" loading="lazy" className="size-full object-cover" />}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-medium">{c.name}</span>
                <span className="block truncate text-sm text-muted-foreground">{c.description || "Açıklama eklenmedi"}</span>
              </span>
              <span className="hidden text-sm text-muted-foreground sm:block">Sıra: {c.sort_order}</span>
              <Button size="icon" variant="ghost" aria-label="Düzenle" onClick={() => open(c)}><Pencil /></Button>
              <ConfirmDelete title="Kategori silinsin mi?" description={`“${c.name}” silinecek. Bu kategorideki ürünler silinmez, kategorisiz kalır.`} onConfirm={() => remove.mutate(c.id)} disabled={remove.isPending} />
            </li>
          ))}
        </ul>
      </AdminCard>

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
          <DialogHeader><DialogTitle className="font-display text-2xl">{editing === "new" ? "Yeni Kategori" : "Kategoriyi Düzenle"}</DialogTitle></DialogHeader>
          <form onSubmit={submit} className="space-y-4" noValidate>
            <FormField id="kat-ad" label="Kategori Adı" error={error ?? undefined}>
              <Input id="kat-ad" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={80} />
            </FormField>
            <FormField id="kat-aciklama" label="Açıklama">
              <Textarea id="kat-aciklama" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={300} />
            </FormField>
            <FormField id="kat-sira" label="Sıra Numarası" hint="Küçük sayılar menüde önce görünür">
              <Input id="kat-sira" inputMode="numeric" value={form.sort_order} onChange={(e) => setForm({ ...form, sort_order: e.target.value })} />
            </FormField>
            <div className="space-y-2">
              <p className="text-sm font-medium">Kategori Görseli</p>
              <ImageUploader max={1} images={form.image_url ? [form.image_url] : []} onChange={(images) => setForm((f) => ({ ...f, image_url: images[0] ?? "" }))} />
            </div>
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Vazgeç</Button>
              <Button type="submit" disabled={save.isPending}>{save.isPending ? "Kaydediliyor…" : "Kaydet"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </AdminPage>
  );
}
