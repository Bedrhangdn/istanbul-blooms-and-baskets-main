import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { MailCheck } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SocialButtons } from "@/components/shop/social-buttons";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";

const REDIRECT_KEY = "auth-redirect";

function safePath(value: string | undefined | null): string | null {
  if (!value) return null;
  try {
    const url = new URL(value, window.location.origin);
    if (url.origin !== window.location.origin) return null;
    const path = url.pathname + url.search;
    return path.startsWith("/auth") ? null : path;
  } catch {
    return null;
  }
}

export const Route = createFileRoute("/auth")({
  validateSearch: z.object({ redirect: z.string().max(500).optional() }),
  head: () => ({
    meta: [
      { title: "Giriş Yap veya Üye Ol" },
      { name: "description", content: "Hesabınıza giriş yapın ya da yeni üyelik oluşturun; siparişlerinizi ve adreslerinizi kolayca yönetin." },
      { property: "og:title", content: "Giriş Yap veya Üye Ol" },
      { property: "og:description", content: "Siparişlerinizi ve adreslerinizi yönetmek için hesabınıza giriş yapın." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function translateAuthError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "E-posta adresi veya şifre hatalı.";
  if (m.includes("email not confirmed")) return "E-posta adresinizi henüz doğrulamadınız. Lütfen gelen kutunuzdaki bağlantıya tıklayın.";
  if (m.includes("already registered") || m.includes("already been registered")) return "Bu e-posta adresiyle kayıtlı bir hesap bulunuyor. Giriş yapmayı deneyin.";
  if (m.includes("rate limit") || m.includes("too many") || m.includes("security purposes")) return "Çok fazla deneme yapıldı. Lütfen kısa bir süre sonra tekrar deneyin.";
  if (m.includes("password") && (m.includes("weak") || m.includes("pwned") || m.includes("should"))) return "Şifreniz yeterince güçlü değil. Lütfen daha güçlü bir şifre belirleyin.";
  return "İşlem tamamlanamadı. Lütfen bilgilerinizi kontrol edip tekrar deneyin.";
}

const emailSchema = z.string().trim().email("Geçerli bir e-posta adresi girin").max(255);
const passwordSchema = z.string().min(8, "Şifreniz en az 8 karakter olmalıdır").max(72, "Şifreniz en fazla 72 karakter olabilir");
const nameSchema = z.string().trim().min(3, "Adınızı ve soyadınızı girin").max(120, "Ad soyad en fazla 120 karakter olabilir");

type Mode = "signin" | "signup" | "forgot";

function AuthPage() {
  const search = Route.useSearch();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [mode, setMode] = useState<Mode>("signin");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState<"confirm" | "reset" | null>(null);

  useEffect(() => {
    const target = safePath(search.redirect);
    if (target) window.sessionStorage.setItem(REDIRECT_KEY, target);
  }, [search.redirect]);

  useEffect(() => {
    if (loading || !user) return;
    const target = safePath(window.sessionStorage.getItem(REDIRECT_KEY)) ?? "/hesabim";
    window.sessionStorage.removeItem(REDIRECT_KEY);
    router.history.replace(target);
  }, [user, loading, router]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const parsedEmail = emailSchema.safeParse(email);
    if (!parsedEmail.success) return setError(parsedEmail.error.issues[0]?.message ?? "Geçerli bir e-posta adresi girin");

    if (mode === "forgot") {
      setBusy(true);
      const { error: err } = await supabase.auth.resetPasswordForEmail(parsedEmail.data, { redirectTo: `${window.location.origin}/reset-password` });
      setBusy(false);
      if (err) return setError(translateAuthError(err.message));
      return setSent("reset");
    }

    const parsedPassword = passwordSchema.safeParse(password);
    if (!parsedPassword.success) return setError(parsedPassword.error.issues[0]?.message ?? "Şifrenizi kontrol edin");

    if (mode === "signup") {
      const parsedName = nameSchema.safeParse(fullName);
      if (!parsedName.success) return setError(parsedName.error.issues[0]?.message ?? "Adınızı ve soyadınızı girin");
      setBusy(true);
      const { data, error: err } = await supabase.auth.signUp({
        email: parsedEmail.data,
        password: parsedPassword.data,
        options: { emailRedirectTo: `${window.location.origin}/auth`, data: { full_name: parsedName.data } },
      });
      setBusy(false);
      if (err) return setError(translateAuthError(err.message));
      if (!data.session) return setSent("confirm");
      toast.success("Üyeliğiniz oluşturuldu. Hoş geldiniz!");
      return;
    }

    setBusy(true);
    const { error: err } = await supabase.auth.signInWithPassword({ email: parsedEmail.data, password: parsedPassword.data });
    setBusy(false);
    if (err) {
      if (import.meta.env.DEV) {
        console.debug("[auth.signInWithPassword]", {
          message: err.message,
          status: err.status,
          code: err.code,
        });
      }
      return setError(translateAuthError(err.message));
    }
    toast.success("Giriş yapıldı. Hoş geldiniz!");
  };

  if (sent) {
    return (
      <div className="container-shop max-w-md py-20 text-center">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-accent text-leaf">
          <MailCheck className="size-8" />
        </span>
        <h1 className="mt-6 text-3xl font-semibold">E-posta kutunuzu kontrol edin</h1>
        <p className="mt-3 text-muted-foreground">
          {sent === "confirm"
            ? `Üyeliğinizi tamamlamak için ${email} adresine bir doğrulama bağlantısı gönderdik. Bağlantıya tıkladıktan sonra giriş yapabilirsiniz.`
            : `Bu adresle kayıtlı bir hesap varsa, ${email} adresine şifre yenileme bağlantısı gönderdik.`}
        </p>
        <Button variant="soft" className="mt-6" onClick={() => { setSent(null); setMode("signin"); setPassword(""); }}>
          Giriş Ekranına Dön
        </Button>
      </div>
    );
  }

  return (
    <div className="container-shop max-w-md py-12 sm:py-16">
      <div className="rounded-[2rem] border border-border/70 bg-card p-6 shadow-soft sm:p-8">
        <h1 className="text-center text-3xl font-semibold">{mode === "forgot" ? "Şifremi Unuttum" : mode === "signup" ? "Üye Ol" : "Giriş Yap"}</h1>
        <p className="mt-2 text-center text-sm text-muted-foreground">
          {mode === "forgot" ? "E-posta adresinizi girin, size şifre yenileme bağlantısı gönderelim." : "Siparişlerinizi takip edin, adreslerinizi kaydedin."}
        </p>

        {mode !== "forgot" && (
          <div className="mt-6 grid grid-cols-2 rounded-full bg-muted p-1 text-sm font-medium">
            {(["signin", "signup"] as const).map((m) => (
              <button key={m} type="button" onClick={() => { setMode(m); setError(null); }} className={cn("rounded-full py-2 transition", mode === m ? "bg-card text-foreground shadow-soft" : "text-muted-foreground")}>
                {m === "signin" ? "Giriş Yap" : "Üye Ol"}
              </button>
            ))}
          </div>
        )}

        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
          {mode === "signup" && (
            <div className="space-y-1.5">
              <Label htmlFor="auth-name">Ad Soyad</Label>
              <Input id="auth-name" value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" maxLength={120} />
            </div>
          )}
          <div className="space-y-1.5">
            <Label htmlFor="auth-email">E-posta Adresi</Label>
            <Input id="auth-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" maxLength={255} />
          </div>
          {mode !== "forgot" && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label htmlFor="auth-password">Şifre</Label>
                {mode === "signin" && (
                  <button type="button" onClick={() => { setMode("forgot"); setError(null); }} className="text-xs font-medium text-primary hover:underline">
                    Şifremi unuttum
                  </button>
                )}
              </div>
              <Input id="auth-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete={mode === "signup" ? "new-password" : "current-password"} maxLength={72} />
              {mode === "signup" && <p className="text-xs text-muted-foreground">En az 8 karakter kullanın.</p>}
            </div>
          )}
          {error && <p role="alert" className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? "Lütfen bekleyin…" : mode === "forgot" ? "Yenileme Bağlantısı Gönder" : mode === "signup" ? "Üyelik Oluştur" : "Giriş Yap"}
          </Button>
          {mode === "forgot" && (
            <Button type="button" variant="link" className="w-full" onClick={() => { setMode("signin"); setError(null); }}>
              Giriş ekranına dön
            </Button>
          )}
        </form>

        {mode !== "forgot" && (
          <>
            <div className="my-6 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="h-px flex-1 bg-border" /> veya <span className="h-px flex-1 bg-border" />
            </div>
            <SocialButtons />
          </>
        )}
      </div>
    </div>
  );
}
