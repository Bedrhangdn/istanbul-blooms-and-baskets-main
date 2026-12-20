import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalSections } from "@/components/shop/legal-page";
import { useCatalog } from "@/lib/catalog";
export const Route = createFileRoute("/iade-ve-iptal-kosullari")({ component: () => { const { settings } = useCatalog(); return <LegalPage title="İade ve İptal Koşulları" description="İptal, iade ve ayıplı ürün bildirim süreci." sections={legalSections.returns} settings={settings} />; } });
