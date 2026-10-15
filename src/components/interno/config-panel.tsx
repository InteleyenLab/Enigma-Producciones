"use client";

// Configuración del cotizador: inventario CRUD por categoría, carga masiva, términos por defecto y datos generales con vista previa de PDF.

import { useRouter } from "next/navigation";
import { useMemo, useState, useEffect } from "react";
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
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Download,
  Phone,
  Mail,
  Globe,
  Eye,
  RefreshCw,
  ExternalLink,
  Copy,
  Check,
  Sparkles,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { INVENTORY_CATEGORIES, cop, formatCopInput, parseCopInput, type InventoryEntry } from "@/lib/quote";
import { authFetch } from "@/lib/interno-client";
import { GoogleSheetsSyncTab } from "@/components/interno/google-sheets-sync-tab";

const inputCls =
  "w-full rounded-md border border-[var(--border-subtle)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--gold)] focus:ring-1 focus:ring-[var(--gold)]/40 transition";
const labelCls = "mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]";

type Tab = "inventario" | "sheets" | "terminos" | "general";

export function ConfigPanel({
  inventory,
  settings,
  defaultTab = "inventario",
}: {
  inventory: InventoryEntry[];
  settings: Record<string, string>;
  defaultTab?: string;
}) {
  const router = useRouter();
  // Mapear compatibilidad si venía carga_masiva a sheets o empresa a general
  const initialTab: Tab =
    defaultTab === "carga_masiva"
      ? "sheets"
      : defaultTab === "empresa"
      ? "general"
      : ((defaultTab as Tab) || "inventario");
  const [tab, setTab] = useState<Tab>(initialTab);

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "inventario", label: "Inventario de equipos", icon: <Package className="h-4 w-4" aria-hidden /> },
    { id: "sheets", label: "Sincronización Google Sheets", icon: <FileSpreadsheet className="h-4 w-4" aria-hidden /> },
    { id: "terminos", label: "Términos por defecto", icon: <ScrollText className="h-4 w-4" aria-hidden /> },
    { id: "general", label: "Datos de empresa y PDF", icon: <Building2 className="h-4 w-4" aria-hidden /> },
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
            className={`flex items-center gap-2 rounded-full border px-4 py-2 text-sm transition cursor-pointer ${
              tab === t.id
                ? "border-[var(--gold)] bg-[var(--gold)]/10 text-[var(--gold)] font-medium"
                : "border-[var(--line)] text-[#f4efe4]/65 hover:border-[var(--gold)]/40 hover:text-[var(--gold)]"
            }`}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      {tab === "inventario" && (
        <InventoryTab
          inventory={inventory}
          onDone={() => router.refresh()}
          onGoSheets={() => setTab("sheets")}
        />
      )}
      {tab === "sheets" && (
        <GoogleSheetsSyncTab
          settings={settings}
          onDone={() => {
            router.refresh();
          }}
        />
      )}
      {tab === "terminos" && <TermsTab settings={settings} />}
      {tab === "general" && <GeneralTab settings={settings} onDone={() => router.refresh()} />}
    </div>
  );
}

// ─── Inventario ──────────────────────────────────────────────────────────────

function InventoryTab({
  inventory,
  onDone,
  onGoSheets,
}: {
  inventory: InventoryEntry[];
  onDone: () => void;
  onGoSheets: () => void;
}) {
  const { toast } = useToast();
  // Por requerimiento: Todas las categorías inician cerradas/colapsadas al ingresar
  const [openCat, setOpenCat] = useState<string | null>(null);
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
      const r = await authFetch(`/api/interno/inventory/${id}`, {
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
      const r = await authFetch(`/api/interno/inventory/${id}`, { method: "DELETE" });
      if (!r.ok) throw new Error();
      toast({ title: "Ítem eliminado" });
      onDone();
    } catch {
      toast({ title: "Error al eliminar", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  async function addItem(
    category: string,
    data: { name: string; description: string; unitPrice: number; unit: string }
  ) {
    setBusy(true);
    try {
      const r = await authFetch("/api/interno/inventory", {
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
    <div className="space-y-4">
      <div className="space-y-2">
        {INVENTORY_CATEGORIES.map((cat) => {
          const items = byCategory.get(cat.key) ?? [];
          const isOpen = openCat === cat.key;
          return (
            <div key={cat.key} className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--card)]">
              <button
                type="button"
                onClick={() => setOpenCat(isOpen ? null : cat.key)}
                className="flex w-full items-center justify-between p-4 text-left transition hover:bg-white/[0.02]"
              >
                <div className="flex items-center gap-3">
                  <span className="font-serif text-base font-medium text-[#f4efe4]">{cat.label}</span>
                  <span className="rounded-full border border-[var(--line)] px-2 py-0.5 text-[11px] text-[#f4efe4]/50">
                    {items.length} {items.length === 1 ? "ítem" : "ítems"}
                  </span>
                </div>
                <ChevronDown
                  className={`h-4 w-4 text-[var(--gold)] transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`}
                />
              </button>

              {isOpen && (
                <div className="border-t border-[var(--line)] p-4">
                  {items.length === 0 ? (
                    <p className="py-4 text-center text-xs text-[#f4efe4]/40">
                      Categoría vacía — agrega el primer ítem abajo o usa la carga masiva.
                    </p>
                  ) : (
                    <div className="divide-y divide-[var(--line)]/50">
                      {items.map((it) => (
                        <div key={it.id} className="py-3 first:pt-0 last:pb-0">
                          {editing === it.id ? (
                            <EditInline item={it} onCancel={() => setEditing(null)} onSave={(patch) => saveItem(it.id, patch)} disabled={busy} />
                          ) : (
                            <div className="flex flex-wrap items-center justify-between gap-3">
                              <div className="min-w-0 flex-1">
                                <p className={`text-sm font-medium ${it.active ? "text-[#f4efe4]" : "text-[#f4efe4]/35 line-through"}`}>
                                  {it.name}
                                </p>
                                {it.description && <p className="mt-0.5 truncate text-xs text-[#f4efe4]/45">{it.description}</p>}
                              </div>
                              <div className="flex items-center gap-4">
                                <span className="font-mono text-xs tabular-nums text-[var(--gold)]">
                                  {it.unitPrice > 0 ? cop(it.unitPrice) : "s/precio"}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setEditing(it.id)}
                                  className="text-[#f4efe4]/45 transition hover:text-[var(--gold)]"
                                  title="Editar"
                                >
                                  <Pencil className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => deleteItem(it.id, it.name)}
                                  className="text-[#f4efe4]/45 transition hover:text-red-400"
                                  title="Eliminar"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 border-t border-dashed border-[var(--line)] pt-4">
                    <NewItemInline onAdd={(data) => addItem(cat.key, data)} disabled={busy} />
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function EditInline({
  item,
  onCancel,
  onSave,
  disabled,
}: {
  item: InventoryEntry;
  onCancel: () => void;
  onSave: (patch: Partial<InventoryEntry>) => void;
  disabled: boolean;
}) {
  const [name, setName] = useState(item.name);
  const [description, setDescription] = useState(item.description);
  const [unitPrice, setUnitPrice] = useState(() => (item.unitPrice > 0 ? formatCopInput(item.unitPrice) : ""));
  const [active, setActive] = useState(item.active);

  return (
    <div className="space-y-3 rounded-lg border border-[var(--line)] bg-[#0d0c09] p-3">
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Nombre</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className={inputCls} />
        </div>
        <div>
          <label className={labelCls}>Precio unitario sugerido (COP)</label>
          <input
            value={unitPrice}
            onChange={(e) => setUnitPrice(formatCopInput(e.target.value))}
            inputMode="numeric"
            placeholder="0 = por definir"
            className={inputCls}
          />
        </div>
      </div>
      <div>
        <label className={labelCls}>Descripción sugerida (sale en cotizaciones)</label>
        <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className={inputCls + " resize-y"} />
      </div>
      <div className="flex items-center justify-between pt-1">
        <label className="flex items-center gap-2 text-xs text-[#f4efe4]/70 cursor-pointer">
          <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} className="rounded accent-[var(--gold)]" />
          Visible en el cotizador
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={disabled}
            className="rounded px-3 py-1 text-xs text-[#f4efe4]/60 hover:text-[#f4efe4] cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onSave({ name, description, unitPrice: parseCopInput(unitPrice), active })}
            disabled={disabled || !name.trim()}
            className="rounded bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 transition shadow-sm cursor-pointer"
          >
            Guardar cambios
          </button>
        </div>
      </div>
    </div>
  );
}

function NewItemInline({
  onAdd,
  disabled,
}: {
  onAdd: (data: { name: string; description: string; unitPrice: number; unit: string }) => void;
  disabled: boolean;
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
        className="flex items-center gap-1.5 text-xs text-[var(--gold)] transition hover:text-[var(--gold-light)] cursor-pointer"
      >
        <Plus className="h-3.5 w-3.5" /> Agregar ítem a esta categoría
      </button>
    );
  }

  return (
    <div className="space-y-3 rounded-lg border border-[var(--gold)]/30 bg-[#0d0c09] p-3">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold text-[var(--gold)]">Nuevo ítem</span>
        <button type="button" onClick={() => setOpen(false)} className="text-[#f4efe4]/40 hover:text-[#f4efe4] cursor-pointer">
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className={labelCls}>Nombre del equipo *</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej: Luces robóticas Beam 7R"
            className={inputCls}
            autoFocus
          />
        </div>
        <div>
          <label className={labelCls}>Precio sugerido (COP)</label>
          <input
            value={unitPrice}
            onChange={(e) => setUnitPrice(formatCopInput(e.target.value))}
            inputMode="numeric"
            placeholder="0"
            className={inputCls}
          />
        </div>
      </div>
      <div>
        <label className={labelCls}>Descripción sugerida (opcional)</label>
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          rows={2}
          placeholder="Características, especificaciones o detalles para la propuesta..."
          className={inputCls + " resize-y"}
        />
      </div>
      <div className="flex justify-end gap-2">
        <button type="button" onClick={() => setOpen(false)} className="rounded px-3 py-1 text-xs text-[#f4efe4]/60 hover:text-[#f4efe4] cursor-pointer">
          Cancelar
        </button>
        <button
          type="button"
          onClick={() => {
            if (!name.trim()) return;
            onAdd({ name, description, unitPrice: parseCopInput(unitPrice), unit: "unidad" });
            setName("");
            setDescription("");
            setUnitPrice("");
            setOpen(false);
          }}
          disabled={disabled || !name.trim()}
          className="rounded bg-emerald-600 px-3 py-1 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-50 transition shadow-sm cursor-pointer"
        >
          Agregar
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
      const r = await authFetch("/api/interno/settings", {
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
    <section className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5">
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
          className="flex items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60 cursor-pointer shadow-md shadow-emerald-950/40"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />} Guardar cambios
        </button>
      </div>
    </section>
  );
}

// ─── General & Datos de Empresa (Reflejo en PDF) ──────────────────────────────

function GeneralTab({ settings, onDone }: { settings: Record<string, string>; onDone: () => void }) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    iva_rate: settings.iva_rate ?? "19",
    validity_days: settings.validity_days ?? "15",
    company_name: settings.company_name ?? "ENIGMA Producciones",
    company_manager: settings.company_manager ?? "Carlos Antonio Puello Castellón",
    company_role: settings.company_role ?? "Gerente ENIGMA Producciones",
    company_phone: settings.company_phone ?? "320 535 1642",
    company_email: settings.company_email ?? "Enigmaproduccionescartagena@hotmail.com",
    company_web: settings.company_web ?? "www.enigmaproducciones.com",
    company_city: settings.company_city ?? "Cartagena, Colombia",
  });
  const [saving, setSaving] = useState(false);

  function set(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function save() {
    setSaving(true);
    try {
      const r = await authFetch("/api/interno/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!r.ok) throw new Error();
      toast({
        title: "Configuración guardada",
        description: "Los cambios se aplicarán dinámicamente en el PDF y en el editor.",
      });
      onDone();
    } catch {
      toast({ title: "Error al guardar", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[#f4efe4]">Datos de la empresa y parámetros PDF</h3>
            <p className="mt-1 text-xs text-[#f4efe4]/50">
              Estos valores se reflejan dinámicamente en el encabezado, firma, pie de página y totales de las cotizaciones en PDF.
            </p>
          </div>
          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="flex items-center gap-1.5 rounded-md bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60 cursor-pointer shadow-md shadow-emerald-950/40"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
            Guardar cambios
          </button>
        </div>

        {/* Parámetros fiscales y validez */}
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Tasa de IVA por defecto (%)</label>
            <input
              value={form.iva_rate}
              onChange={(e) => set("iva_rate", e.target.value.replace(/[^\d]/g, ""))}
              inputMode="numeric"
              placeholder="19"
              className={inputCls}
            />
            <p className="mt-1 text-[10px] text-[#f4efe4]/40">Se aplica al subtotal de ítems en el cálculo del PDF.</p>
          </div>
          <div>
            <label className={labelCls}>Validez por defecto de propuestas (días)</label>
            <input
              value={form.validity_days}
              onChange={(e) => set("validity_days", e.target.value.replace(/[^\d]/g, ""))}
              inputMode="numeric"
              placeholder="15"
              className={inputCls}
            />
            <p className="mt-1 text-[10px] text-[#f4efe4]/40">Calcula la fecha de expiración sugerida al crear nuevas cotizaciones.</p>
          </div>
        </div>

        {/* Datos de contacto de la empresa */}
        <h4 className="mb-3 mt-6 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--gold)]">
          Información de contacto (Membrete y pie de página del PDF)
        </h4>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className={labelCls}>Nombre comercial de la empresa</label>
            <input value={form.company_name} onChange={(e) => set("company_name", e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Ciudad y país (Encabezado)</label>
            <input value={form.company_city} onChange={(e) => set("company_city", e.target.value)} placeholder="Cartagena, Colombia" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Teléfonos (Barra inferior)</label>
            <input value={form.company_phone} onChange={(e) => set("company_phone", e.target.value)} placeholder="320 535 1642" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Correo electrónico oficial</label>
            <input value={form.company_email} onChange={(e) => set("company_email", e.target.value)} placeholder="contacto@empresa.com" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Sitio web oficial</label>
            <input value={form.company_web} onChange={(e) => set("company_web", e.target.value)} placeholder="www.empresa.com" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Nombre del Gerente / Firmante</label>
            <input value={form.company_manager} onChange={(e) => set("company_manager", e.target.value)} placeholder="Nombre del representante" className={inputCls} />
          </div>
          <div className="sm:col-span-2 lg:col-span-3">
            <label className={labelCls}>Cargo / Título del firmante (Sección Validez)</label>
            <input value={form.company_role} onChange={(e) => set("company_role", e.target.value)} placeholder="Gerente ENIGMA Producciones" className={inputCls} />
          </div>
        </div>
      </section>

      {/* Vista previa en vivo del reflejo en el PDF */}
      <section className="rounded-xl border border-[var(--gold)]/30 bg-[#0f0d09] p-5">
        <div className="mb-3 flex items-center justify-between">
          <h4 className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--gold)]">
            <Eye className="h-4 w-4" /> Vista previa en vivo: Reflejo en la cotización oficial
          </h4>
          <span className="rounded bg-[var(--gold)]/10 px-2.5 py-0.5 text-[10px] text-[var(--gold)]">
            Tamaño Oficio (216 × 356 mm)
          </span>
        </div>

        {/* Simulación miniatura del membrete */}
        <div className="rounded-lg bg-white p-4 text-[#111] shadow-inner space-y-4">
          {/* Header */}
          <div className="flex items-start justify-between border-b pb-3">
            <div>
              <p className="font-bold text-sm text-[#3f3f3f]">Cotización</p>
              <p className="text-[10px] text-[#666]">No. #1586</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-sm tracking-wider text-[#111]">{form.company_name || "ENIGMA"}</p>
              <p className="text-[9px] uppercase tracking-widest text-[#555]">PRODUCCIONES</p>
              <p className="text-[9px] font-medium text-[#777]">{form.company_city || "Cartagena, Colombia"}</p>
            </div>
          </div>

          {/* Validez y firma */}
          <div className="grid grid-cols-2 gap-4 text-[10px] border-b pb-3">
            <div>
              <p className="font-semibold text-[#111]">Términos y condiciones</p>
              <p className="text-[#666]">Validez: {form.validity_days || "15"} días desde expedición</p>
            </div>
            <div className="text-right">
              <p className="font-semibold text-[#111]">Elaborada por:</p>
              <p className="font-medium text-[#222]">{form.company_manager || "Carlos Puello"}</p>
              <p className="text-[#666]">{form.company_role || "Gerente"}</p>
            </div>
          </div>

          {/* Barra inferior */}
          <div className="flex items-center justify-center gap-6 rounded bg-[#1a1a1a] py-2 text-[9px] text-white font-medium">
            <span className="flex items-center gap-1"><Phone className="h-2.5 w-2.5" /> {form.company_phone}</span>
            <span className="flex items-center gap-1"><Mail className="h-2.5 w-2.5" /> {form.company_email}</span>
            <span className="flex items-center gap-1"><Globe className="h-2.5 w-2.5" /> {form.company_web}</span>
          </div>
        </div>
      </section>
    </div>
  );
}
