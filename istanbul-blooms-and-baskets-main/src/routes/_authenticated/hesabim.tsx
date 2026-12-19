import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { LogOut, MapPin, Package, Pencil, Plus, Trash2, UserRound } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { AddressFields, EMPTY_ADDRESS, validateAddress, type AddressErrors, type AddressValues } from "@/components/shop/address-form";
import { OrderStatusBadge } from "@/components/shop/order-status";
import { PageHeader } from "@/components/shop/product-card";
import { useIsAdmin, useSignOut } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import type { Tables } from "@/integrations/supabase/types";
import { formatDate, formatPrice } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/hesabim")({
  head: () => ({
    meta: [
      { title: "Hesabım" },
      { name: "description", content: "Siparişlerinizi, teslimat adreslerinizi ve üyelik bilgilerinizi yönetin." },
      { property: "og:title", content: "Hesabım" },
      { property: "og:description", content: "Siparişlerinizi, adreslerinizi ve üyelik bilgilerinizi yönetin." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AccountPage,
});

type Tab = "siparisler" | "adresler" | "bilgiler";
const TABS: { id: Tab; label: string; icon: typeof Package }[] = [
  { id: "siparisler", label: "Siparişlerim", icon: Package },
  { id: "adresler", label: "Adreslerim", icon: MapPin },
  { id: "bilgiler", label: "Üyelik Bilgilerim", icon: UserRound },
];

function AccountPage() {
  const { user } = Route.useRouteContext();
  const [tab, setTab] = useState<Tab>("siparisler");
  const signOut = useSignOut();
  const isAdmin = useIsAdmin();

  return (
    <>
      <PageHeader title="Hesabım" description={user.email ?? ""} />
      <div className="container-shop grid gap-8 py-10 lg:grid-cols-[16rem_1fr]">
        <aside className="no-scrollbar flex gap-2 overflow-x-auto lg:flex-col">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" onClick={() => setTab(id)} className={cn("flex shrink-0 items-center gap-3 rounded-full px-5 py-3 text-sm font-medium transition", tab === id ? "bg-primary text-primary-foreground" : "bg-card text-foreground hover:bg-secondary")}>
              <Icon className="size-4" /> {label}
            </button>
          ))}
          {isAdmin && (
            <Link to="/admin" className="flex shrink-0 items-center gap-3 rounded-full bg-accent px-5 py-3 text-sm font-medium text-accent-foreground transition hover:bg-leaf hover:text-leaf-foreground">
              Yönetim Paneli
            </Link>
          )}
          <button type="button" onClick={() => void signOut()} className="flex shrink-0 items-center gap-3 rounded-full px-5 py-3 text-sm font-medium text-muted-foreground transition hover:bg-destructive/10 hover:text-destructive">
            <LogOut className="size-4" /> Çıkış Yap
          </button>
        </aside>
        <section>
          {tab === "siparisler" && <OrdersTab userId={user.id} />}
          {tab === "adresler" && <AddressesTab userId={user.id} />}
          {tab === "bilgiler" && <ProfileTab userId={user.id} email={user.email ?? ""} />}
        </section>
      </div>
    </>
  );
}

function LoadError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="rounded-3xl bg-destructive/10 p-6 text-sm text-destructive">
      Bilgiler yüklenirken bir sorun oluştu.{" "}
      <button type="button" onClick={onRetry} className="font-semibold underline">
        Tekrar dene
      </button>
    </div>
  );
}

function OrdersTab({ userId }: { userId: string }) {
  const query = useQuery({
    queryKey: ["orders", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("id, order_number, status, total, created_at, delivery_date").eq("user_id", userId).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  if (query.isPending) return <div className="space-y-3"><Skeleton className="h-24 rounded-3xl" /><Skeleton className="h-24 rounded-3xl" /></div>;
  if (query.isError) return <LoadError onRetry={() => void query.refetch()} />;
  if (query.data.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-border bg-card p-10 text-center">
        <h2 className="text-2xl font-semibold">Henüz siparişiniz bulunmuyor</h2>
        <p className="mt-2 text-muted-foreground">İlk siparişinizi verdiğinizde burada görüntülenecek.</p>
        <Button asChild className="mt-5"><Link to="/urunler">Alışverişe Başla</Link></Button>
      </div>
    );
  }
  return (
    <ul className="space-y-3">
      {query.data.map((o) => (
        <li key={o.id}>
          <Link to="/siparis/$id" params={{ id: o.id }} className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border/70 bg-card p-5 shadow-soft transition hover:border-primary">
            <div>
              <p className="font-display text-lg font-semibold">Sipariş {o.order_number}</p>
              <p className="text-sm text-muted-foreground">
                {formatDate(o.created_at)}
                {o.delivery_date ? ` · Teslimat: ${formatDate(o.delivery_date)}` : ""}
              </p>
            </div>
            <div className="flex items-center gap-4">
              <OrderStatusBadge status={o.status} />
              <span className="font-display text-lg font-semibold">{formatPrice(o.total)}</span>
            </div>
          </Link>
        </li>
      ))}
    </ul>
  );
}

type Address = Tables<"addresses">;

function AddressesTab({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["addresses", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("addresses").select("*").eq("user_id", userId).order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  const [editing, setEditing] = useState<Address | "new" | null>(null);
  const [values, setValues] = useState<AddressValues>(EMPTY_ADDRESS);
  const [errors, setErrors] = useState<AddressErrors>({});
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["addresses", userId] });

  const open = (target: Address | "new") => {
    setEditing(target);
    setErrors({});
    setValues(target === "new" ? EMPTY_ADDRESS : { title: target.title, full_name: target.full_name, phone: target.phone, city: target.city, district: target.district, address_line: target.address_line });
  };

  const save = useMutation({
    mutationFn: async (data: AddressValues) => {
      const result = editing === "new" || editing === null ? await supabase.from("addresses").insert({ ...data, user_id: userId }) : await supabase.from("addresses").update(data).eq("id", editing.id).eq("user_id", userId);
      if (result.error) throw result.error;
    },
    onSuccess: async () => {
      await refresh();
      setEditing(null);
      toast.success("Adresiniz kaydedildi");
    },
    onError: () => toast.error("Adres kaydedilemedi. Lütfen tekrar deneyin."),
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("addresses").delete().eq("id", id).eq("user_id", userId);
      if (error) throw error;
    },
    onSuccess: async () => {
      await refresh();
      toast.success("Adres silindi");
    },
    onError: () => toast.error("Adres silinemedi. Lütfen tekrar deneyin."),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const { data, errors: found } = validateAddress(values);
    setErrors(found);
    if (data) save.mutate(data);
  };

  return (
    <div>
      <div className="mb-5 flex items-center justify-between">
        <h2 className="text-2xl font-semibold">Teslimat Adreslerim</h2>
        <Button onClick={() => open("new")}><Plus /> Yeni Adres</Button>
      </div>
      {query.isPending && <Skeleton className="h-32 rounded-3xl" />}
      {query.isError && <LoadError onRetry={() => void query.refetch()} />}
      {query.data?.length === 0 && <p className="rounded-3xl border border-dashed border-border bg-card p-10 text-center text-muted-foreground">Kayıtlı adresiniz bulunmuyor. Yeni bir adres ekleyerek siparişlerinizi hızlandırabilirsiniz.</p>}
      <div className="grid gap-4 sm:grid-cols-2">
        {query.data?.map((a) => (
          <div key={a.id} className="rounded-3xl border border-border/70 bg-card p-5 shadow-soft">
            <p className="font-display text-lg font-semibold">{a.title}</p>
            <p className="mt-2 text-sm">{a.full_name} · {a.phone}</p>
            <p className="mt-1 text-sm text-muted-foreground">{a.address_line}</p>
            <p className="text-sm text-muted-foreground">{a.district} / {a.city}</p>
            <div className="mt-4 flex gap-2">
              <Button size="sm" variant="soft" onClick={() => open(a)}><Pencil /> Düzenle</Button>
              <Button size="sm" variant="ghost" disabled={remove.isPending} onClick={() => remove.mutate(a.id)}><Trash2 /> Sil</Button>
            </div>
          </div>
        ))}
      </div>

      <Dialog open={editing !== null} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-xl">
          <DialogHeader>
            <DialogTitle className="font-display text-2xl">{editing === "new" ? "Yeni Adres Ekle" : "Adresi Düzenle"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={submit} noValidate>
            <AddressFields values={values} errors={errors} onChange={setValues} idPrefix="hesap-adres" />
            <DialogFooter className="mt-6">
              <Button type="button" variant="ghost" onClick={() => setEditing(null)}>Vazgeç</Button>
              <Button type="submit" disabled={save.isPending}>{save.isPending ? "Kaydediliyor…" : "Kaydet"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function ProfileTab({ userId, email }: { userId: string; email: string }) {
  const queryClient = useQueryClient();
  const query = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("full_name, phone").eq("id", userId).maybeSingle();
      if (error) throw error;
      return data ?? { full_name: "", phone: "" };
    },
  });
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  useEffect(() => {
    if (query.data) {
      setFullName(query.data.full_name);
      setPhone(query.data.phone);
    }
  }, [query.data]);

  const save = useMutation({
    mutationFn: async () => {
      const { error } = await supabase.from("profiles").update({ full_name: fullName.trim(), phone: phone.trim() }).eq("id", userId);
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["profile", userId] });
      toast.success("Bilgileriniz güncellendi");
    },
    onError: () => toast.error("Bilgileriniz güncellenemedi. Lütfen tekrar deneyin."),
  });

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (fullName.trim().length < 3) {
      toast.error("Lütfen adınızı ve soyadınızı girin");
    } else if (phone.trim() && phone.replace(/\D/g, "").length < 10) {
      toast.error("Lütfen geçerli bir telefon numarası girin");
    } else {
      save.mutate();
    }
  };

  if (query.isPending) return <Skeleton className="h-64 rounded-3xl" />;
  if (query.isError) return <LoadError onRetry={() => void query.refetch()} />;

  return (
    <form onSubmit={submit} className="max-w-xl space-y-4 rounded-3xl border border-border/70 bg-card p-6 shadow-soft" noValidate>
      <h2 className="text-2xl font-semibold">Üyelik Bilgilerim</h2>
      <div className="space-y-1.5">
        <Label htmlFor="profil-email">E-posta Adresi</Label>
        <Input id="profil-email" value={email} disabled />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="profil-ad">Ad Soyad</Label>
        <Input id="profil-ad" value={fullName} onChange={(e) => setFullName(e.target.value)} maxLength={120} autoComplete="name" />
      </div>
      <div className="space-y-1.5">
        <Label htmlFor="profil-tel">Telefon</Label>
        <Input id="profil-tel" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} maxLength={20} placeholder="05xx xxx xx xx" />
      </div>
      <Button type="submit" disabled={save.isPending}>{save.isPending ? "Kaydediliyor…" : "Bilgilerimi Güncelle"}</Button>
    </form>
  );
}
