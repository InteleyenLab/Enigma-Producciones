"use client";

// Configuración del cotizador: inventario CRUD por categoría, carga masiva, términos por defecto y datos generales con vista previa de PDF.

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
  Upload,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Download,
  Phone,
  Mail,
  Globe,
  Eye,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { INVENTORY_CATEGORIES, cop, type InventoryEntry } from "@/lib/quote";
import { authFetch } from "@/lib/interno-client";

const inputCls =
  "w-full rounded-md border border-[var(--border-subtle)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--gold)] focus:ring-1 focus:ring-[var(--gold)]/40 transition";
const labelCls = "mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[var(--text-muted)]";

type Tab = "inventario" | "carga_masiva" | "terminos" | "general";

export function ConfigPanel({
  inventory,
  settings,
  defaultTab = "inventario",
}: {
  inventory: InventoryEntry[];
  settings: Record<string, string>;
  defaultTab?: Tab;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(defaultTab);

  const TABS: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "inventario", label: "Inventario de equipos", icon: <Package className="h-4 w-4" aria-hidden /> },
    { id: "carga_masiva", label: "Carga masiva", icon: <Upload className="h-4 w-4" aria-hidden /> },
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
          onGoBulk={() => setTab("carga_masiva")}
        />
      )}
      {tab === "carga_masiva" && (
        <BulkUploadTab
          onDone={() => {
            router.refresh();
            setTab("inventario");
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
  onGoBulk,
}: {
  inventory: InventoryEntry[];
  onDone: () => void;
  onGoBulk: () => void;
}) {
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
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--line)] bg-[var(--card)] p-4">
        <div>
          <h2 className="font-serif text-lg font-semibold text-[#f4efe4]">Catálogo de equipos</h2>
          <p className="mt-0.5 text-xs text-[#f4efe4]/50">
            {inventory.length} equipos en {INVENTORY_CATEGORIES.length} categorías. Estos ítems alimentan el
            autocompletado al crear cotizaciones.
          </p>
        </div>
        <button
          type="button"
          onClick={onGoBulk}
          className="flex items-center gap-2 rounded-md bg-[var(--gold)]/15 border border-[var(--gold)]/40 px-3.5 py-2 text-xs font-semibold text-[var(--gold)] transition hover:bg-[var(--gold)] hover:text-[#0b0a08]"
        >
          <Upload className="h-3.5 w-3.5" aria-hidden /> Carga masiva (Excel/JSON)
        </button>
      </div>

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
  const [unitPrice, setUnitPrice] = useState(String(item.unitPrice || ""));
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
            onChange={(e) => setUnitPrice(e.target.value.replace(/[^\d]/g, ""))}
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
            className="rounded px-3 py-1 text-xs text-[#f4efe4]/60 hover:text-[#f4efe4]"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() => onSave({ name, description, unitPrice: Number(unitPrice) || 0, active })}
            disabled={disabled || !name.trim()}
            className="rounded bg-[var(--gold)] px-3 py-1 text-xs font-semibold text-[#0b0a08] hover:bg-[var(--gold-light)] disabled:opacity-50"
          >
            Guardar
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
        <button type="button" onClick={() => setOpen(false)} className="text-[#f4efe4]/40 hover:text-[#f4efe4]">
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
            onChange={(e) => setUnitPrice(e.target.value.replace(/[^\d]/g, ""))}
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
        <button type="button" onClick={() => setOpen(false)} className="rounded px-3 py-1 text-xs text-[#f4efe4]/60 hover:text-[#f4efe4]">
          Cancelar
        </button>
        <button
          type="button"
          onClick={() => {
            if (!name.trim()) return;
            onAdd({ name, description, unitPrice: Number(unitPrice) || 0, unit: "unidad" });
            setName("");
            setDescription("");
            setUnitPrice("");
            setOpen(false);
          }}
          disabled={disabled || !name.trim()}
          className="rounded bg-[var(--gold)] px-3 py-1 text-xs font-semibold text-[#0b0a08] hover:bg-[var(--gold-light)] disabled:opacity-50"
        >
          Agregar
        </button>
      </div>
    </div>
  );
}

// ─── Carga Masiva (Bulk Upload) ──────────────────────────────────────────────

interface ParsedBulkItem {
  category: string;
  categoryLabel: string;
  name: string;
  description: string;
  unitPrice: number;
  unit: string;
}

function BulkUploadTab({ onDone }: { onDone: () => void }) {
  const { toast } = useToast();
  const [rawText, setRawText] = useState("");
  const [action, setAction] = useState<"append" | "replace">("append");
  const [uploading, setUploading] = useState(false);

  // Plantilla descargable / copiable
  const SAMPLE_CSV = `Categoria | Nombre | Descripcion | Precio | Unidad
ilum-ambiental | Par LED inalámbrico | Par LED recargable con batería 8h | 42000 | unidad
ilum-escenario | Luces robóticas Beam 7R | Cabezas móviles con prisma y gobos | 85000 | unidad
sonido-profesional | Sistema RCF EVOX 12 | Sistema activo de alta fidelidad | 250000 | unidad
sonido-profesional | Micrófonos Shure inalámbricos | Micrófono de mano digital Beta 58 | 45000 | unidad
pantallas-led | Pantalla LED P3.91 (3x2m) | Módulos para exterior/interior con procesador | 1200000 | día
tarimas | Tarima modular (6x4m) | Módulos antideslizantes altura 60cm | 600000 | día
efectos | Volcanes de chispas frías | 4 disparos para entrada o momento clave | 320000 | show
dj-booth | Mesa DJ Capitoneada | Mesa elegante blanca con iluminación | 180000 | unidad
energia | Planta eléctrica 40 kVA | Silenciosa con operador y combustible | 1500000 | día`;

  const ENIGMA_DEFAULT_CATALOG_CSV = `Categoria | Nombre | Descripcion | Precio | Unidad
ilum-ambiental | Reflectores LED 3 W | Iluminación perimetral y decorativa de muros | 25000 | unidad
ilum-ambiental | Reflectores LED inalámbricos | Batería recargable 8h para lugares sin tomas | 45000 | unidad
ilum-ambiental | Luces pinspot | Destacado puntual de centros de mesa y pasteles | 20000 | unidad
ilum-ambiental | Bombillo vintage | Guirnaldas tipo filamento Edison para ambiente cálido | 80000 | tramo
ilum-ambiental | Luces de feria | Cielo de luces tipo festival o feria | 120000 | tramo
ilum-ambiental | Canastos | Lámparas colgantes artesanales con iluminación cálida | 35000 | unidad
ilum-escenario | Barras LED | Bañadores de luz para escenario o fondos | 50000 | unidad
ilum-escenario | Luces robóticas Beam 7R | Cabezas móviles con prisma, gobos y efectos aéreos | 90000 | unidad
ilum-escenario | Optiled | Luces ópticas de alta definición para escenario | 40000 | unidad
ilum-escenario | Reflectores LED para escenario | Par LED potentes para lavado de tarima | 35000 | unidad
ilum-escenario | Luces Mantis (250 W) | Luces de alta potencia para impacto visual | 110000 | unidad
ilum-escenario | Luces caldero redondo | Foco vintage teatral de alto impacto | 80000 | unidad
ilum-escenario | Color estrai | Efecto lumínico envolvente y rítmico | 65000 | unidad
ilum-escenario | Patt 575 W + RGB LEDs | Luz de diseño retro cálida con halo RGB | 130000 | unidad
ilum-escenario | Estrobo STM12 (1200 W) | Flash estroboscópico de alta velocidad para shows | 95000 | unidad
ilum-escenario | Consola de luces Obsidian NX-P (ONYX) | Control DMX computarizado profesional en vivo | 350000 | día
sonido-profesional | RCF EVOX 12 | Sistema activo de columna y subwoofer 1400 W | 280000 | unidad
sonido-profesional | AudioCenter HDL 20-A (Line Array activo) | Módulo line array de 2 vías activo para grandes audiencias | 320000 | unidad
sonido-profesional | AudioCenter MA118 (bajo activo 18", 2000 W) | Subwoofer de alta presión sonora 2000 W | 260000 | unidad
sonido-profesional | AudioCenter S3218A (bajo activo 18", 4000 W) | Subwoofer doble 18" de ultra baja frecuencia | 420000 | unidad
sonido-profesional | Kit micrófonos batería Shure PGADrumKit7 | Set de 7 micrófonos especializados para percusión | 150000 | día
sonido-profesional | Bajos AudioCenter | Refuerzo de graves para pista y agrupaciones en vivo | 220000 | unidad
sonido-ambiental | Playlist | Selección musical automatizada según el momento del evento | 180000 | evento
sonido-ambiental | Sonido para dúo | PA compacto + micrófonos para presentación acústica | 280000 | evento
sonido-ambiental | Sonido para trío | Sistema balanceado para formato instrumental mediano | 350000 | evento
sonido-ambiental | Sonido para solista | Monitoreo + micrófono profesional para cantante o solista | 220000 | evento
sonido-ambiental | Son cubano | Cobertura acústica para agrupación en vivo | 450000 | evento
sonido-ambiental | Sonido ceremonia | Sistema discreto con micrófonos inalámbricos para votos | 320000 | evento
sonido-ambiental | Sonido coctel | Música ambiental y locución para bienvenida de invitados | 290000 | evento
sonido-ambiental | Sonido para cena | Cobertura envolvente a volumen moderado | 290000 | evento
dj-booth | Mesa DJ capitoneada blanca | Mobiliario elegante capitoneado blanco para DJ | 180000 | día
dj-booth | Mesa DJ capitoneada negra | Mobiliario elegante capitoneado negro | 180000 | día
dj-booth | Mesa DJ nut | Estructura vanguardista acabado amaderado nogal | 210000 | día
dj-booth | DJ Booth pantalla LED | Cabina con pantalla LED frontal para visuales personalizados | 650000 | día
estructuras | Estructura boonie | Soporte curvo o especial para escenografía | 200000 | día
estructuras | Truss 29×29 cm — 0.50 m | Tramo en aluminio estructural certificado | 25000 | tramo
estructuras | Truss 29×29 cm — 1 m | Tramo en aluminio 1 metro | 35000 | tramo
estructuras | Truss 29×29 cm — 2 m | Tramo en aluminio 2 metros | 50000 | tramo
estructuras | Truss 29×29 cm — 3 m | Tramo en aluminio 3 metros | 70000 | tramo
efectos | Volcán de chispas frías | Disparos de pirotecnia fría no inflamable para interiores | 90000 | disparo
efectos | Pistola CO2 | Cañón manual de gas criogénico para clímax de fiesta | 180000 | carga
efectos | Humo convencional | Máquina de niebla para realce de rayos de luz | 65000 | servicio
efectos | Humo bajo | Efecto nube rasa por suelo para primer baile de novios o quinceañera | 240000 | servicio
efectos | Criojets | Disparadores automáticos de chorros de CO2 sincronizados | 260000 | pareja
efectos | Sparkulars | Máquina de chispas continuas controlable por DMX | 280000 | unidad
pantallas-led | Pantalla LED (medida por evento) | Pantalla LED P3.91 para interiores o exteriores con video mapping | 1200000 | día
pantallas-led | Procesador de video BX100 | Scaler y switcher de señales de video multimedios | 250000 | día
tarimas | Tarima (medida por evento) | Plataforma modular antideslizante con faldón negro | 550000 | montaje
tarimas | Tijera 60 cm | Base estructural tijera altura 60 centímetros | 40000 | unidad
tarimas | Tijera 100 cm | Base estructural tijera altura 1 metro | 50000 | unidad
tarimas | Tablero 120×120 cm | Módulo madera contrachapada de alto tráfico | 45000 | unidad
tarimas | Escalera | Acceso de 2 o 3 peldaños con barandilla | 60000 | unidad
backdrop | Backdrop | Estructura y telón de fondo decorativo para fotos o tarima | 220000 | día
backdrop | Cortina negra | Fondo negro en tela ignífuga para aforamiento | 90000 | tramo
backdrop | Cortina LED | Telón con estrellas y patrones LED dinámicos | 240000 | día
pistas | Módulo pista vidrio 100×100 | Pista iluminada de cristal templado de alta resistencia | 65000 | módulo
pistas | Módulo pista MDF personalizada | Pista vinilada con diseño personalizado de los novios | 55000 | módulo
pistas | Pasarela o pista | Configuración alargada para desfiles o cortejo nupcial | 450000 | día
energia | Distribuidor de corriente | Tablero eléctrico con protecciones termomagnéticas | 120000 | día
energia | Planta / generador 10 kVA | Respaldo silencioso para sonido e iluminación básica | 750000 | día
energia | Planta / generador 40 kVA | Planta eléctrica diésel para producción completa | 1500000 | día
energia | Planta / generador mayor a 40 kVA | Generador de gran capacidad para megaeventos | 2200000 | día
monitoreo | Monitor Yorkville | Monitor de piso de alta fidelidad para músicos | 90000 | unidad
monitoreo | LD Systems MON 15 A G3 | Monitor coaxial activo 15 pulgadas para escenario | 120000 | unidad
monitoreo | In-Ear Sennheiser G4 | Sistema inalámbrico de monitoreo personal intrauditivo | 140000 | unidad
monitoreo | In-Ear Sennheiser P2 | Receptor y auriculares estéreo de monitoreo | 110000 | unidad
monitoreo | Planta de bajo Fender | Amplificador profesional para bajo eléctrico | 160000 | día`;

  function downloadTemplate() {
    const blob = new Blob([SAMPLE_CSV], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "plantilla_inventario_enigma.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast({ title: "Plantilla descargada", description: "Ábrela en Excel para llenar tus equipos." });
  }

  // Parseo en vivo del texto o archivo pegado
  const parsedItems = useMemo<ParsedBulkItem[]>(() => {
    if (!rawText.trim()) return [];

    // Intento 1: ¿Es un JSON array?
    try {
      const parsedJson = JSON.parse(rawText);
      if (Array.isArray(parsedJson)) {
        return parsedJson
          .filter((x) => x && typeof x === "object" && x.name)
          .map((x) => {
            const cat = String(x.category || x.categoryKey || "otros").trim();
            const matchingCat = INVENTORY_CATEGORIES.find(
              (c) => c.key === cat || c.label.toLowerCase() === cat.toLowerCase()
            );
            return {
              category: matchingCat?.key || "otros",
              categoryLabel: matchingCat?.label || "Otros",
              name: String(x.name || "").trim().slice(0, 160),
              description: String(x.description || "").trim().slice(0, 400),
              unitPrice: Math.max(0, Math.round(Number(x.unitPrice || x.precio)) || 0),
              unit: String(x.unit || x.unidad || "unidad").trim().slice(0, 30),
            };
          });
      }
    } catch {
      // No es JSON, continuamos con CSV / delimitado
    }

    // Intento 2: Delimitado por líneas (Pipes |, comas, tabs o punto y coma)
    const lines = rawText.split("\n").map((l) => l.trim()).filter(Boolean);
    const items: ParsedBulkItem[] = [];

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      // Ignorar encabezados si la primera línea contiene "categoria" o "nombre"
      if (i === 0 && (line.toLowerCase().includes("categoria") || line.toLowerCase().includes("nombre"))) {
        continue;
      }

      // Detectar separador común
      let parts: string[] = [];
      if (line.includes("|")) parts = line.split("|");
      else if (line.includes("\t")) parts = line.split("\t");
      else if (line.includes(";")) parts = line.split(";");
      else parts = line.split(",");

      const cleanParts = parts.map((p) => p.trim());
      if (cleanParts.length < 2) continue;

      // Columna 0 = categoría, Columna 1 = nombre, Columna 2 = descripción (opcional), Columna 3 = precio (opcional), Columna 4 = unidad (opcional)
      const rawCat = cleanParts[0] || "otros";
      const name = cleanParts[1] || "";
      if (!name) continue;

      const desc = cleanParts[2] || "";
      const priceNum = parseInt((cleanParts[3] || "0").replace(/[^\d]/g, ""), 10) || 0;
      const unit = cleanParts[4] || "unidad";

      const matchingCat = INVENTORY_CATEGORIES.find(
        (c) =>
          c.key.toLowerCase() === rawCat.toLowerCase() ||
          c.label.toLowerCase() === rawCat.toLowerCase() ||
          rawCat.toLowerCase().includes(c.key)
      );

      items.push({
        category: matchingCat?.key || "otros",
        categoryLabel: matchingCat?.label || "Otros",
        name: name.slice(0, 160),
        description: desc.slice(0, 400),
        unitPrice: priceNum,
        unit: unit.slice(0, 30),
      });
    }

    return items;
  }, [rawText]);

  // Manejo de carga de archivo
  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result;
      if (typeof content === "string") {
        setRawText(content);
      }
    };
    reader.readAsText(file);
  }

  // Enviar a la base de datos
  async function submitBulk() {
    if (parsedItems.length === 0) {
      toast({ title: "No hay ítems para importar", description: "Pega datos válidos o sube un archivo.", variant: "destructive" });
      return;
    }

    if (action === "replace") {
      const ok = confirm(
        `⚠️ ATENCIÓN: Has elegido REEMPLAZAR. Esto eliminará todos los equipos actuales y cargará los ${parsedItems.length} nuevos ítems. ¿Deseas continuar?`
      );
      if (!ok) return;
    }

    setUploading(true);
    try {
      const res = await authFetch("/api/interno/inventory/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action,
          items: parsedItems.map((it) => ({
            category: it.category,
            name: it.name,
            description: it.description,
            unitPrice: it.unitPrice,
            unit: it.unit,
            active: true,
          })),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Error al procesar la carga");
      }

      toast({
        title: "¡Carga masiva completada!",
        description: data.message || `Se importaron ${data.count} equipos exitosamente.`,
      });
      setRawText("");
      onDone();
    } catch (e: any) {
      toast({
        title: "Error en la importación",
        description: e.message || "Verifica el formato e intenta nuevamente.",
        variant: "destructive",
      });
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--line)] pb-4">
          <div>
            <h2 className="font-serif text-lg font-semibold text-[#f4efe4] flex items-center gap-2">
              <Upload className="h-5 w-5 text-[var(--gold)]" /> Carga masiva de servicios y equipos
            </h2>
            <p className="mt-1 text-xs text-[#f4efe4]/50">
              Alimenta el catálogo de forma inmediata pegando datos o subiendo un archivo (CSV, Excel o JSON).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={downloadTemplate}
              className="flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-[#16130e] px-3 py-1.5 text-xs text-[#f4efe4]/80 hover:border-[var(--gold)] hover:text-[var(--gold)] transition cursor-pointer"
              title="Descargar plantilla CSV para abrir en Excel"
            >
              <Download className="h-3.5 w-3.5" /> Plantilla CSV
            </button>
            <button
              type="button"
              onClick={() => {
                setRawText(ENIGMA_DEFAULT_CATALOG_CSV);
                toast({
                  title: "Catálogo oficial cargado",
                  description: "68 equipos de ENIGMA listos para revisar e importar.",
                });
              }}
              className="flex items-center gap-1.5 rounded-md border border-[var(--gold)]/40 bg-[var(--gold)]/15 px-3 py-1.5 text-xs font-semibold text-[var(--gold)] hover:bg-[var(--gold)] hover:text-[#0b0a08] transition cursor-pointer"
              title="Carga los 68 equipos base clasificados por categoría"
            >
              <Package className="h-3.5 w-3.5" /> Cargar catálogo ENIGMA (68 equipos)
            </button>
            <button
              type="button"
              onClick={() => {
                setRawText(SAMPLE_CSV);
                toast({ title: "Ejemplo rápido cargado", description: "Revisa la vista previa abajo." });
              }}
              className="flex items-center gap-1.5 rounded-md border border-[var(--line)] px-2.5 py-1.5 text-xs text-[#f4efe4]/60 hover:text-[#f4efe4] transition cursor-pointer"
            >
              <FileSpreadsheet className="h-3.5 w-3.5" /> Ejemplo básico
            </button>
          </div>
        </div>

        {/* Opciones de carga */}
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {/* Subir archivo */}
          <div className="rounded-lg border border-[var(--line)] bg-[#0d0c09] p-4 text-center">
            <Upload className="mx-auto h-8 w-8 text-[var(--gold)]/60" />
            <p className="mt-2 text-xs font-medium text-[#f4efe4]">Subir archivo CSV / Excel / JSON</p>
            <p className="mt-0.5 text-[11px] text-[#f4efe4]/40">Selecciona un archivo exportado de tu hoja de cálculo</p>
            <label className="mt-3 inline-flex cursor-pointer items-center gap-1.5 rounded-md bg-[var(--gold)]/10 border border-[var(--gold)]/30 px-3 py-1.5 text-xs font-semibold text-[var(--gold)] hover:bg-[var(--gold)]/20 transition">
              <span>Examinar archivo</span>
              <input type="file" accept=".csv,.json,.txt" onChange={handleFileUpload} className="hidden" />
            </label>
          </div>

          {/* Opciones de modo */}
          <div className="rounded-lg border border-[var(--line)] bg-[#0d0c09] p-4 flex flex-col justify-center">
            <p className="text-xs font-medium text-[#f4efe4]">Modo de inserción</p>
            <div className="mt-2 space-y-2">
              <label className="flex items-center gap-2 text-xs text-[#f4efe4]/80 cursor-pointer">
                <input
                  type="radio"
                  name="action"
                  checked={action === "append"}
                  onChange={() => setAction("append")}
                  className="accent-[var(--gold)]"
                />
                <span><strong>Agregar</strong> al inventario actual (conserva los equipos existentes)</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-red-300/80 cursor-pointer">
                <input
                  type="radio"
                  name="action"
                  checked={action === "replace"}
                  onChange={() => setAction("replace")}
                  className="accent-red-500"
                />
                <span><strong>Reemplazar todo</strong> el catálogo (borra el inventario previo)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Textarea para pegar */}
        <div className="mt-4">
          <label className={labelCls}>O pega aquí las filas de texto, CSV o JSON:</label>
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={7}
            placeholder={`Categoría | Nombre | Descripción sugerida | Precio | Unidad\nsonido-profesional | Sistema Line Array 20A | 4 cajas activas | 850000 | día\nilum-ambiental | Par LED inalámbrico | Batería 8h | 42000 | unidad`}
            className={inputCls + " font-mono text-xs resize-y"}
          />
          <p className="mt-1 text-[11px] text-[#f4efe4]/40">
            Formato sugerido por línea: <code className="text-[var(--gold)]">Categoría | Nombre del equipo | Descripción | Precio | Unidad</code> (separado por pipes, tabs, comas o punto y coma).
          </p>
        </div>

        {/* Vista previa de los datos detectados */}
        {parsedItems.length > 0 && (
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="h-4 w-4" /> {parsedItems.length} equipos detectados listos para importar
              </span>
              <button
                type="button"
                onClick={submitBulk}
                disabled={uploading}
                className="flex items-center gap-1.5 rounded-md bg-[var(--gold)] px-4 py-2 text-xs font-bold text-[#0b0a08] hover:bg-[var(--gold-light)] disabled:opacity-50 transition cursor-pointer shadow-md"
              >
                {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {uploading ? "Importando..." : `Confirmar e importar ${parsedItems.length} equipos`}
              </button>
            </div>

            <div className="max-h-60 overflow-y-auto rounded-lg border border-[var(--line)] bg-[#0d0c09]">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-[#16130e] text-[#f4efe4]/50 border-b border-[var(--line)]">
                  <tr>
                    <th className="p-2.5">#</th>
                    <th className="p-2.5">Categoría</th>
                    <th className="p-2.5">Equipo</th>
                    <th className="p-2.5">Descripción sugerida</th>
                    <th className="p-2.5 text-right">Precio unitario</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--line)]/40 text-[#f4efe4]/80">
                  {parsedItems.map((item, idx) => (
                    <tr key={idx} className="hover:bg-white/[0.02]">
                      <td className="p-2.5 text-[#f4efe4]/40">{idx + 1}</td>
                      <td className="p-2.5">
                        <span className="rounded bg-[var(--gold)]/10 px-2 py-0.5 text-[10px] text-[var(--gold)] font-medium">
                          {item.categoryLabel}
                        </span>
                      </td>
                      <td className="p-2.5 font-medium text-[#f4efe4]">{item.name}</td>
                      <td className="p-2.5 text-[#f4efe4]/50 max-w-xs truncate">{item.description || "—"}</td>
                      <td className="p-2.5 text-right font-mono text-[var(--gold)]">
                        {item.unitPrice > 0 ? cop(item.unitPrice) : "0"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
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
          className="flex items-center gap-1.5 rounded-md bg-[var(--gold)] px-4 py-2 text-sm font-semibold text-[#0b0a08] transition hover:bg-[var(--gold-light)] disabled:opacity-60 cursor-pointer"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />} Guardar términos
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
            className="flex items-center gap-1.5 rounded-md bg-[var(--gold)] px-4 py-2 text-sm font-semibold text-[#0b0a08] transition hover:bg-[var(--gold-light)] disabled:opacity-60 cursor-pointer shadow-sm"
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
