import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Eye } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { AdminCard, AdminPage, AdminState } from "@/components/admin/admin-ui";
import { TotalsList } from "@/components/shop/order-summary";
import { supabase } from "@/integrations/supabase/client";
import { formatDate, formatDateTime, formatPrice, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS, type OrderStatus } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin/siparisler")({
  component: AdminOrders,
});

const STATUSES = Object.keys(ORDER_STATUS_LABELS) as OrderStatus[];
const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"] as const;

function AdminOrders() {
  const queryClient = useQueryClient();
  const [filter, setFilter] = useState<OrderStatus | "all">("all");
  const [openId, setOpenId] = useState<string | null>(null);

  const query = useQuery({
    queryKey: ["admin", "orders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*, order_items(*)").order("created_at", { ascending: false }).limit(500);
      if (error) throw error;
      return data;
    },
  });

  const update = useMutation({
    mutationFn: async ({ id, patch }: { id: string; patch: { status?: OrderStatus; payment_status?: string } }) => {
      const { error } = await supabase.from("orders").update(patch).eq("id", id);
      if (error) throw error;
    },
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin"] });
      toast.success("Sipariş güncellendi");
    },
    onError: () => toast.error("Sipariş güncellenemedi. Lütfen tekrar deneyin."),
  });

  const list = (query.data ?? []).filter((o) => filter === "all" || o.status === filter);
  const detail = query.data?.find((o) => o.id === openId) ?? null;

  return (
    <AdminPage
      title="Siparişler"
      description="Siparişleri görüntüleyin, teslimat ve ödeme durumlarını güncelleyin"
      action={
        <Select value={filter} onValueChange={(v) => setFilter(v as OrderStatus | "all")}>
          <SelectTrigger className="h-10 w-52 rounded-full bg-card" aria-label="Duruma göre filtrele"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tüm Siparişler</SelectItem>
            {STATUSES.map((s) => <SelectItem key={s} value={s}>{ORDER_STATUS_LABELS[s]}</SelectItem>)}
          </SelectContent>
        </Select>
      }
    >
      <AdminCard className="overflow-x-auto">
        <AdminState loading={query.isPending} error={query.isError} onRetry={() => void query.refetch()} />
        {query.data && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Sipariş</TableHead>
                <TableHead>Alıcı</TableHead>
                <TableHead>Teslimat</TableHead>
                <TableHead>Tutar</TableHead>
                <TableHead>Ödeme</TableHead>
                <TableHead>Sipariş Durumu</TableHead>
                <TableHead className="text-right">Detay</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {list.length === 0 && <TableRow><TableCell colSpan={7} className="py-10 text-center text-muted-foreground">Bu görünümde sipariş bulunmuyor.</TableCell></TableRow>}
              {list.map((o) => (
                <TableRow key={o.id}>
                  <TableCell className="whitespace-nowrap"><span className="block font-medium">{o.order_number}</span><span className="text-xs text-muted-foreground">{formatDateTime(o.created_at)}</span></TableCell>
                  <TableCell><span className="block min-w-36">{o.recipient_name}</span><span className="text-xs text-muted-foreground">{o.recipient_phone}</span></TableCell>
                  <TableCell className="whitespace-nowrap"><span className="block">{o.delivery_date ? formatDate(o.delivery_date) : "—"}</span><span className="text-xs text-muted-foreground">{o.district} / {o.city}</span></TableCell>
                  <TableCell className="whitespace-nowrap font-medium">{formatPrice(o.total)}</TableCell>
                  <TableCell>
                    <span className="mb-1 block text-xs text-muted-foreground">{PAYMENT_METHOD_LABELS[o.payment_method] ?? o.payment_method}</span>
                    <Select value={o.payment_status} onValueChange={(v) => update.mutate({ id: o.id, patch: { payment_status: v } })}>
                      <SelectTrigger className="h-8 w-44 text-xs" aria-label="Ödeme durumu"><SelectValue /></SelectTrigger>
                      <SelectContent>{PAYMENT_STATUSES.map((s) => <SelectItem key={s} value={s}>{PAYMENT_STATUS_LABELS[s]}</SelectItem>)}</SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell>
                    <Select value={o.status} onValueChange={(v) => update.mutate({ id: o.id, patch: { status: v as OrderStatus } })}>
                      <SelectTrigger className="h-8 w-40 text-xs" aria-label="Sipariş durumu"><SelectValue /></SelectTrigger>
                      <SelectContent>{STATUSES.map((s) => <SelectItem key={s} value={s}>{ORDER_STATUS_LABELS[s]}</SelectItem>)}</SelectContent>
                    </Select>
                  </TableCell>
                  <TableCell className="text-right"><Button size="icon" variant="ghost" aria-label="Sipariş detayını aç" onClick={() => setOpenId(o.id)}><Eye /></Button></TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </AdminCard>

      <Dialog open={detail !== null} onOpenChange={(o) => !o && setOpenId(null)}>
        <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-2xl">
          {detail && (
            <>
              <DialogHeader><DialogTitle className="font-display text-2xl">Sipariş {detail.order_number}</DialogTitle></DialogHeader>
              <div className="grid gap-5 text-sm sm:grid-cols-2">
                <div>
                  <h3 className="mb-1 font-sans text-sm font-semibold">Teslimat Bilgileri</h3>
                  <p>{detail.recipient_name} · {detail.recipient_phone}</p>
                  <p className="text-muted-foreground">{detail.address_line}</p>
                  <p className="text-muted-foreground">{detail.district} / {detail.city}</p>
                  <p className="mt-1">Teslimat tarihi: {detail.delivery_date ? formatDate(detail.delivery_date) : "Belirtilmedi"}</p>
                </div>
                <div>
                  <h3 className="mb-1 font-sans text-sm font-semibold">Müşteri</h3>
                  <p>{detail.customer_email || "E-posta yok"}</p>
                  <p className="text-muted-foreground">Sipariş tarihi: {formatDateTime(detail.created_at)}</p>
                  <h3 className="mb-1 mt-3 font-sans text-sm font-semibold">Hediye Notu</h3>
                  <p className="whitespace-pre-line text-muted-foreground">{detail.gift_note || "Not eklenmedi."}</p>
                </div>
              </div>
              <ul className="divide-y divide-border rounded-2xl border border-border text-sm">
                {detail.order_items.map((item) => (
                  <li key={item.id} className="flex items-center gap-3 p-3">
                    <span className="size-12 shrink-0 overflow-hidden rounded-xl bg-cream">{item.product_image && <img src={item.product_image} alt="" className="size-full object-cover" />}</span>
                    <span className="min-w-0 flex-1"><span className="block font-medium">{item.product_name}</span><span className="text-xs text-muted-foreground">{item.product_code} · {item.quantity} adet × {formatPrice(item.unit_price)}</span></span>
                    <span className="font-medium">{formatPrice(item.line_total)}</span>
                  </li>
                ))}
              </ul>
              <TotalsList totals={{ subtotal: detail.subtotal, discount: detail.discount_amount, shipping: detail.shipping_fee, total: detail.total }} couponCode={detail.coupon_code} />
            </>
          )}
        </DialogContent>
      </Dialog>
    </AdminPage>
  );
}
