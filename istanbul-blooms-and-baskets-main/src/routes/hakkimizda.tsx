import { createFileRoute, Link } from "@tanstack/react-router";
import { Heart, Leaf, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/shop/product-card";
import { brandName, useCatalog } from "@/lib/catalog";

const deliveryAsset = { url: "/images/Bordo%20Kurdeleli%20Romantik%20Hediye%20Kutusu.png" };

export const Route = createFileRoute("/hakkimizda")({
  head: () => ({
    meta: [
      { title: "Hakkımızda | Taze Meyve, Çikolata ve Çiçek Hediyeleri" },
      { name: "description", content: "Taze meyveleri, kaliteli çikolatayı ve mevsim çiçeklerini özenle bir araya getiren hediye atölyemizi yakından tanıyın." },
      { property: "og:title", content: "Hakkımızda | Taze Meyve, Çikolata ve Çiçek Hediyeleri" },
      { property: "og:description", content: "Her siparişi teslimat günü taze olarak hazırlayan hediye atölyemizin hikâyesi." },
    ],
  }),
  component: AboutPage,
});

const VALUES = [
  { icon: Leaf, title: "Tazelik", text: "Meyvelerimizi günlük olarak seçiyor, her siparişi teslimat günü hazırlıyoruz." },
  { icon: Sparkles, title: "Özen", text: "Sunumdan paketlemeye kadar her ayrıntıyı ustalıkla ve titizlikle tamamlıyoruz." },
  { icon: Heart, title: "Mutluluk", text: "Amacımız yalnızca hediye ulaştırmak değil; o anı unutulmaz kılmak." },
];

function AboutPage() {
  const { settings } = useCatalog();
  return (
    <>
      <PageHeader title="Hakkımızda" />
      <div className="container-shop py-12">
        <div className="grid items-center gap-10 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl font-semibold sm:text-4xl">{brandName(settings)}: lezzetli sürprizlerin adresi</h2>
            <div className="mt-5 space-y-4 text-lg leading-relaxed text-muted-foreground">
              <p>Sevdiklerinize “iyi ki varsın” demenin en tatlı yolunu sunmak için yola çıktık. Mevsimin en taze meyvelerini, kaliteli çikolatayı ve özenle seçilmiş çiçekleri bir araya getirerek göze ve damağa hitap eden hediyeler hazırlıyoruz.</p>
              <p>Her ürün, siparişiniz üzerine hijyenik koşullarda hazırlanır. Doğum günlerinden yıldönümlerine, geçmiş olsun dileklerinden yeni başlangıçlara kadar her özel güne uygun bir seçeneğimiz var.</p>
            </div>
            <Button asChild size="lg" className="mt-7">
              <Link to="/urunler">Ürünlerimizi İnceleyin</Link>
            </Button>
          </div>
          <img src={deliveryAsset.url} alt="Özenle paketlenmiş hediye kutusu ve meyve sepeti" loading="lazy" width={1792} height={1008} className="aspect-[4/3] w-full rounded-[2rem] object-cover shadow-soft" />
        </div>
        <div className="mt-16 grid gap-5 md:grid-cols-3">
          {VALUES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-3xl bg-cream p-7">
              <span className="grid size-12 place-items-center rounded-full bg-background text-primary shadow-soft">
                <Icon className="size-5" />
              </span>
              <h3 className="mt-5 text-2xl font-semibold">{title}</h3>
              <p className="mt-2 text-muted-foreground">{text}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
