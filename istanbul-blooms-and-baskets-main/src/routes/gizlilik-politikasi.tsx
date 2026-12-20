import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalSections } from "@/components/shop/legal-page";
import { useCatalog } from "@/lib/catalog";
export const Route = createFileRoute("/gizlilik-politikasi")({ component: () => { const { settings } = useCatalog(); return <LegalPage title="Gizlilik Politikası" description="Rosechocolate web sitesindeki bilgi kullanımına ilişkin politika." sections={legalSections.privacy} settings={settings} />; } });
