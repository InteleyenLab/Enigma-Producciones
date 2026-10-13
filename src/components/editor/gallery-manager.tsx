"use client";

import Image from "next/image";
import { useState } from "react";
import { Plus, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

export interface GalleryDto {
  id: string;
  url: string;
  category: string;
  titleEs: string;
  titleEn: string;
  order: number;
  active: boolean;
}

/** Gestor de la galería: añadir (URL o subida), ocultar y eliminar fotos. */
export function GalleryManager() {
  const { toast } = useToast();
  const [items, setItems] = useState<GalleryDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ url: "", category: "bodas", titleEs: "", titleEn: "" });

  const load = async () => {
    try {
      const r = await fetch("/api/gallery");
      const d = await r.json();
      if (Array.isArray(d.items)) setItems(d.items);
    } catch {}
    setLoading(false);
  };

  if (loading && items.length === 0) void load();

  const upload = async (file: File) => {
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch("/api/upload", { method: "POST", body: fd });
      const d = await r.json();
      if (r.ok && d.url) {
        setForm((f) => ({ ...f, url: d.url }));
        toast({ description: "Imagen subida ✓ — completa los datos y guarda" });
      } else {
        toast({ description: d.error || "No se pudo subir", variant: "destructive" });
      }
    } catch {
      toast({ description: "No se pudo subir", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const save = async () => {
    if (!form.url.trim() || !form.titleEs.trim()) {
      toast({ description: "Se necesita la imagen y el título en español", variant: "destructive" });
      return;
    }
    setBusy(true);
    try {
      const r = await fetch("/api/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!r.ok) throw new Error();
      await load();
      setCreating(false);
      setForm({ url: "", category: "bodas", titleEs: "", titleEn: "" });
      toast({ description: "Foto añadida ✓" });
    } catch {
      toast({ description: "No se pudo guardar", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const toggleActive = async (item: GalleryDto) => {
    await fetch(`/api/gallery/${item.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ active: !item.active }),
    });
    await load();
  };

  const del = async (item: GalleryDto) => {
    if (!confirm(`¿Eliminar la foto «${item.titleEs}»?`)) return;
    await fetch(`/api/gallery/${item.id}`, { method: "DELETE" });
    await load();
    toast({ description: "Foto eliminada" });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-gold">Galería ({items.length})</h2>
          <p className="mt-1 text-sm text-foreground/60">Fotos del portafolio. Oculta una foto para que no aparezca sin borrarla.</p>
        </div>
        <Button onClick={() => setCreating((c) => !c)} size="sm" className="rounded-full bg-gold font-semibold text-ink hover:bg-gold-light">
          <Plus className="mr-1 h-4 w-4" aria-hidden /> Añadir foto
        </Button>
      </div>

      {creating && (
        <div className="space-y-4 rounded-xl border border-gold/25 bg-muted/40 p-5">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Imagen (URL o subida)</Label>
              <Input value={form.url} onChange={(e) => setForm({ ...form, url: e.target.value })} className="border-gold/30" placeholder="/uploads/mi-foto.jpg" />
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed border-gold/40 px-4 py-2.5 text-sm text-gold transition-colors hover:bg-gold/10">
                <Upload className="h-4 w-4" aria-hidden />
                Subir desde el dispositivo (máx. 6 MB)
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void upload(f);
                    e.currentTarget.value = "";
                  }}
                />
              </label>
              {form.url && (
                <div className="relative mt-2 h-32 overflow-hidden rounded-lg border border-gold/20">
                  <img src={form.url} alt="Vista previa" className="h-full w-full object-cover" />
                </div>
              )}
            </div>
            <div className="space-y-1.5">
              <Label>Categoría</Label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="h-9 w-full rounded-md border border-gold/30 bg-background/60 px-3 text-sm"
                aria-label="Categoría"
              >
                <option value="bodas">bodas</option>
                <option value="quinceaneras">quinceaneras (XV Años)</option>
                <option value="grados">grados</option>
                <option value="corporativos">corporativos</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label>Título (Español)</Label>
              <Input value={form.titleEs} onChange={(e) => setForm({ ...form, titleEs: e.target.value })} className="border-gold/30" />
            </div>
            <div className="space-y-1.5 sm:col-span-2">
              <Label>Título (English)</Label>
              <Input value={form.titleEn} onChange={(e) => setForm({ ...form, titleEn: e.target.value })} className="border-gold/30" />
            </div>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => void save()} disabled={busy} className="rounded-full bg-gold font-semibold text-ink hover:bg-gold-light">
              Guardar foto
            </Button>
            <Button variant="outline" onClick={() => setCreating(false)} className="rounded-full border-gold/30 text-foreground/80">
              Cancelar
            </Button>
          </div>
        </div>
      )}

      {loading && items.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Cargando galería…</p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {items.map((g) => (
            <div key={g.id} className={cn("overflow-hidden rounded-xl border border-gold/20 bg-muted/40", !g.active && "opacity-40")}>
              <div className="relative h-28">
                <Image src={g.url} alt={g.titleEs} fill className="object-cover" sizes="220px" unoptimized={g.url.startsWith("http")} />
              </div>
              <div className="p-2.5">
                <p className="truncate text-xs font-medium">{g.titleEs}</p>
                <p className="text-[10px] uppercase tracking-wider text-gold">{g.category}</p>
                <div className="mt-2 flex gap-1.5">
                  <button
                    onClick={() => void toggleActive(g)}
                    className={cn(
                      "h-6 rounded-full border px-2 text-[10px] transition-colors",
                      g.active ? "border-gold/50 text-gold" : "border-muted text-muted-foreground",
                    )}
                    aria-label="Mostrar/ocultar"
                  >
                    {g.active ? "● Visible" : "○ Oculta"}
                  </button>
                  <button
                    onClick={() => void del(g)}
                    className="ml-auto flex h-6 w-6 items-center justify-center rounded-full border border-red-900/50 text-red-400/80 hover:bg-red-900/30"
                    aria-label="Eliminar"
                  >
                    <Trash2 className="h-3 w-3" aria-hidden />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
