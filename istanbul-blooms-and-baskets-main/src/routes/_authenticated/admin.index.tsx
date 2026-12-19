import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Clock, Package, ShoppingCart, TrendingUp, Users } from "lucide-react";
import { AdminCard, AdminPage, AdminState } from "@/components/admin/admin-ui";
import { OrderStatusBadge } from "@/components/shop/order-status";
import { supabase } from "@/integrations/supabase/client";
import { formatDate, formatPrice } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/")({
  component: Dashboard,
});

const dayKey = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(d);

function Dashboard() {
  const query = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: async () => {
      const since = new Date(Date.now() - 30 * 86_400_000).toISOString();
      const [orders, recent, customers, products, lowStock] = await Promise.all([
        supabase.from("orders").select("total, status, created_at").gte("created_at", since).limit(1000),
        supabase.from("orders").select("id, order_number, recipient_name, total, status, created_at").order("created_at", { ascending: false }).limit(6),
        supabase.from("profiles").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("products").select("id, name, code, stock").lte("stock", 5).order("stock").limit(8),
      ]);
      for (const r of [orders, recent, customers, products, lowStock]) if (r.error) throw r.error;
      return { orders: orders.data ?? [], recent: recent.data ?? [], customers: customers.count ?? 0, products: products.count ?? 0, lowStock: lowStock.data ?? [] };
    },
  });

  if (!query.data) {
    return (
      <AdminPage title="Genel Bakış">
        <AdminCard><AdminState loading={query.isPending} error={query.isError} onRetry={() => void query.refetch()} /></AdminCard>
      </AdminPage>
    );
  }

  const { orders, recent, customers, products, lowStock } = query.data;
  const valid = orders.filter((o) => o.status !== "cancelled");
  const revenue = valid.reduce((sum, o) => sum + o.total, 0);
  const pending = orders.filter((o) => o.status === "pending").length;
  const days = Array.from({ length: 14 }, (_, i) => {
    const date = new Date(Date.now() - (13 - i) * 86_400_000);
    const key = dayKey(date);
    return { key, label: formatDate(date).slice(0, 5), total: valid.filter((o) => dayKey(new Date(o.created_at)) === key).reduce((s, o) => s + o.total, 0) };
  });
  const maxDay = Math.max(...days.map((d) => d.total), 1);

  const stats = [
    { label: "Son 30 Gün Ciro", value: formatPrice(revenue), icon: TrendingUp },
    { label: "Son 30 Gün Sipariş", value: String(valid.length), icon: ShoppingCart },
    { label: "Onay Bekleyen Sipariş", value: String(pending), icon: Clock },
    { label: "Kayıtlı Müşteri", value: String(customers), icon: Users },
    { label: "Toplam Ürün", value: String(products), icon: Package },
  ];

  return (
    <AdminPage title="Genel Bakış" description="Mağazanızın son 30 günlük özeti">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map(({ label, value, icon: Icon }) => (
          <AdminCard key={label} className="p-5">
            <span className="grid size-10 place-items-center rounded-full bg-secondary text-primary"><Icon className="size-5" /></span>
            <p className="mt-4 text-sm text-muted-foreground">{label}</p>
            <p className="font-display text-2xl font-semibold">{value}</p>
          </AdminCard>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <AdminCard className="p-6">
          <h2 className="text-xl font-semibold">Son 14 Günün Satışları</h2>
          <div className="mt-6 flex h-52 items-end gap-1.5 sm:gap-2">
            {days.map((d) => (
              <div key={d.key} className="group flex h-full flex-1 flex-col items-center justify-end gap-2" title={`${d.label}: ${formatPrice(d.total)}`}>
                <span className="hidden text-[10px] text-muted-foreground group-hover:block">{formatPrice(d.total)}</span>
                <span className="w-full rounded-t-lg bg-primary/80 transition group-hover:bg-primary" style={{ height: `${Math.max((d.total / maxDay) * 100, d.total > 0 ? 4 : 1)}%` }} />
                <span className="text-[10px] text-muted-foreground">{d.label}</span>
              </div>
            ))}
          </div>
        </AdminCard>

        <AdminCard className="p-6">
          <h2 className="flex items-center gap-2 text-xl font-semibold"><AlertTriangle className="size-5 text-gold" /> Stoğu Azalan Ürünler</h2>
          {lowStock.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Stoğu azalan ürün bulunmuyor.</p>
          ) : (
            <ul className="mt-4 divide-y divide-border text-sm">
              {lowStock.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5">
                  <span className="min-w-0 truncate">{p.name} <span className="text-muted-foreground">({p.code})</span></span>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-semibold ${p.stock === 0 ? "bg-destructive/10 text-destructive" : "bg-secondary text-secondary-foreground"}`}>{p.stock === 0 ? "Tükendi" : `${p.stock} adet`}</span>
                </li>
              ))}
            </ul>
          )}
        </AdminCard>
      </div>

      <AdminCard className="mt-6 p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Son Siparişler</h2>
          <Link to="/admin/siparisler" className="text-sm font-medium text-primary hover:underline">Tümünü Gör</Link>
        </div>
        {recent.length === 0 ? (
          <p className="mt-4 text-sm text-muted-foreground">Henüz sipariş alınmadı.</p>
        ) : (
          <ul className="mt-4 divide-y divide-border text-sm">
            {recent.map((o) => (
              <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                <span className="font-medium">{o.order_number}</span>
                <span className="min-w-0 flex-1 truncate text-muted-foreground">{o.recipient_name} · {formatDate(o.created_at)}</span>
                <OrderStatusBadge status={o.status} />
                <span className="font-semibold">{formatPrice(o.total)}</span>
              </li>
            ))}
          </ul>
        )}
      </AdminCard>
    </AdminPage>
  );
}
