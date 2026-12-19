import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { TotalsList } from "@/components/shop/order-summary";
import { OrderTimeline } from "@/components/shop/order-status";
import { PageHeader } from "@/components/shop/product-card";
import { supabase } from "@/integrations/supabase/client";
import { useCatalog } from "@/lib/catalog";
import { formatDate, formatDateTime, formatPrice, PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/siparis/$id")({
  head: () => ({
    meta: [
      { title: "Sipariş Detayı" },
      { name: "description", content: "Siparişinizin içeriğini, teslimat bilgilerini ve güncel durumunu görüntüleyin." },
      { property: "og:title", content: "Sipariş Detayı" },
      { property: "og:description", content: "Siparişinizin içeriğini ve güncel durumunu görüntüleyin." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: OrderPage,
});

function OrderPage() {
  const { id } = Route.useParams();
  const { settings } = useCatalog();
  const query = useQuery({
    queryKey: ["orders", "detail", id],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*, order_items(*)").eq("id", id).maybeSingle();
      if (error) throw error;
      return data;
    },
  });

  if (query.isPending) {
    return <div className="container-shop space-y-4 py-12"><Skeleton className="h-12 w-72 rounded-full" /><Skeleton className="h-64 rounded-3xl" /></div>;
  }
  if (query.isError || !query.data) {
    return (
      <div className="container-shop py-24 text-center">
        <h1 className="text-4xl font-semibold">Sipariş bulunamadı</h1>
        <p className="mt-3 text-muted-foreground">Bu sipariş size ait olmayabilir ya da bağlantı hatalı olabilir.</p>
        <Button asChild className="mt-6"><Link to="/hesabim">Hesabıma Dön</Link></Button>
      </div>
    );
  }
  const order = query.data;
  const awaitingTransfer = order.payment_method === "bank_transfer" && order.payment_status === "pending" && order.status !== "cancelled";

  return (
    <>
      <PageHeader title={`Sipariş ${order.order_number}`} crumb="Sipariş Detayı" description={`${formatDateTime(order.created_at)} tarihinde oluşturuldu`} />
      <div className="container-shop grid gap-8 py-10 lg:grid-cols-[1fr_24rem]">
        <div className="space-y-6">
          <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-soft">
            <h2 className="mb-6 text-2xl font-semibold">Sipariş Durumu</h2>
            <OrderTimeline status={order.status} />
          </section>

          {awaitingTransfer && (
            <section className="rounded-3xl bg-accent p-6 text-accent-foreground">
              <h2 className="text-2xl font-semibold">Havale / EFT Bilgileri</h2>
              {settings.bank_iban ? (
                <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-[10rem_1fr]">
                  <dt className="text-accent-foreground/70">Banka</dt><dd className="font-medium">{settings.bank_name}</dd>
                  <dt className="text-accent-foreground/70">Hesap Sahibi</dt><dd className="font-medium">{settings.bank_account_holder}</dd>
                  <dt className="text-accent-foreground/70">IBAN</dt><dd className="font-medium break-all">{settings.bank_iban}</dd>
                  <dt className="text-accent-foreground/70">Tutar</dt><dd className="font-medium">{formatPrice(order.total)}</dd>
                  <dt className="text-accent-foreground/70">Açıklama</dt><dd className="font-medium">{order.order_number}</dd>
                </dl>
              ) : (
                <p className="mt-3 text-sm">Banka hesap bilgilerimiz en kısa sürede tarafınıza iletilecektir. Ödemenizi yaparken açıklama bölümüne sipariş numaranızı ({order.order_number}) yazmayı unutmayın.</p>
              )}
            </section>
          )}

          <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-soft">
            <h2 className="mb-5 text-2xl font-semibold">Ürünler</h2>
            <ul className="divide-y divide-border">
              {order.order_items.map((item) => (
                <li key={item.id} className="flex items-center gap-4 py-3">
                  <span className="size-16 shrink-0 overflow-hidden rounded-xl bg-cream">
                    {item.product_image && <img src={item.product_image} alt="" width={80} height={80} className="size-full object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium">{item.product_name}</span>
                    <span className="text-sm text-muted-foreground">{item.quantity} adet × {formatPrice(item.unit_price)}</span>
                  </span>
                  <span className="font-medium">{formatPrice(item.line_total)}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="grid gap-6 rounded-3xl border border-border/70 bg-card p-6 shadow-soft sm:grid-cols-2">
            <div>
              <h2 className="mb-3 text-xl font-semibold">Teslimat Bilgileri</h2>
              <p className="text-sm">{order.recipient_name} · {order.recipient_phone}</p>
              <p className="text-sm text-muted-foreground">{order.address_line}</p>
              <p className="text-sm text-muted-foreground">{order.district} / {order.city}</p>
              <p className="mt-2 text-sm">Teslimat tarihi: <strong>{order.delivery_date ? formatDate(order.delivery_date) : "Belirtilmedi"}</strong></p>
            </div>
            <div>
              <h2 className="mb-3 text-xl font-semibold">Hediye Notu</h2>
              <p className="whitespace-pre-line text-sm text-muted-foreground">{order.gift_note || "Hediye notu eklenmedi."}</p>
            </div>
          </section>
        </div>

        <aside className="h-fit space-y-5 rounded-3xl border border-border/70 bg-card p-6 shadow-soft">
          <h2 className="text-2xl font-semibold">Ödeme Özeti</h2>
          <TotalsList totals={{ subtotal: order.subtotal, discount: order.discount_amount, shipping: order.shipping_fee, total: order.total }} couponCode={order.coupon_code} />
          <dl className="space-y-2 border-t border-border pt-4 text-sm">
            <div className="flex justify-between"><dt className="text-muted-foreground">Ödeme Yöntemi</dt><dd className="font-medium">{PAYMENT_METHOD_LABELS[order.payment_method] ?? order.payment_method}</dd></div>
            <div className="flex justify-between"><dt className="text-muted-foreground">Ödeme Durumu</dt><dd className="font-medium">{PAYMENT_STATUS_LABELS[order.payment_status] ?? order.payment_status}</dd></div>
          </dl>
          <Button asChild variant="soft" className="w-full"><Link to="/hesabim">Tüm Siparişlerim</Link></Button>
        </aside>
      </div>
    </>
  );
}
