import { useRef, useState, type ReactNode } from "react";
import { ImagePlus, Trash2, X } from "lucide-react";
import { toast } from "sonner";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";

export function AdminPage({ title, description, action, children }: { title: string; description?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-7xl p-4 sm:p-8">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-semibold">{title}</h1>
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  );
}

export function AdminCard({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl border border-border/70 bg-card shadow-soft ${className}`}>{children}</div>;
}

export function AdminState({ loading, error, onRetry }: { loading: boolean; error: boolean; onRetry: () => void }) {
  if (loading) return <p className="p-8 text-center text-sm text-muted-foreground">Yükleniyor…</p>;
  if (error) {
    return (
      <p className="p-8 text-center text-sm text-destructive">
        Veriler yüklenemedi.{" "}
        <button type="button" className="font-semibold underline" onClick={onRetry}>
          Tekrar dene
        </button>
      </p>
    );
  }
  return null;
}

export function FormField({ id, label, error, hint, children, className = "" }: { id: string; label: string; error?: string | undefined; hint?: string; children: ReactNode; className?: string }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      <Label htmlFor={id}>{label}</Label>
      {children}
      {hint && !error && <p className="text-xs text-muted-foreground">{hint}</p>}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}

export function ConfirmDelete({ title, description, onConfirm, disabled }: { title: string; description: string; onConfirm: () => void; disabled?: boolean }) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <Button size="icon" variant="ghost" aria-label="Sil" disabled={disabled} className="text-muted-foreground hover:bg-destructive/10 hover:text-destructive">
          <Trash2 />
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{description}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Vazgeç</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
            Evet, Sil
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/avif": "avif" };

/** Uploads a photo to the product-images bucket and returns the address the shop serves it from. */
export async function uploadProductImage(file: File): Promise<string> {
  const ext = EXTENSIONS[file.type];
  if (!ext) throw new Error("Yalnızca JPG, PNG, WEBP veya AVIF görselleri yükleyebilirsiniz.");
  if (file.size > MAX_IMAGE_BYTES) throw new Error("Görsel boyutu en fazla 5 MB olabilir.");
  const path = `${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("product-images").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw new Error("Görsel yüklenemedi. Lütfen tekrar deneyin.");
  return `/api/public/product-image/${path}`;
}

export function ImageUploader({ images, onChange, max = 6 }: { images: string[]; onChange: (next: string[]) => void; max?: number }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    const added: string[] = [];
    for (const file of Array.from(files).slice(0, max - images.length)) {
      try {
        added.push(await uploadProductImage(file));
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Görsel yüklenemedi.");
      }
    }
    setBusy(false);
    if (added.length > 0) onChange([...images, ...added]);
    if (inputRef.current) inputRef.current.value = "";
  };

  return (
    <div className="flex flex-wrap gap-3">
      {images.map((src, i) => (
        <div key={src} className="relative size-24 overflow-hidden rounded-2xl border border-border bg-cream">
          <img src={src} alt="" className="size-full object-cover" />
          {i === 0 && max > 1 && <span className="absolute bottom-1 left-1 rounded-full bg-primary px-2 py-0.5 text-[10px] font-semibold text-primary-foreground">Ana görsel</span>}
          <button type="button" aria-label="Görseli kaldır" onClick={() => onChange(images.filter((x) => x !== src))} className="absolute right-1 top-1 grid size-6 place-items-center rounded-full bg-background/90 text-foreground shadow hover:text-destructive">
            <X className="size-3.5" />
          </button>
        </div>
      ))}
      {images.length < max && (
        <button type="button" disabled={busy} onClick={() => inputRef.current?.click()} className="grid size-24 place-items-center rounded-2xl border-2 border-dashed border-border text-xs text-muted-foreground transition hover:border-primary hover:text-primary disabled:opacity-50">
          <span className="flex flex-col items-center gap-1">
            <ImagePlus className="size-5" />
            {busy ? "Yükleniyor…" : "Görsel Ekle"}
          </span>
        </button>
      )}
      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple={max > 1} hidden onChange={(e) => void handleFiles(e.target.files)} />
    </div>
  );
}
