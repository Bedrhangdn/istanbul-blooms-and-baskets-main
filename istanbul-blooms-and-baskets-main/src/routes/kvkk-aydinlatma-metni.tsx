import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalSections } from "@/components/shop/legal-page";
import { useCatalog } from "@/lib/catalog";
export const Route = createFileRoute("/kvkk-aydinlatma-metni")({ component: () => { const { settings } = useCatalog(); return <LegalPage title="KVKK Aydınlatma Metni" description="Kişisel verilerin işlenmesine ilişkin aydınlatma metni." sections={legalSections.kvkk} settings={settings} />; } });
