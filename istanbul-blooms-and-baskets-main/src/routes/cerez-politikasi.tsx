import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalSections } from "@/components/shop/legal-page";
import { useCatalog } from "@/lib/catalog";
export const Route = createFileRoute("/cerez-politikasi")({ component: () => { const { settings } = useCatalog(); return <LegalPage title="Çerez Politikası" description="Sitede kullanılan çerezler ve kontrol seçenekleri." sections={legalSections.cookies} settings={settings} />; } });
