import { createFileRoute } from "@tanstack/react-router";
import { LegalPage, legalSections } from "@/components/shop/legal-page";
import { useCatalog } from "@/lib/catalog";
export const Route = createFileRoute("/mesafeli-satis-sozlesmesi")({ component: () => { const { settings } = useCatalog(); return <LegalPage title="Mesafeli Satış Sözleşmesi" description="Mesafeli satış işlemlerine ilişkin sözleşme metni." sections={legalSections.distance} settings={settings} />; } });
