"use client";

import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export interface ServiceDto {
  id: string;
  slug: string;
  nameEs: string;
  nameEn: string;
  descEs: string;
  descEn: string;
  icon: string;
  features: string;
  order: number;
}

/** Gestor CRUD de servicios (los mismos del panel anterior, ampliados). */
export function ServicesManager() {
  const { toast } = useToast();
  const [services, setServices] = useState<ServiceDto[]>([]);
  const [editing, setEditing] = useState<ServiceDto | null>(null);
  const [creating, setCreating] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({ nameEs: "", nameEn: "", descEs: "", descEn: "", icon: "sparkles", features: "" });

  const load = async () => {
    try {
      const r = await fetch("/api/services");
      const d = await r.json();
      if (Array.isArray(d.services)) setServices(d.services);
    } catch {}
    setLoading(false);
  };

  if (loading && services.length === 0) void load();

  const startCreate = () => {
    setForm({ nameEs: "", nameEn: "", descEs: "", descEn: "", icon: "sparkles", features: "" });
    setCreating(true);
    setEditing(null);
  };

  const startEdit = (s: ServiceDto) => {
    let feats: string[] = [];
    try {
      feats = JSON.parse(s.features);
    } catch {}
    setForm({
      nameEs: s.nameEs,
      nameEn: s.nameEn,
      descEs: s.descEs,
      descEn: s.descEn,
      icon: s.icon || "sparkles",
      features: feats.join("\n"),
    });
    setEditing(s);
    setCreating(false);
  };

  const save = async () => {
    if (!form.nameEs.trim() || !form.nameEn.trim()) {
      toast({ description: "El nombre en español e inglés es obligatorio", variant: "destructive" });
      return;
    }
    setBusy(true);
    const payload = {
      nameEs: form.nameEs,
      nameEn: form.nameEn,
      descEs: form.descEs,
      descEn: form.descEn,
      icon: form.icon,
      features: form.features.split("\n").map((f) => f.trim()).filter(Boolean),
    };
    try {
      const r = await fetch(editing ? `/api/services/${editing.id}` : "/api/services", {
        method: editing ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!r.ok) throw new Error();
      await load();
      setCreating(false);
      setEditing(null);
      toast({ description: "Servicio guardado ✓" });
    } catch {
      toast({ description: "No se pudo guardar el servicio", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  const del = async (s: ServiceDto) => {
    if (!confirm(`¿Eliminar el servicio «${s.nameEs}»?`)) return;
    await fetch(`/api/services/${s.id}`, { method: "DELETE" });
    await load();
    toast({ description: "Servicio eliminado" });
  };

  if (creating || editing) {
    return (
      <div className="space-y-4 rounded-xl border border-gold/25 bg-muted/40 p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Nombre (Español)</Label>
            <Input value={form.nameEs} onChange={(e) => setForm({ ...form, nameEs: e.target.value })} className="border-gold/30" />
          </div>
          <div className="space-y-1.5">
            <Label>Nombre (English)</Label>
            <Input value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} className="border-gold/30" />
          </div>
          <div className="space-y-1.5">
            <Label>Descripción corta (Español)</Label>
            <Textarea value={form.descEs} onChange={(e) => setForm({ ...form, descEs: e.target.value })} rows={3} className="border-gold/30" />
          </div>
          <div className="space-y-1.5">
            <Label>Descripción corta (English)</Label>
            <Textarea value={form.descEn} onChange={(e) => setForm({ ...form, descEn: e.target.value })} rows={3} className="border-gold/30" />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Características (una por línea)</Label>
          <Textarea value={form.features} onChange={(e) => setForm({ ...form, features: e.target.value })} rows={5} className="border-gold/30" />
        </div>
        <div className="flex gap-3">
          <Button onClick={() => void save()} disabled={busy} className="rounded-full bg-gold font-semibold text-ink hover:bg-gold-light">
            Guardar
          </Button>
          <Button
            variant="outline"
            onClick={() => {
              setCreating(false);
              setEditing(null);
            }}
            className="rounded-full border-gold/30 text-foreground/80"
          >
            Cancelar
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-gold">Servicios</h2>
          <p className="mt-1 text-sm text-foreground/60">Catálogo de servicios mostrado en la página Servicios.</p>
        </div>
        <Button onClick={startCreate} size="sm" className="rounded-full bg-gold font-semibold text-ink hover:bg-gold-light">
          <Plus className="mr-1 h-4 w-4" aria-hidden /> Nuevo servicio
        </Button>
      </div>

      {services.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Cargando servicios…</p>
      ) : (
        <div className="space-y-2.5">
          {services.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-3 rounded-xl border border-gold/20 bg-muted/40 px-4 py-3">
              <div className="min-w-0">
                <p className="truncate font-medium">
                  {s.nameEs} <span className="text-sm font-normal text-muted-foreground">/ {s.nameEn}</span>
                </p>
                <p className="truncate text-xs text-muted-foreground">{s.descEs}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button onClick={() => startEdit(s)} aria-label="Editar" className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/30 text-gold hover:bg-gold/10">
                  <Pencil className="h-4 w-4" aria-hidden />
                </button>
                <button onClick={() => void del(s)} aria-label="Eliminar" className="flex h-8 w-8 items-center justify-center rounded-full border border-red-900/50 text-red-400/80 hover:bg-red-900/30">
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
