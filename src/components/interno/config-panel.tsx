"use client";

// Configuración del cotizador: inventario CRUD por categoría, términos por defecto y datos generales.

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ChevronDown,
  Plus,
  Trash2,
  Loader2,
  Save,
  X,
  Pencil,
  Package,
  ScrollText,
  Building2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { INVENTORY_CATEGORIES, cop, type InventoryEntry } from "@/lib/quote";

const inputCls =
  "w-full rounded-md border border-[var(--line)] bg-[#0f0d09] px-3 py-2 text-sm text-[#f4efe4] placeholder:text-[#f4efe4]/25 outline-none focus:border-[var(--gold)] focus:ring-1 focus:ring-[var(--gold)]/40 transition";
const labelCls = "mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#f4efe4]/50";

type Tab = "inventario" | "terminos" | "general";

export function ConfigPanel({
  inventory,
  settings,
}: {
  inventory: InventoryEntry[];
  settings: Record<string, string>;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("inventario");

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "inventario", label: "Inventario de equipos", icon: <Package className="h-4 w-4" aria-hidden /> },
    { id: "terminos", label: "Términos por defecto", icon: <ScrollText className="h-4 w-4" aria-hidden /> },
    { id: "general", label: "General y empresa", icon: <Building2 className="h-4 w-4" aria-hidden /> },
  ];

  return (
    <div>
      {/* Pestañas */}
      <div className="mb-6 flex flex-wrap gap-2" role="tablist" aria-label="Secciones de configuración">
        {TABS.map((t) => (
          <button
            key={t.id}
            role="tab"
            aria-selected={tab === t.id}
            onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition ${
              tab === t.id
                ? "border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold)]"
                : "border-[var(--line)] text-[#f4efe4]/65 hover:border-[var(--gold)]/40 hover:text-[var(--gold)]"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {tab === "inventario" && <InventoryTab inventory={inventory} onDone={() => router.refresh()} />}
      {tab === "terminos" && <TermsTab settings={settings} />}
      {tab === "general" && <GeneralTab settings={settings} />}
    </div>
  );
}

// ─── Inventario ──────────────────────────────────────────────────────────────

function InventoryTab({ inventory, onDone }: { inventory: InventoryEntry[]; onDone: () => void }) {
  const { toast } = useToast();
  const [openCat, setOpenCat] = useState<string | null>(INVENTORY_CATEGORIES[0]?.key ?? null);
  const [editing, setEditing] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const byCategory = useMemo(() => {
    const map = new Map<string, InventoryEntry[]>();
    for (const c of INVENTORY_CATEGORIES) map.set(c.key, []);
    for (const it of inventory) {
      if (!map.has(it.category)) map.set(it.category, []);
      map.get(it.category)!.push(it);
    }
    return map;
  }, [inventory]);

  async function saveItem(id: string, patch: Partial<InventoryEntry>) {
    setBusy(true);
    try {
      const r = await fetch(`/api/interno/inventory/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      if (!r.ok) throw new Error();
      toast({ title: "Ítem actualizado" });
      setEditing(null);
      onDone();
    } catch {
      toast({ title: "Error al guardar el ítem", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  async function deleteItem(id: string, name: string) {
    if (!confirm(`¿Eliminar «${name}» del inventario?`)) return;
    setBusy(true);
    try {
      const r = await fetch(`/api/interno/inventory/${id}`, { method: "DELETE" });
      if (!r.ok) throw new Error();
      toast({ title: "Ítem eliminado" });
      onDone();
    } catch {
      toast({ title: "Error al eliminar", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  async function addItem(category: string, data: { name: string; description: string; unitPrice: number; unit: string }) {
    setBusy(true);
    try {
      const r = await fetch("/api/interno/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category, ...data }),
      });
      if (!r.ok) throw new Error();
      toast({ title: "Ítem agregado al inventario" });
      onDone();
    } catch {
      toast({ title: "Error al agregar", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-[#f4efe4]/50">
        {inventory.length} equipos en {INVENTORY_CATEGORIES.length} categorías. Estos son los desplegables que verás al crear una
        cotización. Toca una categoría para ver y editar sus ítems.
      </p>
      {INVENTORY_CATEGORIES.map((cat) => {
        const items = byCategory.get(cat.key) ?? [];
        const open = openCat === cat.key;
        return (
          <div key={cat.key} className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--card)]">
            <button
              type="button"
              onClick={() => setOpenCat(open ? null : cat.key)}
              className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left transition hover:bg-[#c9a227]/[0.05]"
              aria-expanded={open}
            >
              <span className="flex items-center gap-2">
                <ChevronDown className={`h-4 w-4 text-[var(--gold)] transition-transform ${open ? "" : "-rotate-90"}`} aria-hidden />
                <span className="font-serif text-base font-semibold text-[#f4efe4]">{cat.label}</span>
                <span className="rounded-full border border-[var(--line)] px-2 py-0.5 text-[10px] text-[#f4efe4]/50">
                  {items.length} ítems
                </span>
              </span>
            </button>

            {open && (
              <div className="border-t border-[var(--line)]">
                <ul className="divide-y divide-[var(--line)]/50">
                  {items.map((it) =>
                    editing === it.id ? (
                      <li key={it.id} className="p-4">
                        <EditItemForm
                          item={it}
                          busy={busy}
                          onCancel={() => setEditing(null)}
                          onSave={(patch) => saveItem(it.id, patch)}
                        />
                      </li>
                    ) : (
                      <li key={it.id} className="flex flex-wrap items-center gap-3 px-4 py-2.5">
                        <span className={`min-w-0 flex-1 truncate text-sm ${it.active ? "text-[#f4efe4]" : "text-[#f4efe4]/35 line-through"}`}>
                          {it.name}
                        </span>
                        <span className="hidden max-w-[240px] truncate text-xs text-[#f4efe4]/40 sm:block" title={it.description}>
                          {it.description || "—"}
                        </span>
                        <span className="w-24 text-right text-sm tabular-nums text-[#f4efe4]/75">
                          {it.unitPrice > 0 ? cop(it.unitPrice) : <span className="text-[#f4efe4]/30">s/precio</span>}
                        </span>
                        <button
                          type="button"
                          onClick={() => setEditing(it.id)}
                          className="rounded-md p-2 text-[#f4efe4]/55 transition hover:bg-[#c9a227]/10 hover:text-[var(--gold)]"
                          aria-label={`Editar ${it.name}`}
                          title="Editar"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteItem(it.id, it.name)}
                          disabled={busy}
                          className="rounded-md p-2 text-[#f4efe4]/45 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                          aria-label={`Eliminar ${it.name}`}
                          title="Eliminar"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </li>
                    )
                  )}
                  {items.length === 0 && (
                    <li className="px-4 py-3 text-xs text-[#f4efe4]/35">Categoría vacía — agrega el primer ítem abajo.</li>
                  )}
                </ul>

                <div className="border-t border-[var(--line)] bg-[#0f0d09]/50 p-4">
                  <AddItemForm category={cat.key} busy={busy} onAdd={addItem} />
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function EditItemForm({
  item,
  busy,
  onCancel,
  onSave,
}: {
  item: InventoryEntry;
  busy: boolean;
  onCancel: () => void;
  onSave: (patch: Partial<InventoryEntry>) => void;
}) {
  const [name, setName] = useState(item.name);
  const [description, setDescription] = useState(item.description);
  const [unitPrice, setUnitPrice] = useState(item.unitPrice ? String(item.unitPrice) : "");
  const [unit, setUnit] = useState(item.unit);
  const [active, setActive] = useState(item.active);

  return (
    <div className="grid gap-3 rounded-lg border border-[var(--gold)]/30 bg-[#0f0d09] p-4 sm:grid-cols-[1.4fr_1.6fr_140px_120px]">
      <div>
        <label className={labelCls}>Nombre del ítem</label>
        <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
      </div>
      <div>
        <label className={labelCls}>Descripción sugerida</label>
        <input value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} placeholder="Texto que se prellena en la cotización" />
      </div>
      <div>
        <label className={labelCls}>V. unitario</label>
        <input value={unitPrice} onChange={(e) => setUnitPrice(e.target.value.replace(/[^\d]/g, ""))} inputMode="numeric" className={inputCls + " text-right"} placeholder="0" />
      </div>
      <div className="flex flex-col justify-between gap-2">
        <div>
          <label className={labelCls}>Unidad</label>
          <input value={unit} onChange={(e) => setUnit(e.target.value)} className={inputCls} placeholder="unidad" />
        </div>
        <label className="flex items-center gap-2 text-xs text-[#f4efe4]/60">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="accent-[var(--gold)]" />
          Visible en el cotizador
        </label>
      </div>
      <div className="flex items-center gap-2 sm:col-span-5 sm:justify-end">
        <button type="button" onClick={onCancel} className="flex items-center gap-1.5 rounded-md border border-[var(--line)] px-3 py-2 text-xs text-[#f4efe4]/70 transition hover:text-[#f4efe4]">
          <X className="h-3.5 w-3.5" aria-hidden /> Cancelar
        </button>
        <button
          type="button"
          disabled={busy || !name.trim()}
          onClick={() =>
            onSave({
              name,
              description,
              unitPrice: parseInt(unitPrice, 10) || 0,
              unit: unit || "unidad",
              active,
            })
          }
          className="flex items-center gap-1.5 rounded-md bg-[var(--gold)] px-3.5 py-2 text-xs font-semibold text-[#0b0a08] transition hover:bg-[var(--gold-light)] disabled:opacity-60"
        >
          {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden /> : <Save className="h-3.5 w-3.5" aria-hidden />} Guardar
        </button>
      </div>
    </div>
  );
}

function AddItemForm({
  category,
  busy,
  onAdd,
}: {
  category: string;
  busy: boolean;
  onAdd: (category: string, data: { name: string; description: string; unitPrice: number; unit: string }) => void;
}) {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [unitPrice, setUnitPrice] = useState("");

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 rounded-md border border-dashed border-[var(--line)] px-3 py-2 text-xs text-[#f4efe4]/65 transition hover:border-[var(--gold)]/60 hover:text-[var(--gold)]"
      >
        <Plus className="h-3.5 w-3.5" aria-hidden /> Agregar ítem a esta categoría
      </button>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-[1.4fr_1.6fr_140px_auto] sm:items-end">
      <div>
        <label className={labelCls}>Nombre del ítem *</label>
        <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} placeholder="Ej: Luces robóticas Beam 7R" />
      </div>
      <div>
        <label className={labelCls}>Descripción sugerida</label>
        <input value={description} onChange={(e) => setDescription(e.target.value)} className={inputCls} placeholder="Opcional" />
      </div>
      <div>
        <label className={labelCls}>V. unitario</label>
        <input value={unitPrice} onChange={(e) => setUnitPrice(e.target.value.replace(/[^\d]/g, ""))} inputMode="numeric" className={inputCls + " text-right"} placeholder="0" />
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setOpen(false)} className="rounded-md border border-[var(--line)] px-3 py-2 text-xs text-[#f4efe4]/70">
          <X className="h-3.5 w-3.5" aria-hidden />
        </button>
        <button
          type="button"
          disabled={busy || !name.trim()}
          onClick={() => {
            onAdd(category, { name, description, unitPrice: parseInt(unitPrice, 10) || 0, unit: "unidad" });
            setName("");
            setDescription("");
            setUnitPrice("");
            setOpen(false);
          }}
          className="flex items-center gap-1.5 rounded-md bg-[var(--gold)] px-3.5 py-2 text-xs font-semibold text-[#0b0a08] transition hover:bg-[var(--gold-light)] disabled:opacity-60"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden /> Agregar
        </button>
      </div>
    </div>
  );
}

// ─── Términos ────────────────────────────────────────────────────────────────

function TermsTab({ settings }: { settings: Record<string, string> }) {
  const { toast } = useToast();
  const [terms, setTerms] = useState(settings.terms_default ?? "");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      const r = await fetch("/api/interno/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ terms_default: terms }),
      });
      if (!r.ok) throw new Error();
      toast({ title: "Términos guardados", description: "Las nuevas cotizaciones los prellenarán automáticamente." });
    } catch {
      toast({ title: "Error al guardar", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-4">
      <h3 className="font-serif text-base font-semibold text-[#f4efe4]">Términos y condiciones por defecto</h3>
      <p className="mb-4 mt-1 text-xs text-[#f4efe4]/45">
        Un término por línea. Al crear una cotización se prellenan aquí y puedes ajustarlos por cotización.
      </p>
      <textarea value={terms} onChange={(e) => setTerms(e.target.value)} rows={8} className={inputCls + " resize-y"} />
      <div className="mt-4 flex justify-end">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="flex items-center gap-1.5 rounded-md bg-[var(--gold)] px-4 py-2 text-sm font-semibold text-[#0b0a08] transition hover:bg-[var(--gold-light)] disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />} Guardar términos
        </button>
      </div>
    </section>
  );
}

// ─── General ─────────────────────────────────────────────────────────────────

function GeneralTab({ settings }: { settings: Record<string, string> }) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    iva_rate: settings.iva_rate ?? "19",
    validity_days: settings.validity_days ?? "15",
    company_name: settings.company_name ?? "",
    company_manager: settings.company_manager ?? "",
    company_role: settings.company_role ?? "",
    company_phone: settings.company_phone ?? "",
    company_email: settings.company_email ?? "",
    company_web: settings.company_web ?? "",
    company_city: settings.company_city ?? "",
  });
  const [saving, setSaving] = useState(false);

  function set(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function save() {
    setSaving(true);
    try {
      const r = await fetch("/api/interno/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!r.ok) throw new Error();
      toast({ title: "Configuración guardada" });
    } catch {
      toast({ title: "Error al guardar", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-4">
      <h3 className="font-serif text-base font-semibold text-[#f4efe4]">General del cotizador</h3>
      <p className="mb-4 mt-1 text-xs text-[#f4efe4]/45">Valores que usan el editor y la plantilla PDF.</p>

      <div className="grid gap-4 sm:grid-cols-3">
        <div>
          <label className={labelCls}>IVA (%)</label>
          <input value={form.iva_rate} onChange={(e) => set("iva_rate", e.target.value.replace(/[^\d]/g, ""))} inputMode="numeric" className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Validez por defecto (días)</label>
          <input value={form.validity_days} onChange={(e) => set("validity_days", e.target.value.replace(/[^\d]/g, ""))} inputMode="numeric" className={inputCls} />
        </div>
      </div>

      <h4 className="mb-3 mt-6 text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--gold)]">Datos de la empresa (pie del PDF)</h4>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className={labelCls}>Nombre</label>
          <input value={form.company_name} onChange={(e) => set("company_name", e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Gerente</label>
          <input value={form.company_manager} onChange={(e) => set("company_manager", e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Cargo</label>
          <input value={form.company_role} onChange={(e) => set("company_role", e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Teléfonos</label>
          <input value={form.company_phone} onChange={(e) => set("company_phone", e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Correo</label>
          <input value={form.company_email} onChange={(e) => set("company_email", e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Sitio web</label>
          <input value={form.company_web} onChange={(e) => set("company_web", e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Ciudad</label>
          <input value={form.company_city} onChange={(e) => set("company_city", e.target.value)} className={inputCls} />
        </div>
      </div>

      <div className="mt-6 flex justify-end">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="flex items-center gap-1.5 rounded-md bg-[var(--gold)] px-4 py-2 text-sm font-semibold text-[#0b0a08] transition hover:bg-[var(--gold-light)] disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />} Guardar configuración
        </button>
      </div>
    </section>
  );
}
