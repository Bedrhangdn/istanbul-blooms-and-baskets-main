import { createFileRoute } from "@tanstack/react-router";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageHeader } from "@/components/shop/product-card";
import { useCatalog } from "@/lib/catalog";

export const Route = createFileRoute("/iletisim")({
  head: () => ({
    meta: [
      { title: "İletişim | Bize Ulaşın" },
      { name: "description", content: "Siparişleriniz, özel istekleriniz ve kurumsal hediye talepleriniz için bizimle iletişime geçin." },
      { property: "og:title", content: "İletişim | Bize Ulaşın" },
      { property: "og:description", content: "Sorularınız ve özel siparişleriniz için iletişim bilgilerimiz." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  const { settings } = useCatalog();
  const items = [
    { icon: Phone, title: "Telefon", value: settings.phone, href: settings.phone ? `tel:${settings.phone.replace(/\s/g, "")}` : "", empty: "Telefon numarası eklenecek" },
    { icon: MessageCircle, title: "WhatsApp", value: settings.whatsapp, href: settings.whatsapp ? `https://wa.me/${settings.whatsapp.replace(/\D/g, "")}` : "", empty: "WhatsApp hattı eklenecek" },
    { icon: Mail, title: "E-posta", value: settings.email, href: settings.email ? `mailto:${settings.email}` : "", empty: "E-posta adresi eklenecek" },
    { icon: MapPin, title: "Adres", value: settings.address, href: "", empty: "İşletme adresi eklenecek" },
  ];
  return (
    <>
      <PageHeader title="İletişim" description="Siparişleriniz, özel istekleriniz ve kurumsal hediye talepleriniz için bize ulaşın." />
      <div className="container-shop py-12">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {items.map(({ icon: Icon, title, value, href, empty }) => (
            <div key={title} className="rounded-3xl border border-border/70 bg-card p-7 shadow-soft">
              <span className="grid size-12 place-items-center rounded-full bg-secondary text-primary">
                <Icon className="size-5" />
              </span>
              <h2 className="mt-5 text-xl font-semibold">{title}</h2>
              {value ? (
                href ? (
                  <a href={href} className="mt-2 block break-words text-muted-foreground hover:text-primary">{value}</a>
                ) : (
                  <p className="mt-2 text-muted-foreground">{value}</p>
                )
              ) : (
                <p className="mt-2 text-muted-foreground/70">{empty}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
