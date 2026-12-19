import { useEffect, useState, type FormEvent } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Yeni Şifre Belirle" },
      { name: "description", content: "Hesabınız için yeni bir şifre belirleyin." },
      { property: "og:title", content: "Yeni Şifre Belirle" },
      { property: "og:description", content: "Hesabınız için yeni bir şifre belirleyin." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const navigate = useNavigate();
  const [ready, setReady] = useState<"checking" | "ok" | "invalid">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const isRecovery = window.location.hash.includes("type=recovery");
    const { data: sub } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady("ok");
    });
    const timer = window.setTimeout(async () => {
      const { data } = await supabase.auth.getSession();
      setReady((current) => (current === "ok" ? current : data.session && isRecovery ? "ok" : data.session ? "ok" : "invalid"));
    }, 1200);
    return () => {
      sub.subscription.unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 8) return setError("Şifreniz en az 8 karakter olmalıdır.");
    if (password.length > 72) return setError("Şifreniz en fazla 72 karakter olabilir.");
    if (password !== confirm) return setError("Girdiğiniz şifreler birbiriyle eşleşmiyor.");
    setBusy(true);
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) return setError("Şifreniz güncellenemedi. Daha güçlü bir şifre deneyin ya da yeni bir bağlantı isteyin.");
    toast.success("Şifreniz güncellendi");
    void navigate({ to: "/hesabim" });
  };

  return (
    <div className="container-shop max-w-md py-16">
      <div className="rounded-[2rem] border border-border/70 bg-card p-6 shadow-soft sm:p-8">
        <h1 className="text-center text-3xl font-semibold">Yeni Şifre Belirle</h1>
        {ready === "checking" && <p className="mt-6 text-center text-muted-foreground">Bağlantınız doğrulanıyor…</p>}
        {ready === "invalid" && (
          <div className="mt-6 text-center">
            <p className="text-muted-foreground">Bu şifre yenileme bağlantısı geçersiz ya da süresi dolmuş. Lütfen yeni bir bağlantı isteyin.</p>
            <Button asChild className="mt-6">
              <Link to="/auth">Giriş Ekranına Git</Link>
            </Button>
          </div>
        )}
        {ready === "ok" && (
          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <div className="space-y-1.5">
              <Label htmlFor="new-password">Yeni Şifre</Label>
              <Input id="new-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" maxLength={72} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="confirm-password">Yeni Şifre (Tekrar)</Label>
              <Input id="confirm-password" type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" maxLength={72} />
            </div>
            {error && <p role="alert" className="rounded-2xl bg-destructive/10 px-4 py-3 text-sm text-destructive">{error}</p>}
            <Button type="submit" size="lg" className="w-full" disabled={busy}>
              {busy ? "Kaydediliyor…" : "Şifremi Güncelle"}
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
