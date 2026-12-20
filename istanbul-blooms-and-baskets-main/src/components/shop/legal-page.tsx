import { Link } from "@tanstack/react-router";
import { AlertTriangle } from "lucide-react";
import { PageHeader } from "./product-card";
import type { StoreSettings } from "@/lib/catalog";

export type LegalSection = { title: string; body: string | string[] };

export function LegalPage({ title, description, sections, settings }: { title: string; description: string; sections: LegalSection[]; settings?: StoreSettings }) {
  const contact = settings?.email || "[E-posta adresi eklenecek]";
  const phone = settings?.phone || "[Telefon numarası eklenecek]";
  const address = settings?.address || "[İşletme adresi eklenecek]";
  const businessName = settings?.legal_business_name || "[Ticari unvan eklenecek]";
  const taxInfo = settings?.tax_office || settings?.tax_number ? [settings.tax_office, settings.tax_number].filter(Boolean).join(" / ") : "[Vergi dairesi / numarası eklenecek]";
  const returnsEmail = settings?.returns_email || "[İade bildirim e-postası eklenecek]";
  const kvkkContact = settings?.kvkk_contact || contact;
  const replacePlaceholders = (value: string) => value
    .replaceAll("[ticari unvan eklenecek]", businessName)
    .replaceAll("[adres eklenecek]", address)
    .replaceAll("[e-posta eklenecek]", contact)
    .replaceAll("[vergi dairesi / numarası eklenecek]", taxInfo)
    .replaceAll("[e-posta adresi eklenecek]", returnsEmail)
    .replaceAll("[KVKK iletişim bilgisi eklenecek]", kvkkContact);
  const resolvedSections = sections.map((section) => ({ ...section, body: Array.isArray(section.body) ? section.body.map(replacePlaceholders) : replacePlaceholders(section.body) }));
  return (
    <>
      <PageHeader title={title} description={description} />
      <main className="container-shop max-w-4xl py-12">
        <div className="mb-8 flex gap-3 rounded-2xl border border-gold/40 bg-gold/10 p-4 text-sm text-foreground">
          <AlertTriangle className="mt-0.5 size-5 shrink-0 text-gold" />
          <p><strong>Yayın öncesi düzenleme:</strong> Köşeli parantez içindeki alanlar işletme sahibi tarafından Yönetim &gt; Ayarlar bölümündeki bilgilerle ve gerektiğinde hukuk danışmanı görüşüyle tamamlanmalıdır.</p>
        </div>
        <div className="space-y-8 rounded-3xl border border-border/70 bg-card p-6 shadow-soft sm:p-10">
          <section>
            <h2 className="text-xl font-semibold">İşletme bilgileri</h2>
            <dl className="mt-3 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
              <div><dt className="font-medium text-foreground">Ticari unvan</dt><dd>{businessName}</dd></div>
              <div><dt className="font-medium text-foreground">Vergi bilgileri</dt><dd>{taxInfo}</dd></div>
              <div><dt className="font-medium text-foreground">Adres</dt><dd>{address}</dd></div>
              <div><dt className="font-medium text-foreground">İletişim</dt><dd>{phone} · {contact}</dd></div>
            </dl>
          </section>
          {resolvedSections.map((section) => (
            <section key={section.title}>
              <h2 className="text-xl font-semibold">{section.title}</h2>
              {Array.isArray(section.body) ? <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-7 text-muted-foreground">{section.body.map((item) => <li key={item}>{item}</li>)}</ul> : <p className="mt-3 text-sm leading-7 text-muted-foreground">{section.body}</p>}
            </section>
          ))}
          <p className="border-t border-border pt-5 text-sm text-muted-foreground">Sorularınız için <Link to="/iletisim" className="font-medium text-primary underline">İletişim</Link> sayfasından bize ulaşabilirsiniz.</p>
        </div>
      </main>
    </>
  );
}

export const legalSections = {
  distance: [
    { title: "1. Taraflar", body: "Bu sözleşme, satıcı [ticari unvan eklenecek] ile alıcı arasında, rosechocolate alan adlı internet sitesinden verilen sipariş için elektronik ortamda kurulmaktadır." },
    { title: "2. Konu ve ürün bilgileri", body: ["Sipariş özeti, ürünün temel nitelikleri, adet, birim fiyat, vergiler, teslimat ücreti ve toplam tutar ödeme öncesinde gösterilir.", "Ürünler, sipariş onayında seçilen teslimat adresine ve tarihe göre hazırlanır." ] },
    { title: "3. Teslimat ve ödeme", body: "Teslimat, sipariş sırasında gösterilen koşullara göre yapılır. Havale/EFT siparişleri ödeme hesaba ulaştığında onaylanır. Kartlı ödeme, iyzico entegrasyonu üretimde etkinleştirilmeden sunulamaz." },
    { title: "4. Cayma hakkı ve istisnalar", body: "Kişiye özel hazırlanan, çabuk bozulabilen veya son kullanma tarihi geçebilecek ürünlerde mevzuattaki cayma hakkı istisnaları uygulanabilir. Ayrıntılar İade ve İptal Koşulları sayfasındadır." },
    { title: "5. Uyuşmazlık", body: "Tüketici başvuruları, yürürlükteki tüketici mevzuatı kapsamında yetkili tüketici hakem heyeti veya tüketici mahkemelerine yapılabilir." },
  ] satisfies LegalSection[],
  preInfo: [
    { title: "1. Satıcı ve iletişim", body: "Satıcı bilgileri, sipariş öncesinde bu sayfada ve İletişim sayfasında gösterilir. Eksik alanlar işletme sahibi tarafından tamamlanmalıdır." },
    { title: "2. Sipariş öncesi bilgiler", body: ["Ürünün temel özellikleri, satış fiyatı, indirim, teslimat ücreti, tahmini teslimat günü ve ödeme yöntemi sipariş özetinde gösterilir.", "Sipariş, toplam tutar ve teslimat bilgileri kontrol edildikten sonra onaylanır." ] },
    { title: "3. Teslimat ve cayma", body: "Teslimat süresi seçilen tarihe ve ürünün hazırlanma koşullarına bağlıdır. Taze/çabuk bozulabilen ve kişiye özel ürünlerde cayma hakkı istisnaları olabilir; iade talebi için üründe sorun varsa derhal iletişime geçilmelidir." },
    { title: "4. Kişisel veriler", body: "Siparişin alınması için gerekli kişisel veriler KVKK Aydınlatma Metni ve Gizlilik Politikası kapsamında işlenir." },
  ] satisfies LegalSection[],
  returns: [
    { title: "1. İptal", body: "Sipariş hazırlığı başlamadan önce iptal talebinizi telefon, WhatsApp veya e-posta yoluyla iletebilirsiniz. Hazırlanmış veya yola çıkmış taze ürünlerde iptal mümkün olmayabilir." },
    { title: "2. İade ve ayıplı ürün", body: "Ürün tesliminde hasar, eksik veya siparişe aykırılık varsa fotoğrafla birlikte mümkün olan en kısa sürede [e-posta adresi eklenecek] adresine bildirin. İnceleme sonrasında uygun çözüm, yürürlükteki mevzuata göre sağlanır." },
    { title: "3. İade kapsamı", body: "Taze meyve, çiçek, çikolata ve kişiye özel hazırlanan ürünlerin niteliği gereği cayma hakkı istisnaları bulunabilir. Bu istisnalar, ürün ve sipariş koşullarına göre değerlendirilir." },
    { title: "4. Ücret iadesi", body: "İade onaylanırsa ödeme, kullanılan ödeme yöntemine ve ilgili ödeme kuruluşunun işlem sürelerine göre iade edilir." },
  ] satisfies LegalSection[],
  kvkk: [
    { title: "1. Veri sorumlusu", body: "Veri sorumlusu bilgileri: [ticari unvan eklenecek], [adres eklenecek], [KVKK iletişim bilgisi eklenecek]. Bu alanlar yayın öncesinde tamamlanmalıdır." },
    { title: "2. İşlenen veriler ve amaçlar", body: ["Ad, soyad, telefon, e-posta ve teslimat adresi; siparişin alınması, hazırlanması, teslim edilmesi, müşteri desteği ve yasal yükümlülüklerin yerine getirilmesi amaçlarıyla işlenir.", "Hesap ve oturum verileri, hesabın güvenliğinin sağlanması ve sipariş geçmişinin gösterilmesi için işlenir.", "Pazarlama iletişimi yalnızca gerekli izinler ve ilgili mevzuat çerçevesinde yürütülür." ] },
    { title: "3. Aktarım ve saklama", body: "Veriler; siparişin teslimi, ödeme, barındırma ve teknik hizmetlerin yürütülmesi için gerekli hizmet sağlayıcılara, hukuki şartlar dahilinde aktarılabilir. Veriler amaç için gerekli süre ve yasal saklama süreleri boyunca tutulur." },
    { title: "4. Haklarınız", body: "KVKK kapsamındaki başvuru ve taleplerinizi [KVKK iletişim bilgisi eklenecek] üzerinden iletebilirsiniz. Başvurular kimlik doğrulama ve yürürlükteki usule göre değerlendirilir." },
  ] satisfies LegalSection[],
  privacy: [
    { title: "1. Kapsam", body: "Bu politika, Rosechocolate web sitesini kullandığınızda toplanan bilgilerin hangi amaçlarla kullanıldığını açıklar." },
    { title: "2. Kullanım", body: "Sipariş, hesap, destek, güvenlik, site performansı ve yasal yükümlülükler için gerekli bilgiler işlenir. Ödeme kartı bilgileri, iyzico gibi yetkili ödeme kuruluşu üretimde bağlanmadan bu site tarafından alınmaz." },
    { title: "3. Güvenlik", body: "Uygulama Supabase ve Vercel altyapılarıyla çalışır; erişim kontrolleri ve güvenli bağlantı gereklilikleri uygulanmalıdır. Kullanıcılar yalnızca HTTPS üzerinden işlem yapmalıdır." },
    { title: "4. İletişim", body: "Gizlilik sorularınız için [e-posta adresi eklenecek] üzerinden iletişime geçebilirsiniz." },
  ] satisfies LegalSection[],
  cookies: [
    { title: "1. Çerez nedir?", body: "Çerezler, siteyi kullanırken tarayıcınıza kaydedilen küçük metin dosyalarıdır. Oturumun korunması ve temel site işlevlerinin çalışması için gerekli olabilirler." },
    { title: "2. Kullanılan çerezler", body: ["Zorunlu çerezler: oturum, güvenlik ve sepet gibi temel işlevler.", "Tercih çerezleri: dil veya görüntüleme tercihleri varsa bunları hatırlamak için.", "Analitik/pazarlama çerezleri: yalnızca gerekli izinler, açıklama ve yapılandırma sağlandığında." ] },
    { title: "3. Kontrol", body: "Çerezleri tarayıcı ayarlarınızdan silebilir veya engelleyebilirsiniz. Zorunlu çerezleri engellemek sepet, oturum ve sipariş işlevlerini etkileyebilir." },
  ] satisfies LegalSection[],
} as const;
