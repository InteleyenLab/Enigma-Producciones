"use client";

// Editor de cotizaciones ENIGMA:
// · Datos del cliente: autocompletado en vivo con base de datos, validación obligatoria (nombre, tel, email)
// · Identificador de cliente y fecha de expedición automáticos e inmodificables (bloqueados)
// · Fechas con selector de calendario integrado (evento y expiración a 15 días)
// · Capitalización ortográfica automática (Title Case: "jesus del rio" -> "Jesus Del Rio")
// · Ítems de inventario: selección directa dentro del combobox, cantidad legible (88px), precio editable con separadores de miles
// · Adicionales con IVA del 19% integrado en moneda colombiana (COP)
// · Botones de guardar en verde reconocible

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useRef } from "react";
import {
  ArrowLeft,
  Plus,
  Trash2,
  Loader2,
  Save,
  FileText,
  RotateCcw,
  Calendar,
  User,
  Phone,
  Mail,
  Check,
  Building2,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { authFetch, withInternalSession } from "@/lib/interno-client";
import { formatClientName } from "@/lib/client-utils";
import {
  cop,
  formatCopInput,
  parseCopInput,
  quoteTotals,
  extrasTotals as extrasTotalsHelper,
  rowSubtotal,
  bogotaNowLong,
  bogotaDateLong,
  expiryFromDays,
  quoteNumberLabel,
  INVENTORY_CATEGORIES,
  EVENT_TYPES,
  QUOTE_STATUSES,
  type QuoteItem,
  type InventoryEntry,
} from "@/lib/quote";

export interface EditorInitial {
  id: string | null;
  number: number | null;
  clientCode: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  eventType: string;
  eventDate: string;
  venue: string;
  issueDateLabel: string;
  dueDate: string;
  items: QuoteItem[];
  extras: QuoteItem[];
  terms: string;
  notes: string;
  status: string;
}

interface Row extends QuoteItem {
  free: boolean; // ítem escrito a mano (fuera del inventario)
}

function emptyRow(): Row {
  return { categoryKey: "", itemName: "", description: "", qty: 1, unitPrice: 0, free: false };
}

function cleanDesc(d?: string) {
  if (!d) return "";
  return d
    .replace(/stock\s*[:=-]?\s*\d+/gi, "")
    .replace(/\b\d+\s*(unidades?\s+)?disponibles?\b/gi, "")
    .replace(/\b(estado|stock|disponibilidad)\s*:\s*[^·|\n]+/gi, "")
    .replace(/\(\s*stock[^)]*\)/gi, "")
    .replace(/[·|]\s*$/g, "")
    .trim();
}

function toRows(items: QuoteItem[]): Row[] {
  const rows = items.map((it) => ({
    ...it,
    description: cleanDesc(it.description),
    free: !it.categoryKey,
  }));
  return rows.length ? rows : [emptyRow()];
}

const inputCls =
  "w-full rounded-md border border-[var(--border-subtle)] bg-[var(--card)] px-3 py-2 text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--primary,#2563eb)] focus:ring-1 focus:ring-[var(--primary,#2563eb)]/40 transition";
const labelCls = "mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]";

/* Grid de columnas compartido por encabezado y filas.
   Cantidad expandida a 88px para máxima visibilidad del número ingresado. */
const ROW_COLS =
  "xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1.5fr)_88px_minmax(0,1.7fr)_minmax(0,1.1fr)_minmax(0,1.05fr)_36px]";

function setRow(list: Row[], setList: (v: Row[]) => void, i: number, patch: Partial<Row>) {
  const next = [...list];
  next[i] = { ...next[i], ...patch };
  setList(next);
}

function removeRow(list: Row[], setList: (v: Row[]) => void, i: number) {
  const next = list.filter((_, idx) => idx !== i);
  setList(next.length ? next : [emptyRow()]);
}

function changeCategory(list: Row[], setList: (v: Row[]) => void, i: number, categoryKey: string) {
  setRow(list, setList, i, { categoryKey, itemName: "", description: "", unitPrice: 0, free: false });
}

function changeItem(list: Row[], setList: (v: Row[]) => void, i: number, invId: string, inventory: InventoryEntry[]) {
  if (invId === "__free__") {
    setRow(list, setList, i, { free: true, itemName: "", description: "", unitPrice: 0 });
    return;
  }
  const inv = inventory.find((x) => x.id === invId);
  if (!inv) return;
  // Restricción estricta: el cotizador SOLO transfiere el Nombre del equipo (sin stock, estado ni precio)
  setRow(list, setList, i, {
    itemName: inv.name,
    description: "",
    unitPrice: 0,
    free: false,
  });
}

/** Conversión entre fechas legibles en español y formato ISO YYYY-MM-DD para el selector de calendario */
function dateInputToLong(isoDate: string): string {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return isoDate;
  const dateObj = new Date(y, m - 1, d, 12, 0, 0);
  return bogotaDateLong(dateObj);
}

function longToDateInput(longDate: string): string {
  if (!longDate) return "";
  if (/^\d{4}-\d{2}-\d{2}$/.test(longDate)) return longDate;
  const match = longDate.match(/(\d{1,2})\s+de\s+([a-zA-Záéíóúñ]+)(?:\s+de|\s+)?\s+(\d{4})/i);
  if (match) {
    const day = match[1].padStart(2, "0");
    const monthName = match[2].toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const months: Record<string, string> = {
      enero: "01",
      febrero: "02",
      marzo: "03",
      abril: "04",
      mayo: "05",
      junio: "06",
      julio: "07",
      agosto: "08",
      septiembre: "09",
      setiembre: "09",
      octubre: "10",
      noviembre: "11",
      diciembre: "12",
    };
    const mm = months[monthName] || "01";
    const yyyy = match[3];
    return `${yyyy}-${mm}-${day}`;
  }
  return "";
}

// ── Editor de filas (ítems de la propuesta o adicionales) ──
function ItemsEditor({
  title,
  hint,
  list,
  setList,
  inventory,
  ivaRate,
  accent,
  isExtras,
}: {
  title: string;
  hint: string;
  list: Row[];
  setList: (v: Row[]) => void;
  inventory: InventoryEntry[];
  ivaRate: number;
  accent?: boolean;
  isExtras?: boolean;
}) {
  const totals = useMemo(
    () => (isExtras ? extrasTotalsHelper(list, ivaRate) : quoteTotals(list, ivaRate)),
    [isExtras, list, ivaRate]
  );

  return (
    <section className={`rounded-xl border ${accent ? "border-blue-500/40" : "border-[var(--border-subtle)]"} bg-[var(--card)] shadow-2xs`}>
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] px-4 py-3">
        <div>
          <h2 className={`font-display text-lg font-bold ${accent ? "text-blue-600 dark:text-blue-400" : "text-[var(--text-main)]"}`}>
            {title}
          </h2>
          <p className="text-xs text-[var(--text-muted)]">{hint}</p>
        </div>
        <button
          type="button"
          onClick={() => setList([...list, emptyRow()])}
          className="flex shrink-0 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] transition hover:bg-[var(--card-hover)] hover:border-blue-500/60 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden /> Agregar fila
        </button>
      </div>

      <div className="divide-y divide-[var(--border-subtle)]">
        {/* Encabezado escritorio */}
        <div className={`hidden gap-2 px-4 py-2.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[var(--text-muted)] bg-[var(--surface-bg)] border-b border-[var(--border-subtle)] xl:grid ${ROW_COLS}`}>
          <span>Categoría</span>
          <span>Ítem</span>
          <span className="text-right">Cantidad</span>
          <span>Descripción</span>
          <span className="text-right">V. unitario (COP)</span>
          <span className="text-right">Subtotal</span>
          <span />
        </div>

        {list.map((it, i) => {
          const invOptions = inventory.filter((x) => x.category === it.categoryKey && x.active);
          const activeCount = invOptions.length;
          const selectedInv = invOptions.find((x) => x.name === it.itemName);

          return (
            <div key={i} className={`grid gap-2 px-4 py-3 xl:items-start ${ROW_COLS}`}>
              {/* Categoría (desplegable) */}
              <div>
                <span className={labelCls + " xl:sr-only"}>Categoría</span>
                <select
                  value={it.categoryKey}
                  onChange={(e) => changeCategory(list, setList, i, e.target.value)}
                  className={inputCls}
                  aria-label={`Categoría de la fila ${i + 1}`}
                >
                  <option value="">— Categoría —</option>
                  {INVENTORY_CATEGORIES.map((c) => (
                    <option key={c.key} value={c.key}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              {/* Ítem: selección directa dentro del selector */}
              <div>
                <span className={labelCls + " xl:sr-only"}>Ítem</span>
                {it.free || (it.categoryKey && activeCount === 0 && it.itemName) ? (
                  <div className="flex items-center gap-1.5">
                    <input
                      value={it.itemName}
                      onChange={(e) => setRow(list, setList, i, { itemName: e.target.value })}
                      placeholder="Escribe el ítem personalizado"
                      className={inputCls}
                      aria-label={`Ítem de la fila ${i + 1}`}
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setRow(list, setList, i, { free: false, itemName: "", description: "", unitPrice: 0 })
                      }
                      className="shrink-0 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-2 text-[var(--text-muted)] transition hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                      title="Volver al catálogo del inventario"
                      aria-label="Volver al inventario"
                    >
                      <RotateCcw className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <select
                    value={selectedInv ? selectedInv.id : it.itemName ? "__custom__" : ""}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val === "__free__") {
                        setRow(list, setList, i, { free: true, itemName: "", description: "", unitPrice: 0 });
                      } else if (val === "__custom__") {
                        setRow(list, setList, i, { free: true });
                      } else {
                        changeItem(list, setList, i, val, inventory);
                      }
                    }}
                    className={inputCls}
                    disabled={!it.categoryKey}
                    aria-label={`Ítem de la fila ${i + 1}`}
                  >
                    <option value="">
                      {!it.categoryKey
                        ? "Elige una categoría…"
                        : activeCount
                        ? "— Selecciona un ítem —"
                        : "Sin ítems en esta categoría"}
                    </option>
                    {invOptions.map((inv) => (
                      <option key={inv.id} value={inv.id}>
                        {inv.name}
                      </option>
                    ))}
                    {it.itemName && !selectedInv && (
                      <option value="__custom__">{it.itemName}</option>
                    )}
                    <option value="__free__">Otro… (escribir a mano)</option>
                  </select>
                )}
              </div>

              {/* Cantidad (ancho expandido a 88px para visualización óptima) */}
              <div>
                <span className={labelCls + " xl:sr-only"}>Cantidad</span>
                <input
                  type="number"
                  min={1}
                  max={9999}
                  value={it.qty || ""}
                  onChange={(e) => setRow(list, setList, i, { qty: parseInt(e.target.value, 10) || 0 })}
                  placeholder="1"
                  className={inputCls + " text-center font-semibold tabular-nums"}
                  aria-label={`Cantidad de la fila ${i + 1}`}
                />
              </div>

              {/* Descripción */}
              <div>
                <span className={labelCls + " xl:sr-only"}>Descripción</span>
                <textarea
                  value={it.description}
                  onChange={(e) => setRow(list, setList, i, { description: e.target.value })}
                  placeholder="Detalle o especificaciones técnicas para la propuesta"
                  rows={2}
                  className={inputCls + " min-h-[38px] resize-y text-xs"}
                  aria-label={`Descripción de la fila ${i + 1}`}
                />
              </div>

              {/* Valor unitario (edición fluida con separación de decimales/miles automática) */}
              <div>
                <span className={labelCls + " xl:sr-only"}>V. unitario</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={it.unitPrice > 0 ? formatCopInput(it.unitPrice) : ""}
                  onChange={(e) => setRow(list, setList, i, { unitPrice: parseCopInput(e.target.value) })}
                  placeholder="0"
                  className={inputCls + " text-right font-mono font-medium tabular-nums"}
                  aria-label={`Valor unitario de la fila ${i + 1}`}
                />
              </div>

              {/* Subtotal */}
              <div className="text-right text-sm font-bold tabular-nums text-[var(--text-main)] xl:pt-2.5 font-mono">
                <span className={labelCls + " xl:sr-only"}>Subtotal</span>
                {cop(rowSubtotal(it))}
              </div>

              <div className="flex justify-end xl:pt-1">
                <button
                  type="button"
                  onClick={() => removeRow(list, setList, i)}
                  className="rounded-lg p-2 text-[var(--text-muted)] transition hover:bg-red-500/10 hover:text-red-500 cursor-pointer"
                  aria-label={`Eliminar fila ${i + 1}`}
                  title="Eliminar fila"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[var(--border-subtle)] bg-[var(--surface-bg)] px-4 py-3 text-sm">
        <span className="text-xs text-[var(--text-muted)]">
          {isExtras ? "Adicionales con IVA del 19% incluido en cada ítem (moneda colombiana COP)" : `Subtotal ${title}:`}
        </span>
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-[var(--text-muted)]">Total {title}:</span>
          <span className="font-mono text-base font-bold text-blue-600 dark:text-blue-400">
            {cop(isExtras ? totals.total : totals.subtotal)}
          </span>
        </div>
      </div>
    </section>
  );
}

export function QuoteEditor({
  initial,
  inventory,
  ivaRate,
  validityDays,
  termsDefault,
}: {
  initial: EditorInitial;
  inventory: InventoryEntry[];
  ivaRate: number;
  validityDays: number;
  termsDefault: string;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const isNew = initial.id === null;

  // ── Datos del cliente ──
  const [clientName, setClientName] = useState(initial.clientName);
  const [clientPhone, setClientPhone] = useState(initial.clientPhone);
  const [clientEmail, setClientEmail] = useState(initial.clientEmail);
  const [clientCode, setClientCode] = useState(initial.clientCode || "");
  const [eventType, setEventType] = useState(initial.eventType);
  const [eventDate, setEventDate] = useState(initial.eventDate);
  const [venue, setVenue] = useState(initial.venue);
  const [dueDate, setDueDate] = useState(initial.dueDate || expiryFromDays(validityDays || 15));

  // ── Autocompletado de clientes ──
  const [clientSuggestions, setClientSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const clientInputRef = useRef<HTMLDivElement>(null);

  // Buscar clientes al escribir en el nombre
  useEffect(() => {
    const q = clientName.trim();
    if (!q || q.length < 2) {
      setClientSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await authFetch(`/api/interno/clients?q=${encodeURIComponent(q)}`);
        if (res.ok) {
          const data = await res.json();
          setClientSuggestions(data.clients || []);
        }
      } catch {
        // Silenciar error en búsqueda
      }
    }, 250);
    return () => clearTimeout(timer);
  }, [clientName]);

  // Cerrar sugerencias al hacer click fuera
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (clientInputRef.current && !clientInputRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  function selectClient(client: any) {
    setClientName(formatClientName(client.name));
    if (client.phone) setClientPhone(client.phone);
    if (client.email) setClientEmail(client.email);
    if (client.code) setClientCode(client.code);
    setShowSuggestions(false);
    toast({
      title: "Cliente seleccionado",
      description: `Datos completados automáticamente (${client.code} · ${client.name})`,
    });
  }

  // ── Expedición automática (hora de Colombia) ──
  const [now, setNow] = useState(() => (isNew ? bogotaNowLong() : initial.issueDateLabel));
  useEffect(() => {
    if (!isNew) return;
    const t = setInterval(() => setNow(bogotaNowLong()), 1000);
    return () => clearInterval(t);
  }, [isNew]);

  // ── Ítems / adicionales / condiciones ──
  const [items, setItems] = useState<Row[]>(toRows(initial.items));
  const [extras, setExtras] = useState<Row[]>(toRows(initial.extras));
  const [terms, setTerms] = useState(initial.terms || termsDefault);
  const [notes, setNotes] = useState(initial.notes);
  const [status, setStatus] = useState(initial.status || "borrador");
  const [saving, setSaving] = useState(false);

  const itemsTotals = useMemo(() => quoteTotals(items, ivaRate), [items, ivaRate]);
  const extrasTotals = useMemo(() => extrasTotalsHelper(extras, ivaRate), [extras, ivaRate]);

  async function save(e?: React.FormEvent) {
    e?.preventDefault();

    // Validaciones obligatorias de datos del cliente y evento
    const formattedName = formatClientName(clientName);

    if (!formattedName) {
      toast({
        title: "Nombre del cliente requerido",
        description: "El nombre del cliente es un dato obligatorio para guardar la cotización.",
        variant: "destructive",
      });
      return;
    }

    if (!clientPhone.trim()) {
      toast({
        title: "Teléfono o WhatsApp requerido",
        description: "El teléfono o WhatsApp del cliente es obligatorio para guardar.",
        variant: "destructive",
      });
      return;
    }

    if (!clientEmail.trim()) {
      toast({
        title: "Correo electrónico requerido",
        description: "El correo electrónico del cliente es obligatorio para guardar.",
        variant: "destructive",
      });
      return;
    }

    if (!eventDate.trim() || !venue.trim()) {
      toast({
        title: "Detalles del evento incompletos",
        description: "Por favor completa la fecha y lugar del evento.",
        variant: "destructive",
      });
      return;
    }

    const cleaned = (list: Row[]): QuoteItem[] =>
      list
        .filter((it) => it.itemName.trim() || it.description.trim() || it.unitPrice > 0)
        .map((it) => ({
          categoryKey: it.free ? "" : it.categoryKey.trim(),
          itemName: it.itemName.trim(),
          description: it.description.trim(),
          qty: Math.max(1, Math.round(it.qty) || 1),
          unitPrice: Math.max(0, it.unitPrice),
        }));

    const payload = {
      clientName: formattedName,
      clientPhone: clientPhone.trim(),
      clientEmail: clientEmail.trim(),
      clientCode: clientCode || undefined,
      eventType,
      eventDate: eventDate.trim(),
      venue: venue.trim(),
      dueDate: dueDate.trim(),
      items: cleaned(items),
      extras: cleaned(extras),
      terms,
      notes,
      status: status || "borrador",
    };

    setSaving(true);
    try {
      const r = await authFetch(isNew ? "/api/interno/quotes" : `/api/interno/quotes/${initial.id}`, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        toast({ title: "Error al guardar", description: d.error || "Intenta de nuevo.", variant: "destructive" });
        return;
      }

      toast({
        title: isNew ? "Cotización creada con éxito" : "Cambios guardados con éxito",
        description: `${quoteNumberLabel(d.quote.number)} · ${formattedName}`,
      });

      if (isNew) {
        router.replace(withInternalSession(`/interno/cotizaciones/${d.quote.id}`));
      } else {
        router.refresh();
      }
    } catch {
      toast({
        title: "Error de conexión",
        description: "No se pudo guardar la cotización. Verifica la base de datos e intenta de nuevo.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-6">
      {/* Barra superior con botón verde de guardar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={withInternalSession("/interno/dashboard")}
          className="flex items-center gap-1.5 text-sm text-[var(--text-muted)] transition hover:text-[var(--text-main)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Volver al dashboard
        </Link>
        <div className="flex items-center gap-2.5">
          {initial.id && (
            <a
              href={withInternalSession(`/interno/cotizaciones/${initial.id}/pdf`)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[var(--text-main)] transition hover:bg-[var(--card-hover)]"
            >
              <FileText className="h-4 w-4" aria-hidden /> Ver PDF
            </a>
          )}
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs sm:text-sm font-bold text-white shadow-md shadow-emerald-950/20 transition hover:bg-emerald-500 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
            <span>{saving ? "Guardando…" : isNew ? "Crear cotización" : "Guardar cambios"}</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6">
        {/* ── Datos del cliente ── */}
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] shadow-2xs">
          <div className="border-b border-[var(--border-subtle)] px-4 py-3">
            <h2 className="font-display text-lg font-bold text-[var(--text-main)]">Datos del cliente</h2>
            <p className="text-xs text-[var(--text-muted)]">
              Información de contacto, identificación automática del cliente y validez de la propuesta.
            </p>
          </div>
          <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
            {/* 1. Nombre del cliente con autocompletado */}
            <div ref={clientInputRef} className="relative">
              <label className={labelCls} htmlFor="clientName">
                1. Nombre del cliente * <span className="text-emerald-600 dark:text-emerald-400 font-bold">(Obligatorio)</span>
              </label>
              <input
                id="clientName"
                value={clientName}
                onChange={(e) => {
                  setClientName(e.target.value);
                  setShowSuggestions(true);
                }}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => {
                  if (clientName) setClientName(formatClientName(clientName));
                }}
                placeholder="Ej: Jesus Del Rio"
                className={inputCls}
                required
                autoComplete="off"
              />

              {/* Menú de autocompletado de clientes */}
              {showSuggestions && clientSuggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full z-50 mt-1 max-h-60 overflow-y-auto rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-1.5 shadow-2xl ring-1 ring-black/10 backdrop-blur-md">
                  <div className="px-2 py-1 text-[10px] uppercase tracking-wider text-blue-600 dark:text-blue-400 font-bold">
                    Sugerencias de clientes existentes
                  </div>
                  {clientSuggestions.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => selectClient(c)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-xs transition hover:bg-[var(--card-hover)] cursor-pointer"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-[11px] font-bold text-blue-600 dark:text-blue-400">{c.code}</span>
                          <span className="font-semibold text-[var(--text-main)] truncate">{c.name}</span>
                        </div>
                        <div className="flex items-center gap-3 text-[10px] text-[var(--text-muted)] mt-0.5">
                          {c.phone && <span>Tel: {c.phone}</span>}
                          {c.email && <span className="truncate">{c.email}</span>}
                        </div>
                      </div>
                      <Check className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* 2. Teléfono o WhatsApp */}
            <div>
              <label className={labelCls} htmlFor="clientPhone">
                2. Teléfono o WhatsApp * <span className="text-emerald-400 font-bold">(Obligatorio)</span>
              </label>
              <input
                id="clientPhone"
                value={clientPhone}
                onChange={(e) => setClientPhone(e.target.value)}
                placeholder="320 535 1642"
                className={inputCls}
                required
              />
            </div>

            {/* 3. Correo del cliente */}
            <div>
              <label className={labelCls} htmlFor="clientEmail">
                3. Correo del cliente * <span className="text-emerald-400 font-bold">(Obligatorio)</span>
              </label>
              <input
                id="clientEmail"
                type="email"
                value={clientEmail}
                onChange={(e) => setClientEmail(e.target.value)}
                placeholder="cliente@correo.com"
                className={inputCls}
                required
              />
            </div>

            {/* 4. Fecha de expedición (bloqueada, automática) */}
            <div>
              <label className={labelCls} htmlFor="issueDate">
                4. Fecha de expedición (automática)
              </label>
              <input
                id="issueDate"
                value={isNew ? now : initial.issueDateLabel}
                readOnly
                tabIndex={-1}
                className={
                  inputCls +
                  " cursor-not-allowed select-none bg-[var(--surface-bg)] text-blue-600 dark:text-blue-400 font-mono font-bold pointer-events-none opacity-90"
                }
                aria-readonly
              />
            </div>

            {/* 5. Fecha de expiración (sugerencia 15 días + calendario desplegable) */}
            <div>
              <label className={labelCls} htmlFor="dueDate">
                5. Fecha de expiración (15 días por defecto)
              </label>
              <div className="relative flex items-center">
                <input
                  id="dueDate"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  placeholder={expiryFromDays(validityDays || 15)}
                  className={inputCls + " pr-9 font-medium"}
                />
                <input
                  type="date"
                  value={longToDateInput(dueDate)}
                  onChange={(e) => {
                    if (e.target.value) setDueDate(dateInputToLong(e.target.value));
                  }}
                  className="absolute right-2 h-7 w-7 opacity-0 cursor-pointer"
                  title="Abrir calendario para seleccionar fecha de expiración"
                />
                <Calendar className="pointer-events-none absolute right-3 h-4 w-4 text-[var(--text-muted)]" />
              </div>
            </div>

            {/* 6. Identificador de cliente (bloqueado, inmodificable) */}
            <div>
              <label className={labelCls} htmlFor="clientCode">
                6. Identificador del cliente (automático)
              </label>
              <input
                id="clientCode"
                value={clientCode || initial.clientCode || (isNew ? "Se genera automáticamente al guardar" : "—")}
                readOnly
                tabIndex={-1}
                className={
                  inputCls +
                  " cursor-not-allowed select-none bg-[var(--surface-bg)] font-mono text-blue-600 dark:text-blue-400 font-bold pointer-events-none opacity-90"
                }
                aria-readonly
              />
            </div>

            {/* 7. Tipo de evento */}
            <div>
              <label className={labelCls} htmlFor="eventType">
                7. Tipo de evento
              </label>
              <select
                id="eventType"
                value={eventType}
                onChange={(e) => setEventType(e.target.value)}
                className={inputCls}
              >
                <option value="">Sin especificar</option>
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {/* 8. Fecha del evento (con calendario integrado) */}
            <div>
              <label className={labelCls} htmlFor="eventDate">
                8. Fecha del evento * <span className="text-emerald-600 dark:text-emerald-400 font-bold">(Obligatorio)</span>
              </label>
              <div className="relative flex items-center">
                <input
                  id="eventDate"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  placeholder="Ej: 19 de diciembre 2026"
                  className={inputCls + " pr-9 font-medium"}
                  required
                />
                <input
                  type="date"
                  value={longToDateInput(eventDate)}
                  onChange={(e) => {
                    if (e.target.value) setEventDate(dateInputToLong(e.target.value));
                  }}
                  className="absolute right-2 h-7 w-7 opacity-0 cursor-pointer"
                  title="Abrir calendario para seleccionar fecha del evento"
                />
                <Calendar className="pointer-events-none absolute right-3 h-4 w-4 text-[var(--text-muted)]" />
              </div>
            </div>

            {/* 9. Lugar del evento */}
            <div>
              <label className={labelCls} htmlFor="venue">
                9. Lugar del evento * <span className="text-emerald-600 dark:text-emerald-400 font-bold">(Obligatorio)</span>
              </label>
              <input
                id="venue"
                value={venue}
                onChange={(e) => setVenue(e.target.value)}
                placeholder="Ej: Casa Volcán, Cartagena"
                className={inputCls}
                required
              />
            </div>
          </div>
        </section>

        {/* ── Ítems de la propuesta ── */}
        <ItemsEditor
          title="Ítems de la propuesta"
          hint="Elige la categoría y luego el ítem del inventario. La descripción y el precio unitario se cargan automáticamente."
          list={items}
          setList={setItems}
          inventory={inventory}
          ivaRate={ivaRate}
        />

        {/* ── Adicionales sugeridos (con IVA del 19% ya integrado) ── */}
        <ItemsEditor
          title="Adicionales"
          hint="Servicios y complementos sugeridos. Los precios registrados tienen el IVA del 19% ya incluido en moneda colombiana (COP)."
          list={extras}
          setList={setExtras}
          inventory={inventory}
          ivaRate={ivaRate}
          accent
          isExtras
        />

        {/* ── Términos y notas ── */}
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] shadow-2xs">
          <div className="border-b border-[var(--border-subtle)] px-4 py-3">
            <h2 className="font-display text-lg font-bold text-[var(--text-main)]">Términos y condiciones</h2>
            <p className="text-xs text-[var(--text-muted)]">Un término por línea. Se prellenan desde Configuración.</p>
          </div>
          <div className="grid gap-4 p-4 lg:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="terms">
                Términos y condiciones (uno por línea)
              </label>
              <textarea
                id="terms"
                value={terms}
                onChange={(e) => setTerms(e.target.value)}
                rows={6}
                className={inputCls + " resize-y"}
              />
            </div>
            <div>
              <label className={labelCls} htmlFor="notes">
                Notas internas de producción (no salen en el PDF)
              </label>
              <textarea
                id="notes"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={6}
                placeholder="Acuerdos con el cliente, logística especial, recordatorios..."
                className={inputCls + " resize-y"}
              />
            </div>
          </div>
        </section>

        {/* ── Estado y Totales con botón de guardar en verde ── */}
        <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] shadow-2xs">
          <div className="grid gap-4 p-4 lg:grid-cols-[240px_1fr] lg:items-center">
            <div>
              <label className={labelCls} htmlFor="status">
                Estado de la cotización
              </label>
              <select
                id="status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
                className={inputCls}
              >
                {QUOTE_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}
                  </option>
                ))}
              </select>
              <p className="mt-1 text-[10px] text-[var(--text-muted)]">
                Por defecto inicia en «Borrador» y se actualiza al ser enviada o aprobada.
              </p>
            </div>

            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4 shadow-2xs">
              <div className="grid gap-3 text-center sm:grid-cols-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)] font-semibold">Subtotal ítems</p>
                  <p className="mt-1 text-sm font-bold tabular-nums text-[var(--text-main)] font-mono">
                    {cop(itemsTotals.subtotal)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)] font-semibold">IVA ({ivaRate}%)</p>
                  <p className="mt-1 text-sm font-bold tabular-nums text-[var(--text-main)] font-mono">
                    {cop(itemsTotals.iva)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)] font-semibold">
                    Adicionales (IVA inc.)
                  </p>
                  <p className="mt-1 text-sm font-bold tabular-nums text-[var(--text-main)] font-mono">
                    {cop(extrasTotals.total)}
                  </p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-blue-600 dark:text-blue-400 font-bold">Total propuesta</p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-blue-600 dark:text-blue-400 font-mono">
                    {cop(itemsTotals.total + extrasTotals.total)}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="flex justify-end border-t border-[var(--border-subtle)] px-4 py-3">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-bold text-white shadow-md shadow-emerald-950/20 transition hover:bg-emerald-500 active:scale-[0.98] disabled:opacity-60 cursor-pointer"
            >
              {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
              <span>{saving ? "Guardando…" : isNew ? "Crear cotización" : "Guardar cambios"}</span>
            </button>
          </div>
        </section>
      </div>
    </form>
  );
}
