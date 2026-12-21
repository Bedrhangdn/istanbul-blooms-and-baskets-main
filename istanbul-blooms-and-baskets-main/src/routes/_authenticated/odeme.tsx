import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Banknote, CreditCard, Landmark, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  AddressFields,
  EMPTY_ADDRESS,
  validateAddress,
  type AddressErrors,
  type AddressValues,
} from "@/components/shop/address-form";
import { TotalsList } from "@/components/shop/order-summary";
import { PageHeader } from "@/components/shop/product-card";
import { isPaymentMethodAvailable, type PaymentMethod } from "@/config/payment";
import { useCart } from "@/hooks/use-cart";
import { supabase } from "@/integrations/supabase/client";
import { productImage } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { shopActions } from "@/lib/shop-store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/_authenticated/odeme")({
  head: () => ({
    meta: [
      { title: "Siparişi Tamamla" },
      {
        name: "description",
        content: "Teslimat adresinizi ve ödeme yönteminizi seçerek siparişinizi tamamlayın.",
      },
      { property: "og:title", content: "Siparişi Tamamla" },
      {
        property: "og:description",
        content: "Teslimat ve ödeme bilgilerinizi girerek siparişinizi tamamlayın.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CheckoutPage,
});

const PAYMENT_OPTIONS: { id: PaymentMethod; label: string; text: string; icon: typeof Landmark }[] =
  [
    {
      id: "bank_transfer",
      label: "Havale / EFT",
      text: "Siparişiniz, ödemeniz hesabımıza ulaştığında onaylanır.",
      icon: Landmark,
    },
    {
      id: "cash_on_delivery",
      label: "Kapıda Ödeme",
      text: "Ödemenizi teslimat sırasında yaparsınız.",
      icon: Banknote,
    },
    {
      id: "card",
      label: "Kredi / Banka Kartı",
      text: "Kartla ödeme, ödeme altyapısı bağlandığında kullanıma açılacaktır.",
      icon: CreditCard,
    },
  ];

function todayInIstanbul(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
}

function CheckoutPage() {
  const { user } = Route.useRouteContext();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { lines, totals, coupon, couponValid, hasStockIssue } = useCart();

  const addresses = useQuery({
    queryKey: ["addresses", user.id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("addresses")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  const [addressId, setAddressId] = useState<string>("new");
  const [values, setValues] = useState<AddressValues>(EMPTY_ADDRESS);
  const [errors, setErrors] = useState<AddressErrors>({});
  const [saveAddress, setSaveAddress] = useState(true);
  const [deliveryDate, setDeliveryDate] = useState(todayInIstanbul());
  const [giftNote, setGiftNote] = useState("");
  const [payment, setPayment] = useState<PaymentMethod>("bank_transfer");
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [legalAccepted, setLegalAccepted] = useState(false);

  useEffect(() => {
    const first = addresses.data?.[0];
    if (first) setAddressId((current) => (current === "new" ? first.id : current));
  }, [addresses.data]);

  if (lines.length === 0 && !busy) {
    return (
      <>
        <PageHeader title="Siparişi Tamamla" />
        <div className="container-shop py-20 text-center">
          <h2 className="text-3xl font-semibold">Sepetinizde ürün bulunmuyor</h2>
          <p className="mt-2 text-muted-foreground">
            Sipariş verebilmek için önce sepetinize ürün ekleyin.
          </p>
          <Button asChild size="lg" className="mt-6">
            <Link to="/urunler">Ürünlere Git</Link>
          </Button>
        </div>
      </>
    );
  }

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!legalAccepted)
      return setFormError(
        "Siparişi tamamlamak için Mesafeli Satış Sözleşmesi ve Ön Bilgilendirme Formu'nu kabul etmelisiniz.",
      );
    if (!isPaymentMethodAvailable(payment))
      return setFormError("Seçtiğiniz ödeme yöntemi şu anda kullanılamıyor.");
    if (deliveryDate && deliveryDate < todayInIstanbul())
      return setFormError("Teslimat tarihi geçmiş bir gün olamaz.");

    let address: AddressValues | null = null;
    if (addressId === "new") {
      const result = validateAddress(values);
      setErrors(result.errors);
      if (!result.data) return setFormError("Lütfen teslimat adresi bilgilerini kontrol edin.");
      address = result.data;
    } else {
      const saved = addresses.data?.find((a) => a.id === addressId);
      if (!saved) return setFormError("Lütfen bir teslimat adresi seçin.");
      address = {
        title: saved.title,
        full_name: saved.full_name,
        phone: saved.phone,
        city: saved.city,
        district: saved.district,
        address_line: saved.address_line,
      };
      const result = validateAddress(address);
      setErrors(result.errors);
      if (!result.data)
        return setFormError(
          "Seçtiğiniz kayıtlı adres İstanbul'da geçerli bir teslimat adresi değil. Lütfen adresinizi güncelleyin.",
        );
      address = result.data;
    }

    setBusy(true);
    if (addressId === "new" && saveAddress) {
      await supabase.from("addresses").insert({ ...address, user_id: user.id });
    }
    const { data: orderId, error } = await supabase.rpc("place_order", {
      _items: lines.map((l) => ({ product_id: l.product.id, quantity: l.quantity })),
      _recipient_name: address.full_name,
      _recipient_phone: address.phone,
      _city: address.city,
      _district: address.district,
      _address_line: address.address_line,
      _payment_method: payment,
      ...(couponValid ? { _coupon_code: coupon } : {}),
      ...(deliveryDate ? { _delivery_date: deliveryDate } : {}),
      ...(giftNote.trim() ? { _gift_note: giftNote.trim() } : {}),
    });
    if (error || !orderId) {
      setBusy(false);
      // Database messages are written in Turkish for the customer
      setFormError(
        error && /[ığüşöçİ]/.test(error.message)
          ? error.message
          : "Siparişiniz oluşturulamadı. Lütfen tekrar deneyin.",
      );
      void queryClient.invalidateQueries({ queryKey: ["catalog"] });
      return;
    }
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["catalog"] }),
      queryClient.invalidateQueries({ queryKey: ["orders"] }),
      queryClient.invalidateQueries({ queryKey: ["addresses"] }),
    ]);
    toast.success("Siparişiniz alındı. Teşekkür ederiz!");
    await navigate({ to: "/siparis/$id", params: { id: orderId } });
    shopActions.clearCart();
  };

  return (
    <>
      <PageHeader title="Siparişi Tamamla" />
      <form
        onSubmit={submit}
        className="container-shop grid gap-8 py-10 lg:grid-cols-[1fr_24rem]"
        noValidate
      >
        <div className="space-y-6">
          <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-soft">
            <h2 className="mb-5 text-2xl font-semibold">1. Teslimat Adresi</h2>
            {addresses.data && addresses.data.length > 0 && (
              <div className="mb-5 grid gap-3 sm:grid-cols-2">
                {addresses.data.map((a) => (
                  <label
                    key={a.id}
                    className={cn(
                      "cursor-pointer rounded-2xl border-2 p-4 text-sm transition",
                      addressId === a.id
                        ? "border-primary bg-secondary/50"
                        : "border-border hover:border-primary/50",
                    )}
                  >
                    <input
                      type="radio"
                      name="adres"
                      className="sr-only"
                      checked={addressId === a.id}
                      onChange={() => setAddressId(a.id)}
                    />
                    <span className="font-semibold">{a.title}</span>
                    <span className="mt-1 block">
                      {a.full_name} · {a.phone}
                    </span>
                    <span className="block text-muted-foreground">
                      {a.address_line}, {a.district} / {a.city}
                    </span>
                  </label>
                ))}
                <label
                  className={cn(
                    "grid cursor-pointer place-items-center rounded-2xl border-2 border-dashed p-4 text-sm font-medium transition",
                    addressId === "new"
                      ? "border-primary bg-secondary/50 text-primary"
                      : "border-border hover:border-primary/50",
                  )}
                >
                  <input
                    type="radio"
                    name="adres"
                    className="sr-only"
                    checked={addressId === "new"}
                    onChange={() => setAddressId("new")}
                  />
                  + Farklı bir adrese gönder
                </label>
              </div>
            )}
            {addressId === "new" && (
              <>
                <AddressFields
                  values={values}
                  errors={errors}
                  onChange={setValues}
                  idPrefix="odeme-adres"
                />
                <label className="mt-4 flex items-center gap-2 text-sm">
                  <Checkbox
                    checked={saveAddress}
                    onCheckedChange={(v) => setSaveAddress(v === true)}
                  />{" "}
                  Bu adresi sonraki siparişlerim için kaydet
                </label>
              </>
            )}
          </section>

          <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-soft">
            <h2 className="mb-5 text-2xl font-semibold">2. Teslimat ve Hediye Notu</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label htmlFor="teslimat-tarihi">Teslimat Tarihi</Label>
                <Input
                  id="teslimat-tarihi"
                  type="date"
                  lang="tr"
                  min={todayInIstanbul()}
                  value={deliveryDate}
                  onChange={(e) => setDeliveryDate(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="hediye-notu">Hediye Notu (isteğe bağlı)</Label>
                <Textarea
                  id="hediye-notu"
                  rows={3}
                  maxLength={500}
                  value={giftNote}
                  onChange={(e) => setGiftNote(e.target.value)}
                  placeholder="Sevdiklerinize iletmek istediğiniz mesajı yazın"
                />
                <p className="text-right text-xs text-muted-foreground">{giftNote.length}/500</p>
              </div>
            </div>
          </section>

          <section className="rounded-3xl border border-border/70 bg-card p-6 shadow-soft">
            <h2 className="mb-5 text-2xl font-semibold">3. Ödeme Yöntemi</h2>
            <div className="grid gap-3">
              {PAYMENT_OPTIONS.filter(({ id }) => id !== "cash_on_delivery").map(
                ({ id, label, text, icon: Icon }) => {
                  const available = isPaymentMethodAvailable(id);
                  return (
                    <label
                      key={id}
                      className={cn(
                        "flex items-start gap-4 rounded-2xl border-2 p-4 transition",
                        !available && "cursor-not-allowed opacity-60",
                        available && "cursor-pointer",
                        payment === id ? "border-primary bg-secondary/50" : "border-border",
                        available && payment !== id && "hover:border-primary/50",
                      )}
                    >
                      <input
                        type="radio"
                        name="odeme"
                        className="sr-only"
                        disabled={!available}
                        checked={payment === id}
                        onChange={() => setPayment(id)}
                      />
                      <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
                        <Icon className="size-5" />
                      </span>
                      <span>
                        <span className="flex flex-wrap items-center gap-2 font-semibold">
                          {label}
                          {!available && (
                            <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-medium text-muted-foreground">
                              Yakında
                            </span>
                          )}
                        </span>
                        <span className="block text-sm text-muted-foreground">{text}</span>
                      </span>
                    </label>
                  );
                },
              )}
            </div>
          </section>
        </div>

        <aside className="h-fit space-y-5 rounded-3xl border border-border/70 bg-card p-6 shadow-soft lg:sticky lg:top-44">
          <h2 className="text-2xl font-semibold">Sipariş Özeti</h2>
          <ul className="space-y-3">
            {lines.map(({ product, quantity, lineTotal }) => (
              <li key={product.id} className="flex items-center gap-3 text-sm">
                <span className="size-14 shrink-0 overflow-hidden rounded-xl bg-cream">
                  {productImage(product) && (
                    <img
                      src={productImage(product)}
                      alt=""
                      width={80}
                      height={80}
                      className="size-full object-cover"
                    />
                  )}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 font-medium">{product.name}</span>
                  <span className="text-muted-foreground">{quantity} adet</span>
                </span>
                <span className="font-medium">{formatPrice(lineTotal)}</span>
              </li>
            ))}
          </ul>
          <TotalsList totals={totals} couponCode={couponValid ? coupon : null} />
          {hasStockIssue && (
            <p className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">
              Sepetinizdeki bazı ürünlerin stoğu yetersiz. Lütfen{" "}
              <Link to="/sepet" className="font-semibold underline">
                sepetinizi güncelleyin
              </Link>
              .
            </p>
          )}
          <label className="flex items-start gap-3 text-sm leading-6 text-muted-foreground">
            <Checkbox
              checked={legalAccepted}
              onCheckedChange={(value) => setLegalAccepted(value === true)}
              className="mt-1"
            />
            <span>
              <Link
                to="/mesafeli-satis-sozlesmesi"
                target="_blank"
                className="font-medium text-primary underline"
              >
                Mesafeli Satış Sözleşmesi
              </Link>{" "}
              ve{" "}
              <Link
                to="/on-bilgilendirme-formu"
                target="_blank"
                className="font-medium text-primary underline"
              >
                Ön Bilgilendirme Formu
              </Link>
              'nu okudum, onaylıyorum.
            </span>
          </label>
          {formError && (
            <p
              role="alert"
              className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive"
            >
              {formError}
            </p>
          )}
          <Button
            type="submit"
            size="lg"
            className="w-full"
            disabled={busy || hasStockIssue || !legalAccepted}
          >
            <Lock /> {busy ? "Siparişiniz oluşturuluyor…" : "Siparişi Onayla"}
          </Button>
          <p className="text-center text-xs text-muted-foreground">
            Tutarlar siparişiniz onaylanırken güncel fiyatlar üzerinden yeniden hesaplanır.
          </p>
        </aside>
      </form>
    </>
  );
}
