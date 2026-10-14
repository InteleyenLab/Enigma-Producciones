"use client";

// Editor de cotizaciones v1.0:
// · Cliente y evento con 9 datos (identificador de cliente automático, expedición en vivo, expiración)
// · Ítems con categorías desplegables en cascada desde el inventario de la empresa
// · Adicionales (hoja 2 del PDF) · Términos · Totales con IVA discriminado

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { ArrowLeft, Plus, Trash2, Loader2, Save, FileText, Keyboard, ListChecks, RotateCcw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { authFetch, withInternalSession } from "@/lib/interno-client";
import {
  cop,
  quoteTotals,
  rowSubtotal,
  bogotaNowLong,
  expiryFromDays,
  quoteNumberLabel,
  INVENTORY_CATEGORIES,
  EVENT_TYPES,
  QUOTE_STATUSES,
  categoryLabel,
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
  issueDateLabel: string; // expedición guardada (solo edición)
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

function toRows(items: QuoteItem[]): Row[] {
  const rows = items.map((it) => ({ ...it, free: !it.categoryKey }));
  return rows.length ? rows : [emptyRow()];
}

function onlyDigits(v: string): number {
  const n = parseInt(v.replace(/[^\d]/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
}

const inputCls =
  "w-full rounded-md border border-[var(--line)] bg-[#0f0d09] px-3 py-2 text-sm text-[#f4efe4] placeholder:text-[#f4efe4]/25 outline-none focus:border-[var(--gold)] focus:ring-1 focus:ring-[var(--gold)]/40 transition";
const labelCls = "mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#f4efe4]/50";

/* Grid de columnas compartido por encabezado y filas. minmax(0, Nfr) permite
   que las columnas encojan bajo su contenido mínimo y evita desbordes en
   pantallas xl angostas (1280–1350 px). */
const ROW_COLS =
  "xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1.5fr)_58px_minmax(0,1.7fr)_minmax(0,1fr)_minmax(0,1fr)_36px]";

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
  setRow(list, setList, i, {
    itemName: inv.name,
    description: inv.description || "",
    unitPrice: inv.unitPrice > 0 ? inv.unitPrice : 0,
    free: false,
  });
}

// ── Editor de filas (ítems o adicionales) ──
// IMPORTANTE: este componente vive FUERA de QuoteEditor. Si se define dentro,
// React lo remonta en cada render (cada tecla) y el cursor "se sale" de los
// campos de escritura (descripción, cantidad, valor unitario) tras el primer
// carácter. Fuera del componente, el árbol se conserva y el foco se mantiene.
function ItemsEditor({
  title,
  hint,
  list,
  setList,
  inventory,
  ivaRate,
  accent,
}: {
  title: string;
  hint: string;
  list: Row[];
  setList: (v: Row[]) => void;
  inventory: InventoryEntry[];
  ivaRate: number;
  accent?: boolean;
}) {
    return (
      <section className={`rounded-xl border ${accent ? "border-[var(--gold)]/40" : "border-[var(--line)]"} bg-[var(--card)]`}>
        <div className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3">
          <div>
            <h2 className={`font-serif text-lg font-semibold ${accent ? "text-[var(--gold)]" : "text-[#f4efe4]"}`}>{title}</h2>
            <p className="text-xs text-[#f4efe4]/40">{hint}</p>
          </div>
          <button
            type="button"
            onClick={() => setList([...list, emptyRow()])}
            className="flex shrink-0 items-center gap-1 rounded-md border border-[var(--line)] px-3 py-1.5 text-xs text-[#f4efe4]/80 transition hover:border-[var(--gold)]/60 hover:text-[var(--gold)]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden /> Agregar fila
          </button>
        </div>

        <div className="divide-y divide-[var(--line)]/50">
          {/* Encabezado escritorio */}
          <div className={`hidden gap-2 px-4 py-2 text-[10px] uppercase tracking-[0.14em] text-[#f4efe4]/40 xl:grid ${ROW_COLS}`}>
            <span>Categoría</span>
            <span>Ítem</span>
            <span className="text-right">Cant.</span>
            <span>Descripción</span>
            <span className="text-right">V. unitario</span>
            <span className="text-right">Subtotal</span>
            <span />
          </div>

          {list.map((it, i) => {
            const invOptions = inventory.filter((x) => x.category === it.categoryKey && x.active);
            const activeCount = invOptions.length;
            return (
              <div
                key={i}
                className={`grid gap-2 px-4 py-3 xl:items-start ${ROW_COLS}`}
              >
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
                      <option key={c.key} value={c.key}>{c.label}</option>
                    ))}
                  </select>
                </div>

                {/* Ítem (desplegable dependiente, o libre) */}
                <div>
                  <span className={labelCls + " xl:sr-only"}>Ítem</span>
                  {it.free || (it.categoryKey && activeCount === 0 && it.itemName) ? (
                    <div className="flex items-center gap-1.5">
                      <input
                        value={it.itemName}
                        onChange={(e) => setRow(list, setList, i, { itemName: e.target.value })}
                        placeholder="Escribe el ítem"
                        className={inputCls}
                        aria-label={`Ítem de la fila ${i + 1}`}
                      />
                      <button
                        type="button"
                        onClick={() => setRow(list, setList, i, { free: false, itemName: "", description: "", unitPrice: 0 })}
                        className="shrink-0 rounded-md border border-[var(--line)] p-2 text-[#f4efe4]/50 transition hover:text-[var(--gold)]"
                        title="Volver a la lista del inventario"
                        aria-label="Volver a la lista del inventario"
                      >
                        <RotateCcw className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <select
                      value=""
                      onChange={(e) => changeItem(list, setList, i, e.target.value, inventory)}
                      className={inputCls}
                      disabled={!it.categoryKey}
                      aria-label={`Ítem de la fila ${i + 1}`}
                    >
                      <option value="">
                        {!it.categoryKey ? "Elige una categoría…" : activeCount ? "— Selecciona un ítem —" : "Sin ítems en esta categoría"}
                      </option>
                      {invOptions.map((inv) => (
                        <option key={inv.id} value={inv.id}>{inv.name}</option>
                      ))}
                      <option value="__free__">Otro… (escribir a mano)</option>
                    </select>
                  )}
                  {it.itemName && (
                    <p className="mt-1 truncate text-[11px] text-[#f4efe4]/45" title={it.itemName}>
                      <ListChecks className="mr-1 inline h-3 w-3 text-[var(--gold)]/60" aria-hidden />
                      {it.free ? "ítem libre: " : ""}
                      {it.itemName}
                    </p>
                  )}
                </div>

                {/* Cantidad */}
                <div>
                  <span className={labelCls + " xl:sr-only"}>Cantidad</span>
                  <input
                    type="number"
                    min={1}
                    max={9999}
                    value={it.qty || ""}
                    onChange={(e) => setRow(list, setList, i, { qty: parseInt(e.target.value, 10) || 0 })}
                    placeholder="1"
                    className={inputCls + " text-right"}
                    aria-label={`Cantidad de la fila ${i + 1}`}
                  />
                </div>

                {/* Descripción */}
                <div>
                  <span className={labelCls + " xl:sr-only"}>Descripción</span>
                  <textarea
                    value={it.description}
                    onChange={(e) => setRow(list, setList, i, { description: e.target.value })}
                    placeholder="Detalle que aparecerá en la propuesta"
                    rows={2}
                    className={inputCls + " min-h-[38px] resize-y"}
                    aria-label={`Descripción de la fila ${i + 1}`}
                  />
                </div>

                {/* Valor unitario */}
                <div>
                  <span className={labelCls + " xl:sr-only"}>V. unitario</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={it.unitPrice ? String(it.unitPrice) : ""}
                    onChange={(e) => setRow(list, setList, i, { unitPrice: onlyDigits(e.target.value) })}
                    placeholder="0"
                    className={inputCls + " text-right tabular-nums"}
                    aria-label={`Valor unitario de la fila ${i + 1}`}
                  />
                </div>

                {/* Subtotal */}
                <div className="text-right text-sm font-medium tabular-nums text-[#f4efe4]/85 xl:pt-2.5">
                  <span className={labelCls + " xl:sr-only"}>Subtotal</span>
                  {cop(rowSubtotal(it))}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => removeRow(list, setList, i)}
                    className="rounded-md p-2 text-[#f4efe4]/40 transition hover:bg-red-500/10 hover:text-red-400"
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

        <div className="flex items-center justify-end gap-6 border-t border-[var(--line)] bg-[#0f0d09]/60 px-4 py-2.5 text-sm">
          <span className="text-[#f4efe4]/50">Subtotal {title}:</span>
          <span className="font-semibold tabular-nums text-[#f4efe4]">{cop(quoteTotals(list, ivaRate).subtotal)}</span>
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

  // ── Cliente y evento ──
  const [clientName, setClientName] = useState(initial.clientName);
  const [clientPhone, setClientPhone] = useState(initial.clientPhone);
  const [clientEmail, setClientEmail] = useState(initial.clientEmail);
  const [eventType, setEventType] = useState(initial.eventType);
  const [eventDate, setEventDate] = useState(initial.eventDate);
  const [venue, setVenue] = useState(initial.venue);
  const [dueDate, setDueDate] = useState(initial.dueDate || expiryFromDays(validityDays));

  // ── Expedición en tiempo real (hora Colombia) ──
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
  const [status, setStatus] = useState(initial.status);
  const [saving, setSaving] = useState(false);

  const itemsTotals = useMemo(() => quoteTotals(items, ivaRate), [items, ivaRate]);
  const extrasTotals = useMemo(() => quoteTotals(extras, ivaRate), [extras, ivaRate]);

  async function save(e?: React.FormEvent) {
    e?.preventDefault();
    if (!clientName.trim() || !eventDate.trim() || !venue.trim()) {
      toast({ title: "Faltan datos", description: "Completa cliente, fecha del evento y lugar.", variant: "destructive" });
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
      clientName,
      clientPhone,
      clientEmail,
      eventType,
      eventDate,
      venue,
      dueDate,
      items: cleaned(items),
      extras: cleaned(extras),
      terms,
      notes,
      status,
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
        title: isNew ? "Cotización creada" : "Cotización guardada",
        description: `${quoteNumberLabel(d.quote.number)} · ${clientName}`,
      });
      if (isNew) router.replace(withInternalSession(`/interno/panel/${d.quote.id}`));
      else router.refresh();
    } catch {
      toast({ title: "Error de conexión", description: "No se pudo guardar. Intenta de nuevo.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="space-y-6">
      {/* Barra superior */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href={withInternalSession("/interno/panel")}
          className="flex items-center gap-1.5 text-sm text-[#f4efe4]/60 transition hover:text-[var(--gold)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Volver al panel
        </Link>
        <div className="flex items-center gap-2">
          {initial.id && (
            <a
              href={withInternalSession(`/interno/panel/${initial.id}/pdf`)}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-md border border-[var(--gold)]/50 px-3.5 py-2 text-sm text-[var(--gold)] transition hover:bg-[var(--gold)]/10"
            >
              <FileText className="h-4 w-4" aria-hidden /> Ver PDF
            </a>
          )}
          <button
            type="submit"
            disabled={saving}
            className="flex items-center gap-1.5 rounded-md bg-[var(--gold)] px-4 py-2 text-sm font-semibold text-[#0b0a08] transition hover:bg-[var(--gold-light)] disabled:opacity-60"
          >
            {saving ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Save className="h-4 w-4" aria-hidden />}
            {saving ? "Guardando…" : isNew ? "Crear cotización" : "Guardar cambios"}
          </button>
        </div>
      </div>

      <div className="grid gap-6">
        {/* ── Cliente y evento (9 datos) ── */}
        <section className="rounded-xl border border-[var(--line)] bg-[var(--card)]">
          <div className="border-b border-[var(--line)] px-4 py-3">
            <h2 className="font-serif text-lg font-semibold text-[#f4efe4]">Cliente y evento</h2>
            <p className="text-xs text-[#f4efe4]/40">
              Datos del cliente y de la validez de la cotización. La expedición se marca en vivo, hora de Colombia.
            </p>
          </div>
          <div className="grid gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className={labelCls} htmlFor="clientName">1. Nombre del cliente *</label>
              <input id="clientName" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Nombre completo" className={inputCls} required />
            </div>
            <div>
              <label className={labelCls} htmlFor="clientPhone">2. Teléfono o WhatsApp</label>
              <input id="clientPhone" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="320 535 1642" className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="clientEmail">9. Correo del cliente</label>
              <input id="clientEmail" type="email" value={clientEmail} onChange={(e) => setClientEmail(e.target.value)} placeholder="cliente@correo.com" className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="issueDate">3. Fecha de expedición (automática)</label>
              <input id="issueDate" value={isNew ? now : initial.issueDateLabel} readOnly className={inputCls + " cursor-default text-[var(--gold)]/90"} aria-readonly />
              {isNew && (
                <p className="mt-1 flex items-center gap-1 text-[10px] text-[#f4efe4]/35">
                  <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" aria-hidden />
                  En vivo · hora Colombia — se fija al crear la cotización
                </p>
              )}
            </div>
            <div>
              <label className={labelCls} htmlFor="dueDate">4. Fecha de expiración</label>
              <input id="dueDate" value={dueDate} onChange={(e) => setDueDate(e.target.value)} placeholder={expiryFromDays(validityDays)} className={inputCls} />
              <p className="mt-1 text-[10px] text-[#f4efe4]/35">Sugerida automáticamente ({validityDays} días) — editable</p>
            </div>
            <div>
              <label className={labelCls} htmlFor="clientCode">8. Identificador del cliente (automático)</label>
              <input
                id="clientCode"
                value={initial.clientCode || (isNew ? "Se genera al guardar" : "—")}
                readOnly
                className={inputCls + " cursor-default font-mono text-[var(--gold)]/90"}
                aria-readonly
              />
              <p className="mt-1 flex items-center gap-1 text-[10px] text-[#f4efe4]/35">
                <Keyboard className="inline h-3 w-3" aria-hidden /> Mismo teléfono = mismo código de cliente
              </p>
            </div>
            <div>
              <label className={labelCls} htmlFor="eventType">5. Tipo de evento</label>
              <select id="eventType" value={eventType} onChange={(e) => setEventType(e.target.value)} className={inputCls}>
                <option value="">Sin especificar</option>
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls} htmlFor="eventDate">6. Fecha del evento *</label>
              <input id="eventDate" value={eventDate} onChange={(e) => setEventDate(e.target.value)} placeholder="19 de diciembre 2026" className={inputCls} required />
            </div>
            <div>
              <label className={labelCls} htmlFor="venue">7. Lugar del evento *</label>
              <input id="venue" value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Casa Volcán, Punta Canoa" className={inputCls} required />
            </div>
          </div>
        </section>

        {/* ── Ítems de la propuesta (hoja 1) ── */}
        <ItemsEditor
          title="Ítems de la propuesta"
          hint="Elige la categoría y luego el ítem del inventario; la descripción y el precio se sugieren automáticamente."
          list={items}
          setList={setItems}
          inventory={inventory}
          ivaRate={ivaRate}
        />

        {/* ── Adicionales sugeridos (tabla aparte en la hoja única) ── */}
        <ItemsEditor
          title="Adicionales"
          hint="Salen en el PDF como «Adicionales sugeridos», en su propia tabla después del total: no suman al total ni llevan IVA."
          list={extras}
          setList={setExtras}
          inventory={inventory}
          ivaRate={ivaRate}
          accent
        />

        {/* ── Términos y notas ── */}
        <section className="rounded-xl border border-[var(--line)] bg-[var(--card)]">
          <div className="border-b border-[var(--line)] px-4 py-3">
            <h2 className="font-serif text-lg font-semibold text-[#f4efe4]">Términos y condiciones</h2>
            <p className="text-xs text-[#f4efe4]/40">Un término por línea. Se prellenan desde Configuración.</p>
          </div>
          <div className="grid gap-4 p-4 lg:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="terms">Términos (uno por línea)</label>
              <textarea id="terms" value={terms} onChange={(e) => setTerms(e.target.value)} rows={6} className={inputCls + " resize-y"} />
            </div>
            <div>
              <label className={labelCls} htmlFor="notes">Notas internas (no salen en el PDF)</label>
              <textarea id="notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={6} placeholder="Acuerdos, recordatorios, pendientes…" className={inputCls + " resize-y"} />
            </div>
          </div>
        </section>

        {/* ── Estado + totales ── */}
        <section className="rounded-xl border border-[var(--line)] bg-[var(--card)]">
          <div className="grid gap-4 p-4 lg:grid-cols-[220px_1fr] lg:items-center">
            <div>
              <label className={labelCls} htmlFor="status">Estado</label>
              <select id="status" value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
                {QUOTE_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div className="rounded-lg border border-[var(--gold)]/30 bg-[#0f0d09] p-4">
              <div className="grid gap-3 text-center sm:grid-cols-4">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#f4efe4]/45">Subtotal ítems</p>
                  <p className="mt-1 text-sm font-medium tabular-nums text-[#f4efe4]/85">{cop(itemsTotals.subtotal)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#f4efe4]/45">IVA {ivaRate}%</p>
                  <p className="mt-1 text-sm font-medium tabular-nums text-[#f4efe4]/85">{cop(itemsTotals.iva + extrasTotals.iva)}</p>
                  <p className="text-[10px] text-[#f4efe4]/35">ítems {cop(itemsTotals.iva)} + adic. {cop(extrasTotals.iva)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#f4efe4]/45">Subtotal adicionales</p>
                  <p className="mt-1 text-sm font-medium tabular-nums text-[#f4efe4]/85">{cop(extrasTotals.subtotal)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[var(--gold)]">Total general</p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-[var(--gold)]">{cop(itemsTotals.total + extrasTotals.total)}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </form>
  );
}
