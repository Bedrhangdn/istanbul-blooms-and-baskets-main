import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { Facebook, Instagram, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { brandName, useCatalog } from "@/lib/catalog";
import { BrandMark } from "./site-header";

const emailSchema = z.string().trim().email().max(255);

export function Newsletter() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = emailSchema.safeParse(email);
    if (!parsed.success) {
      toast.error("Lütfen geçerli bir e-posta adresi girin");
      return;
    }
    setBusy(true);
    const { error } = await supabase.from("newsletter_subscribers").insert({ email: parsed.data.toLowerCase() });
    setBusy(false);
    if (error && error.code !== "23505") {
      toast.error("Kayıt sırasında bir sorun oluştu. Lütfen tekrar deneyin.");
      return;
    }
    setEmail("");
    toast.success(error ? "Bu e-posta adresi bültenimize zaten kayıtlı" : "Bültenimize kaydoldunuz. Teşekkür ederiz!");
  };
  return (
    <section className="container-shop py-16">
      <div className="relative overflow-hidden rounded-[2rem] bg-blush px-6 py-12 text-center sm:px-12 sm:py-16">
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-primary">Bülten</p>
        <h2 className="mx-auto max-w-2xl text-3xl font-semibold sm:text-4xl">Fırsatlardan ve yeni lezzetlerden ilk siz haberdar olun</h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">Kampanyalar, özel gün önerileri ve yeni ürünler e-posta kutunuza gelsin.</p>
        <form onSubmit={submit} className="mx-auto mt-8 flex max-w-lg flex-col gap-3 sm:flex-row" noValidate>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="E-posta adresiniz"
            aria-label="E-posta adresiniz"
            className="h-12 flex-1 rounded-full border border-input bg-card px-5 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/25"
          />
          <Button type="submit" size="lg" className="h-12" disabled={busy}>
            {busy ? "Kaydediliyor…" : "Abone Ol"}
          </Button>
        </form>
      </div>
    </section>
  );
}

export function SiteFooter() {
  const { categories, settings } = useCatalog();
  const socials = [
    { href: settings.instagram_url, label: "Instagram", icon: Instagram },
    { href: settings.facebook_url, label: "Facebook", icon: Facebook },
    { href: settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}` : "", label: "WhatsApp", icon: MessageCircle },
  ].filter((s) => s.href);

  return (
    <footer className="mt-auto bg-cocoa text-cocoa-foreground">
      <div className="container-shop grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <BrandMark settings={settings} inverted />
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-cocoa-foreground/75">
            Taze meyveler, el yapımı çikolatalar ve özenle hazırlanan çiçeklerle sevdiklerinize unutulmaz hediyeler ulaştırıyoruz.
          </p>
          <div className="mt-5 flex items-center gap-3">
            {socials.length > 0 ? (
              socials.map(({ href, label, icon: Icon }) => (
                <a key={label} href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className="grid size-10 place-items-center rounded-full bg-cocoa-foreground/10 transition hover:bg-primary">
                  <Icon className="size-[18px]" />
                </a>
              ))
            ) : (
              <span className="text-sm text-cocoa-foreground/55">Sosyal medya hesapları yakında eklenecek</span>
            )}
          </div>
        </div>

        <div>
          <h3 className="mb-4 font-display text-lg">Kategoriler</h3>
          <ul className="space-y-2.5 text-sm text-cocoa-foreground/75">
            {categories.map((c) => (
              <li key={c.id}>
                <Link to="/kategori/$slug" params={{ slug: c.slug }} className="transition-colors hover:text-gold">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-display text-lg">Kurumsal</h3>
          <ul className="space-y-2.5 text-sm text-cocoa-foreground/75">
            <li><Link to="/hakkimizda" className="transition-colors hover:text-gold">Hakkımızda</Link></li>
            <li><Link to="/iletisim" className="transition-colors hover:text-gold">İletişim</Link></li>
            <li><Link to="/siparis-takibi" className="transition-colors hover:text-gold">Sipariş Takibi</Link></li>
            <li><Link to="/urunler" className="transition-colors hover:text-gold">Tüm Ürünler</Link></li>
            <li><Link to="/hesabim" className="transition-colors hover:text-gold">Hesabım</Link></li>
            <li><Link to="/favoriler" className="transition-colors hover:text-gold">Favorilerim</Link></li>
            <li><Link to="/sepet" className="transition-colors hover:text-gold">Alışveriş Sepeti</Link></li>
          </ul>
          <h3 className="mb-4 mt-8 font-display text-lg">Yasal Bilgiler</h3>
          <ul className="space-y-2.5 text-sm text-cocoa-foreground/75">
            <li><Link to="/mesafeli-satis-sozlesmesi" className="transition-colors hover:text-gold">Mesafeli Satış Sözleşmesi</Link></li>
            <li><Link to="/on-bilgilendirme-formu" className="transition-colors hover:text-gold">Ön Bilgilendirme Formu</Link></li>
            <li><Link to="/iade-ve-iptal-kosullari" className="transition-colors hover:text-gold">İade ve İptal Koşulları</Link></li>
            <li><Link to="/kvkk-aydinlatma-metni" className="transition-colors hover:text-gold">KVKK Aydınlatma Metni</Link></li>
            <li><Link to="/gizlilik-politikasi" className="transition-colors hover:text-gold">Gizlilik Politikası</Link></li>
            <li><Link to="/cerez-politikasi" className="transition-colors hover:text-gold">Çerez Politikası</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-display text-lg">İletişim</h3>
          <ul className="space-y-3 text-sm text-cocoa-foreground/75">
            <li className="flex gap-3">
              <Phone className="mt-0.5 size-4 shrink-0 text-gold" />
              {settings.phone ? <a href={`tel:${settings.phone.replace(/\s/g, "")}`} className="hover:text-gold">{settings.phone}</a> : <span>Telefon numarası eklenecek</span>}
            </li>
            <li className="flex gap-3">
              <Mail className="mt-0.5 size-4 shrink-0 text-gold" />
              {settings.email ? <a href={`mailto:${settings.email}`} className="hover:text-gold">{settings.email}</a> : <span>E-posta adresi eklenecek</span>}
            </li>
            <li className="flex gap-3">
              <MapPin className="mt-0.5 size-4 shrink-0 text-gold" />
              <span>{settings.address || "İşletme adresi eklenecek"}</span>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-cocoa-foreground/15">
        <div className="container-shop flex flex-col items-center justify-between gap-2 py-5 text-xs text-cocoa-foreground/60 sm:flex-row">
          <p>© {new Date().getFullYear()} {brandName(settings)}. Tüm hakları saklıdır.</p>
          <p>Fiyatlarımıza KDV dahildir. Para birimi: Türk Lirası (₺)</p>
        </div>
      </div>
    </footer>
  );
}
