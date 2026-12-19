import { createFileRoute, Link, Outlet, redirect } from "@tanstack/react-router";
import { ArrowLeft, Gift, LayoutDashboard, LogOut, Package, Settings, ShoppingCart, Tags, TicketPercent, Users } from "lucide-react";
import { fetchIsAdmin, useSignOut } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async ({ context }) => {
    // UI gate only: every admin read and write is enforced again by database rules.
    const isAdmin = await fetchIsAdmin(context.user.id).catch(() => false);
    if (!isAdmin) throw redirect({ to: "/" });
  },
  head: () => ({
    meta: [{ title: "Yönetim Paneli" }, { name: "description", content: "Ürün, sipariş ve müşteri yönetimi." }, { name: "robots", content: "noindex, nofollow" }],
  }),
  component: AdminLayout,
});

const NAV = [
  { to: "/admin", label: "Genel Bakış", icon: LayoutDashboard, exact: true },
  { to: "/admin/siparisler", label: "Siparişler", icon: ShoppingCart, exact: false },
  { to: "/admin/urunler", label: "Ürünler", icon: Package, exact: false },
  { to: "/admin/kategoriler", label: "Kategoriler", icon: Tags, exact: false },
  { to: "/admin/musteriler", label: "Müşteriler", icon: Users, exact: false },
  { to: "/admin/kuponlar", label: "Kuponlar", icon: TicketPercent, exact: false },
  { to: "/admin/ayarlar", label: "Ayarlar", icon: Settings, exact: false },
] as const;

function AdminLayout() {
  const signOut = useSignOut();
  return (
    <div className="flex min-h-screen flex-col bg-muted/50 lg:flex-row">
      <aside className="bg-cocoa text-cocoa-foreground lg:sticky lg:top-0 lg:h-screen lg:w-64 lg:shrink-0">
        <div className="flex items-center gap-3 px-5 py-4 lg:py-6">
          <span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
            <Gift className="size-5" />
          </span>
          <span className="font-display text-xl font-semibold">Yönetim Paneli</span>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-0">
          {NAV.map(({ to, label, icon: Icon, exact }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact }}
              className="flex shrink-0 items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium text-cocoa-foreground/75 transition hover:bg-cocoa-foreground/10 hover:text-cocoa-foreground"
              activeProps={{ className: "bg-primary text-primary-foreground hover:bg-primary hover:text-primary-foreground" }}
            >
              <Icon className="size-4" /> {label}
            </Link>
          ))}
          <div className="flex gap-1 lg:mt-6 lg:flex-col lg:border-t lg:border-cocoa-foreground/15 lg:pt-4">
            <Link to="/" className="flex shrink-0 items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium text-cocoa-foreground/75 transition hover:bg-cocoa-foreground/10">
              <ArrowLeft className="size-4" /> Mağazaya Dön
            </Link>
            <button type="button" onClick={() => void signOut()} className="flex shrink-0 items-center gap-3 rounded-full px-4 py-2.5 text-left text-sm font-medium text-cocoa-foreground/75 transition hover:bg-cocoa-foreground/10">
              <LogOut className="size-4" /> Çıkış Yap
            </button>
          </div>
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <Outlet />
      </div>
    </div>
  );
}
