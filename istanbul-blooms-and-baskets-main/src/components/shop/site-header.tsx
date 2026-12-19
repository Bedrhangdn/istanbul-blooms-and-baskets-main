import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Heart, Menu, Search, ShoppingBag, Truck, User } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { brandName, useCatalog, type StoreSettings } from "@/lib/catalog";
import { formatPrice } from "@/lib/format";
import { useShopState } from "@/lib/shop-store";
import { useAuth, useIsAdmin } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export function BrandMark({ settings, inverted = false }: { settings: StoreSettings; inverted?: boolean }) {
  return (
    <Link to="/" className="flex items-center gap-2.5" aria-label="Ana Sayfa">
      {/* Logo placeholder: replace with the real logo when it is supplied */}
      <img src="/images/roselogo.jpg" alt={brandName(settings)} className="size-11 shrink-0 rounded-full object-cover shadow-sm" />
      <span className={`font-display text-xl font-semibold leading-none sm:text-2xl ${inverted ? "text-cocoa-foreground" : "text-foreground"}`}>{brandName(settings)}</span>
    </Link>
  );
}

function SearchForm({ onDone }: { onDone?: () => void }) {
  const navigate = useNavigate();
  const [term, setTerm] = useState("");
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const q = term.trim();
    void navigate({ to: "/urunler", search: q ? { q } : {} });
    onDone?.();
  };
  return (
    <form onSubmit={submit} role="search" className="relative w-full">
      <input
        type="search"
        value={term}
        onChange={(e) => setTerm(e.target.value)}
        placeholder="Ürün ara: meyve sepeti, çikolatalı çilek…"
        aria-label="Ürün ara"
        maxLength={80}
        className="h-12 w-full rounded-full border border-input bg-card pl-5 pr-14 text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/25"
      />
      <button type="submit" aria-label="Ara" className="absolute right-1.5 top-1.5 grid size-9 place-items-center rounded-full bg-primary text-primary-foreground transition hover:bg-primary/90">
        <Search className="size-4" />
      </button>
    </form>
  );
}

function IconLink({ to, label, count, children }: { to: "/favoriler" | "/sepet"; label: string; count: number; children: React.ReactNode }) {
  return (
    <Link to={to} className="group relative flex flex-col items-center gap-1 text-xs font-medium text-foreground transition-colors hover:text-primary" aria-label={label}>
      <span className="relative grid size-10 place-items-center rounded-full bg-secondary text-secondary-foreground transition group-hover:bg-blush">
        {children}
        {count > 0 && (
          <span className="absolute -right-1 -top-1 grid min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-semibold leading-5 text-primary-foreground">{count}</span>
        )}
      </span>
      <span className="hidden lg:block">{label}</span>
    </Link>
  );
}

export function SiteHeader() {
  const { categories, settings } = useCatalog();
  const { data: activeCoupon } = useQuery({
    queryKey: ["storefront", "active-coupon"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("coupons")
        .select("code, discount_type, value, expires_at")
        .eq("is_active", true)
        .or(`expires_at.is.null,expires_at.gt.${new Date().toISOString()}`)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
    staleTime: 60_000,
  });
  const { cart, favorites } = useShopState();
  const { user } = useAuth();
  const isAdmin = useIsAdmin();
  const [menuOpen, setMenuOpen] = useState(false);
  const cartCount = cart.reduce((n, i) => n + i.quantity, 0);
  const announcements = [
    "Aynı gün teslimat seçeneği",
    `${formatPrice(settings.free_shipping_threshold)} ve üzeri siparişlerde ücretsiz teslimat`,
    "İlk siparişinize özel %10 indirim: HOSGELDIN10",
  ];
  if (!activeCoupon) announcements.splice(2, 1);
  else announcements[2] = `Kupon: ${activeCoupon.code}`;

  return (
    <header className="sticky top-0 z-40 bg-background/95 shadow-soft backdrop-blur">
      <div className="overflow-hidden bg-cocoa text-cocoa-foreground">
        <div className="flex w-max animate-marquee gap-12 whitespace-nowrap py-2 text-xs font-medium tracking-wide sm:text-sm">
          {[...announcements, ...announcements, ...announcements, ...announcements].map((text, i) => (
            <span key={i} className="flex items-center gap-2">
              <Truck className="size-4 text-gold" />
              {text}
            </span>
          ))}
        </div>
      </div>

      <div className="container-shop flex items-center gap-3 py-3 sm:gap-6 sm:py-4">
        <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
          <SheetTrigger asChild>
            <button type="button" aria-label="Menüyü aç" className="grid size-10 place-items-center rounded-full bg-secondary text-secondary-foreground lg:hidden">
              <Menu className="size-5" />
            </button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[86vw] max-w-sm overflow-y-auto bg-background">
            <SheetHeader>
              <SheetTitle className="font-display text-2xl">Menü</SheetTitle>
            </SheetHeader>
            <nav className="flex flex-col px-4 pb-8" onClick={() => setMenuOpen(false)}>
              <Link to="/" className="border-b border-border py-3 font-medium">
                Ana Sayfa
              </Link>
              <Link to="/urunler" className="border-b border-border py-3 font-medium">
                Tüm Ürünler
              </Link>
              {categories.map((c) => (
                <Link key={c.id} to="/kategori/$slug" params={{ slug: c.slug }} className="border-b border-border py-3 text-muted-foreground">
                  {c.name}
                </Link>
              ))}
              <Link to="/siparis-takibi" className="border-b border-border py-3 font-medium">
                Sipariş Takibi
              </Link>
              <Link to="/hakkimizda" className="border-b border-border py-3 font-medium">
                Hakkımızda
              </Link>
              <Link to="/iletisim" className="py-3 font-medium">
                İletişim
              </Link>
            </nav>
          </SheetContent>
        </Sheet>

        <BrandMark settings={settings} />

        <div className="mx-auto hidden w-full max-w-xl md:block">
          <SearchForm />
        </div>

        <div className="ml-auto flex items-center gap-2 sm:gap-4">
          {isAdmin && (
            <Link to="/admin" className="hidden rounded-full border border-leaf/40 bg-accent px-4 py-2 text-xs font-semibold text-accent-foreground transition hover:bg-leaf hover:text-leaf-foreground sm:block">
              Yönetim Paneli
            </Link>
          )}
          <Link to={user ? "/hesabim" : "/auth"} className="group flex flex-col items-center gap-1 text-xs font-medium text-foreground transition-colors hover:text-primary" aria-label={user ? "Hesabım" : "Giriş Yap"}>
            <span className="grid size-10 place-items-center rounded-full bg-secondary text-secondary-foreground transition group-hover:bg-blush">
              <User className="size-[18px]" />
            </span>
            <span className="hidden lg:block">{user ? "Hesabım" : "Giriş Yap"}</span>
          </Link>
          <IconLink to="/favoriler" label="Favorilerim" count={favorites.length}>
            <Heart className="size-[18px]" />
          </IconLink>
          <IconLink to="/sepet" label="Sepetim" count={cartCount}>
            <ShoppingBag className="size-[18px]" />
          </IconLink>
        </div>
      </div>

      <div className="container-shop pb-3 md:hidden">
        <SearchForm />
      </div>

      <nav aria-label="Kategoriler" className="hidden border-t border-border/70 lg:block">
        <div className="container-shop no-scrollbar flex items-center gap-1 overflow-x-auto py-1 text-sm font-medium">
          <Link to="/" className="shrink-0 rounded-full px-3 py-2 transition-colors hover:bg-secondary hover:text-primary" activeProps={{ className: "text-primary" }} activeOptions={{ exact: true }}>
            Ana Sayfa
          </Link>
          {categories.map((c) => (
            <Link key={c.id} to="/kategori/$slug" params={{ slug: c.slug }} className="shrink-0 rounded-full px-3 py-2 transition-colors hover:bg-secondary hover:text-primary" activeProps={{ className: "bg-secondary text-primary" }}>
              {c.name}
            </Link>
          ))}
          <Link to="/siparis-takibi" className="ml-auto shrink-0 rounded-full px-3 py-2 text-leaf transition-colors hover:bg-accent">
            Sipariş Takibi
          </Link>
        </div>
      </nav>
    </header>
  );
}
