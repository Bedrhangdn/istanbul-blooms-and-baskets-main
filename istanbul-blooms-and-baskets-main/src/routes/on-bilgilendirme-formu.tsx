import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalSections } from "@/components/shop/legal-page";
import { useCatalog } from "@/lib/catalog";
export const Route = createFileRoute("/on-bilgilendirme-formu")({ component: () => { const { settings } = useCatalog(); return <LegalPage title="Ön Bilgilendirme Formu" description="Sipariş öncesinde ürün, fiyat, teslimat ve cayma hakkı bilgileri." sections={legalSections.preInfo} settings={settings} />; } });
