import { useState, type FormEvent } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { PackageSearch } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PageHeader } from "@/components/shop/product-card";
import { OrderTimeline } from "@/components/shop/order-status";
import { supabase } from "@/integrations/supabase/client";
import { formatDate, formatPrice, PAYMENT_STATUS_LABELS, type OrderStatus } from "@/lib/format";

export const Route = createFileRoute("/siparis-takibi")({
  head: () => ({
    meta: [
      { title: "Sipariş Takibi" },
      { name: "description", content: "Sipariş numaranız ve alıcı telefon numarası ile siparişinizin güncel durumunu öğrenin." },
      { property: "og:title", content: "Sipariş Takibi" },
      { property: "og:description", content: "Siparişinizin hazırlık ve teslimat durumunu anında sorgulayın." },
    ],
  }),
  component: TrackingPage,
});

interface TrackResult {
  order_number: string;
  status: OrderStatus;
  payment_status: string;
  created_at: string;
  delivery_date: string | null;
  total: number;
  city: string;
  district: string;
}

function TrackingPage() {
  const [orderNumber, setOrderNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<TrackResult | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setResult(null);
    if (orderNumber.trim().length < 3 || phone.replace(/\D/g, "").length < 10) {
      setError("Lütfen sipariş numaranızı ve alıcı telefon numarasını eksiksiz girin.");
      return;
    }
    setBusy(true);
    const { data, error: rpcError } = await supabase.rpc("track_order", { _order_number: orderNumber, _phone: phone });
    setBusy(false);
    if (rpcError) {
      setError("Sorgulama sırasında bir sorun oluştu. Lütfen tekrar deneyin.");
      return;
    }
    const row = data?.[0];
    if (!row) {
      setError("Bu bilgilerle eşleşen bir sipariş bulunamadı. Lütfen bilgileri kontrol edin.");
      return;
    }
    setResult(row as TrackResult);
  };

  return (
    <>
      <PageHeader title="Sipariş Takibi" description="Sipariş numaranız ve alıcı telefon numarası ile siparişinizin durumunu öğrenin." />
      <div className="container-shop max-w-3xl py-12">
        <form onSubmit={submit} className="grid gap-4 rounded-3xl border border-border/70 bg-card p-6 shadow-soft sm:grid-cols-[1fr_1fr_auto] sm:items-end" noValidate>
          <div className="space-y-1.5">
            <Label htmlFor="takip-no">Sipariş Numarası</Label>
            <Input id="takip-no" value={orderNumber} onChange={(e) => setOrderNumber(e.target.value)} placeholder="SP10001" maxLength={20} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="takip-tel">Alıcı Telefonu</Label>
            <Input id="takip-tel" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="05xx xxx xx xx" maxLength={20} />
          </div>
          <Button type="submit" disabled={busy}>
            <PackageSearch /> {busy ? "Sorgulanıyor…" : "Sorgula"}
          </Button>
        </form>

        {error && <p role="alert" className="mt-5 rounded-2xl bg-destructive/10 px-5 py-4 text-sm text-destructive">{error}</p>}

        {result && (
          <div className="mt-6 rounded-3xl border border-border/70 bg-card p-6 shadow-soft">
            <div className="mb-6 flex flex-wrap items-baseline justify-between gap-2">
              <h2 className="text-2xl font-semibold">Sipariş {result.order_number}</h2>
              <p className="text-sm text-muted-foreground">Sipariş tarihi: {formatDate(result.created_at)}</p>
            </div>
            <OrderTimeline status={result.status} />
            <dl className="mt-8 grid gap-4 text-sm sm:grid-cols-4">
              <div><dt className="text-muted-foreground">Teslimat Tarihi</dt><dd className="font-medium">{result.delivery_date ? formatDate(result.delivery_date) : "Belirtilmedi"}</dd></div>
              <div><dt className="text-muted-foreground">Teslimat Bölgesi</dt><dd className="font-medium">{result.district} / {result.city}</dd></div>
              <div><dt className="text-muted-foreground">Ödeme Durumu</dt><dd className="font-medium">{PAYMENT_STATUS_LABELS[result.payment_status] ?? result.payment_status}</dd></div>
              <div><dt className="text-muted-foreground">Toplam</dt><dd className="font-medium">{formatPrice(Number(result.total))}</dd></div>
            </dl>
          </div>
        )}
      </div>
    </>
  );
}
