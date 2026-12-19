import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, Clock, Gift, Leaf, MessageSquareHeart, ShieldCheck, Truck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import heroAsset from "@/assets/hero.jpg.asset.json";
import { ProductGrid, SectionHeading } from "@/components/shop/product-card";
import { Newsletter } from "@/components/shop/site-footer";
import { brandName, useCatalog } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { discountPercent } from "@/lib/pricing";
import { categoryFallbackImage } from "@/lib/image-fallbacks";
import { supabase } from "@/integrations/supabase/client";

const customHeroImage ="public/images/banner-delivery.jpg";
const couponImage = "/images/Zarif%20K%C4%B1rm%C4%B1z%C4%B1%20Kurdeleli%20Hediye%20Kuponu.png";
const deliveryImage = "/images/Kap%C4%B1da%20Sevgiyle%20Haz%C4%B1rlanm%C4%B1%C5%9F%20Hediye%20Sepeti.png";

const TITLE = "Meyve Sepetleri, Çikolatalı Çilekler ve Çiçek Hediyeleri | Online Hediye Siparişi";
const DESCRIPTION =
  "Taze meyve sepetleri, çikolatalı çilekler, meyve buketleri ve çiçek aranjmanları. Aynı gün teslimat seçeneğiyle sevdiklerinizi mutlu edin.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      ...(customHeroImage.startsWith("https://")
        ? [
            { property: "og:image", content: customHeroImage },
            { name: "twitter:image", content: customHeroImage },
          ]
        : []),
    ],
  }),
  component: Index,
});

const PERKS = [
  { icon: Truck, title: "Aynı Gün Teslimat", text: "Gün içinde verilen siparişler aynı gün yola çıkar." },
  { icon: Leaf, title: "Günlük Taze Hazırlık", text: "Her sipariş, teslimat günü özenle hazırlanır." },
  { icon: MessageSquareHeart, title: "Ücretsiz Hediye Notu", text: "Duygularınızı kendi cümlelerinizle iletin." },
  { icon: ShieldCheck, title: "Güvenli Alışveriş", text: "Bilgileriniz güvenle korunur." },
];

function Index() {
  const { categories, products, settings } = useCatalog();
  const { data: activeCoupon } = useQuery({
    queryKey: ["storefront", "active-coupon"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("coupons")
        .select("code, discount_type, value, min_order_amount, expires_at")
        .eq("is_active", true)
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;
      return data;
    },
    staleTime: 60_000,
  });
  const bestsellers = products.filter((p) => p.is_bestseller).slice(0, 8);
  const newArrivals = products.filter((p) => p.is_new).slice(0, 4);
  const offers = products.filter((p) => discountPercent(p) > 0).slice(0, 4);

  const copyCoupon = async () => {
    if (!activeCoupon) return;
    try {
      await navigator.clipboard.writeText(activeCoupon.code);
      toast.success("Kupon kodu kopyalandı", { description: "Sepetinizde kullanabilirsiniz." });
    } catch {
      toast.info(`Kupon kodunuz: ${activeCoupon.code}`);
    }
  };

  const couponDiscount = activeCoupon
    ? activeCoupon.discount_type === "percent"
      ? `%${activeCoupon.value} indirim`
      : `${formatPrice(activeCoupon.value)} indirim`
    : "";

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-cream">
        <img src={customHeroImage} alt="Meyve sepeti, çikolatalı çilekler ve çiçeklerden oluşan hediye sofrası" width={1792} height={1008} fetchPriority="high" className="absolute inset-0 -z-10 size-full object-cover object-right" />
        <div className="absolute inset-0 -z-10 bg-hero-fade" />
        <div className="container-shop flex min-h-[30rem] items-center py-16 sm:min-h-[36rem] lg:min-h-[40rem]">
          <div className="max-w-xl animate-fade-up">
            <p className="mb-5 inline-flex items-center gap-2 rounded-full bg-background/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary backdrop-blur">
              <Clock className="size-4" /> Aynı gün teslimat
            </p>
            <h1 className="text-5xl font-semibold leading-[1.05] text-foreground sm:text-6xl lg:text-7xl">
              Mutluluğu <em className="text-primary">taptaze</em> gönderin
            </h1>
            <p className="mt-6 max-w-md text-lg text-foreground/75">
              El emeği meyve sepetleri, çikolatalı çilekler ve mevsim çiçekleriyle sevdiklerinize unutulmaz bir sürpriz hazırlayın.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="xl">
                <Link to="/urunler">
                  Hediyeleri Keşfet <ArrowRight />
                </Link>
              </Button>
              <Button asChild size="xl" variant="cream">
                <Link to="/urunler" search={{ filtre: "cok-satanlar" }}>
                  Çok Satanlar
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Perks */}
      <section className="border-b border-border/70 bg-background">
        <div className="container-shop grid grid-cols-2 gap-6 py-8 lg:grid-cols-4">
          {PERKS.map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-accent text-accent-foreground">
                <Icon className="size-5" />
              </span>
              <div>
                <p className="font-semibold">{title}</p>
                <p className="text-sm text-muted-foreground">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categories */}
      <section className="container-shop py-16">
        <SectionHeading eyebrow="Kategoriler" title="Her anı özel kılan seçkiler" />
        <div className="grid grid-cols-3 gap-x-4 gap-y-8 lg:grid-cols-9">
          {categories.map((c) => (
            <Link key={c.id} to="/kategori/$slug" params={{ slug: c.slug }} className="group flex flex-col items-center gap-3 text-center">
              <span className="block aspect-square w-full overflow-hidden rounded-full border-4 border-background bg-cream shadow-soft ring-1 ring-border transition duration-300 group-hover:ring-2 group-hover:ring-primary">
                <img src={c.image_url || categoryFallbackImage(c.slug)} alt={c.name} loading="lazy" width={300} height={300} onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = categoryFallbackImage(c.slug); }} className="size-full object-cover transition duration-700 group-hover:scale-110" />
              </span>
              <span className="text-sm font-medium leading-tight transition-colors group-hover:text-primary">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Best sellers */}
      <section className="bg-cream py-16">
        <div className="container-shop">
          <SectionHeading
            eyebrow="En sevilenler"
            title="Çok Satanlar"
            action={
              <Button asChild variant="link" className="px-0">
                <Link to="/urunler" search={{ filtre: "cok-satanlar" }}>
                  Tümünü Gör <ArrowRight />
                </Link>
              </Button>
            }
          />
          <ProductGrid products={bestsellers} />
        </div>
      </section>

      {/* Discount banner */}
      {activeCoupon && <section className="container-shop py-16">
        <div className="relative isolate overflow-hidden rounded-[2rem] bg-cocoa">
          <img src={couponImage} alt="Kırmızı kurdeleli hediye kuponu ve hediye kutusu" loading="lazy" width={1792} height={1008} className="absolute inset-0 -z-10 size-full object-cover" />
          <div className="absolute inset-0 -z-10 bg-cocoa-fade" />
          <div className="max-w-xl px-6 py-14 text-cocoa-foreground sm:px-12 sm:py-20">
            <div className="hidden">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold">Kupon fırsatı</p>
            <h2 className="text-4xl font-semibold sm:text-5xl">{activeCoupon.code} ile {couponDiscount}</h2>
            <p className="mt-4 text-cocoa-foreground/80">{formatPrice(activeCoupon.min_order_amount)} ve üzeri alışverişlerde sepetinizde aşağıdaki kodu kullanın.</p>
            <div className="hidden">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold">Hoş geldin fırsatı</p>
            <h2 className="text-4xl font-semibold sm:text-5xl">İlk siparişinize özel %10 indirim</h2>
            <p className="mt-4 text-cocoa-foreground/80">{formatPrice(500)} ve üzeri alışverişlerde sepetinizde aşağıdaki kodu kullanın.</p>
            </div>
            </div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-gold">Kupon fırsatı</p>
            <h2 className="text-4xl font-semibold sm:text-5xl">{activeCoupon.code} ile {couponDiscount}</h2>
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button type="button" onClick={copyCoupon} className="rounded-full border-2 border-dashed border-gold px-6 py-3 font-display text-xl font-semibold tracking-widest text-gold transition hover:bg-gold hover:text-cocoa" aria-label="Kupon kodunu kopyala">
                {activeCoupon.code}
              </button>
              <Button asChild size="lg" variant="cream">
                <Link to="/urunler">Alışverişe Başla</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>}

      {/* New arrivals */}
      <section className="container-shop pb-16">
        <SectionHeading
          eyebrow="Taze eklendi"
          title="Yeni Gelenler"
          action={
            <Button asChild variant="link" className="px-0">
              <Link to="/urunler" search={{ filtre: "yeni" }}>
                Tümünü Gör <ArrowRight />
              </Link>
            </Button>
          }
        />
        <ProductGrid products={newArrivals} />
      </section>

      {/* Special offers */}
      <section className="bg-secondary/60 py-16">
        <div className="container-shop">
          <SectionHeading
            eyebrow="Kaçırmayın"
            title="Özel Fırsatlar"
            action={
              <Button asChild variant="link" className="px-0">
                <Link to="/urunler" search={{ filtre: "indirim" }}>
                  Tüm İndirimler <ArrowRight />
                </Link>
              </Button>
            }
          />
          <ProductGrid products={offers} />
        </div>
      </section>

      {/* Same-day delivery */}
      <section className="container-shop py-16">
        <div className="grid overflow-hidden rounded-[2rem] bg-accent lg:grid-cols-2">
          <div className="flex flex-col justify-center px-6 py-12 sm:px-12">
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-leaf">Hızlı ve özenli</p>
            <h2 className="text-4xl font-semibold text-accent-foreground sm:text-5xl">Bugün sipariş verin, bugün teslim edelim</h2>
            <p className="mt-4 max-w-md text-accent-foreground/80">
              Siparişiniz teslimat günü taze olarak hazırlanır, soğuk zincir korunarak özenle paketlenir ve dilediğiniz adrese ulaştırılır.
            </p>
            <ul className="mt-6 space-y-2 text-sm text-accent-foreground">
              <li className="flex items-center gap-2"><Truck className="size-4 text-leaf" /> Dilediğiniz teslimat tarihini seçin</li>
              <li className="flex items-center gap-2"><Gift className="size-4 text-leaf" /> Ücretsiz hediye notu ve özel paketleme</li>
              <li className="flex items-center gap-2"><ShieldCheck className="size-4 text-leaf" /> {formatPrice(settings.free_shipping_threshold)} üzeri siparişlerde ücretsiz teslimat</li>
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="leaf">
                <Link to="/urunler">Hemen Sipariş Ver</Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link to="/siparis-takibi">Siparişimi Takip Et</Link>
              </Button>
            </div>
          </div>
          <div className="relative min-h-72 overflow-hidden bg-cocoa lg:min-h-full">
            <img src={deliveryImage} alt="Kapıda hazırlanmış meyve sepeti ve hediye kutusu" loading="lazy" width={1792} height={1008} className="absolute inset-0 size-full object-cover object-center transition duration-700 hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-cocoa/45 via-transparent to-background/10" />
            <span className="absolute bottom-5 left-5 rounded-full border border-background/40 bg-background/85 px-4 py-2 text-xs font-semibold text-foreground shadow-soft backdrop-blur-sm">Özenle hazırlanır, sevgiyle teslim edilir</span>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="container-shop py-16">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Hakkımızda</p>
          <h2 className="text-3xl font-semibold sm:text-4xl">{brandName(settings)} ile her kutlama daha lezzetli</h2>
          <p className="mt-5 text-lg leading-relaxed text-muted-foreground">
            Mevsimin en taze meyvelerini, kaliteli çikolatayı ve özenle seçilmiş çiçekleri bir araya getiriyoruz. Her ürünümüz, siparişiniz üzerine ustalarımızın elinden çıkar; hijyenik koşullarda hazırlanır ve aynı özenle teslim edilir.
          </p>
          <Button asChild variant="soft" size="lg" className="mt-7">
            <Link to="/hakkimizda">Hikâyemizi Okuyun</Link>
          </Button>
        </div>
      </section>

      <Newsletter />
    </>
  );
}

