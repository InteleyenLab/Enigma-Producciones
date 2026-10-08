"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { ArrowLeft, Plus, Trash2, Loader2, Save, FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  cop,
  quoteTotals,
  rowSubtotal,
  DEFAULT_TERMS,
  CATEGORY_SUGGESTIONS,
  EVENT_TYPES,
  QUOTE_STATUSES,
  type QuoteItem,
} from "@/lib/quote";

export interface EditorInitial {
  id: string | null;
  number: number | null;
  clientName: string;
  clientPhone: string;
  eventType: string;
  eventDate: string;
  venue: string;
  serviceName: string;
  items: QuoteItem[];
  extras: QuoteItem[];
  terms: string;
  notes: string;
  status: string;
}

function emptyItem(): QuoteItem {
  return { category: "", description: "", qty: 1, unitPrice: 0 };
}

function onlyDigits(v: string): number {
  const n = parseInt(v.replace(/[^\d]/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
}

const inputCls =
  "w-full rounded-md border border-[var(--line)] bg-[#0f0d09] px-3 py-2 text-sm text-[#f4efe4] placeholder:text-[#f4efe4]/25 outline-none focus:border-[var(--gold)] focus:ring-1 focus:ring-[var(--gold)]/40 transition";
const labelCls = "mb-1.5 block text-[11px] font-medium uppercase tracking-[0.14em] text-[#f4efe4]/50";

export function QuoteEditor({ initial }: { initial: EditorInitial }) {
  const router = useRouter();
  const { toast } = useToast();
  const isNew = initial.id === null;

  const [clientName, setClientName] = useState(initial.clientName);
  const [clientPhone, setClientPhone] = useState(initial.clientPhone);
  const [eventType, setEventType] = useState(initial.eventType);
  const [eventDate, setEventDate] = useState(initial.eventDate);
  const [venue, setVenue] = useState(initial.venue);
  const [serviceName, setServiceName] = useState(initial.serviceName || "Sonido e Iluminación");
  const [items, setItems] = useState<QuoteItem[]>(initial.items.length ? initial.items : [emptyItem()]);
  const [extras, setExtras] = useState<QuoteItem[]>(initial.extras);
  const [terms, setTerms] = useState(initial.terms || DEFAULT_TERMS);
  const [notes, setNotes] = useState(initial.notes);
  const [status, setStatus] = useState(initial.status);
  const [saving, setSaving] = useState(false);
  const [savedId, setSavedId] = useState<string | null>(initial.id);

  const itemsTotals = useMemo(() => quoteTotals(items), [items]);
  const extrasTotals = useMemo(() => quoteTotals(extras), [extras]);
  const grand = itemsTotals.total + extrasTotals.total;

  function setRow(list: QuoteItem[], setList: (v: QuoteItem[]) => void, i: number, patch: Partial<QuoteItem>) {
    const next = [...list];
    next[i] = { ...next[i], ...patch };
    setList(next);
  }

  function removeRow(list: QuoteItem[], setList: (v: QuoteItem[]) => void, i: number) {
    const next = list.filter((_, idx) => idx !== i);
    setList(next.length ? next : [emptyItem()]);
  }

  async function save(e?: React.FormEvent) {
    e?.preventDefault();
    if (!clientName.trim() || !eventDate.trim() || !venue.trim()) {
      toast({ title: "Faltan datos", description: "Completa cliente, fecha del evento y lugar.", variant: "destructive" });
      return;
    }
    const cleaned = (list: QuoteItem[]) =>
      list
        .filter((it) => it.description.trim() || it.unitPrice > 0)
        .map((it) => ({
          category: it.category.trim(),
          description: it.description.trim(),
          qty: Math.max(1, Math.round(it.qty) || 1),
          unitPrice: Math.max(0, it.unitPrice),
        }));
    const payload = {
      clientName,
      clientPhone,
      eventType,
      eventDate,
      venue,
      serviceName,
      items: cleaned(items),
      extras: cleaned(extras),
      terms,
      notes,
      status,
    };
    setSaving(true);
    try {
      const r = await fetch(isNew ? "/api/interno/quotes" : `/api/interno/quotes/${initial.id}`, {
        method: isNew ? "POST" : "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) {
        toast({ title: "Error al guardar", description: d.error || "Intenta de nuevo.", variant: "destructive" });
        return;
      }
      const id = d.quote.id as string;
      setSavedId(id);
      toast({ title: isNew ? "Cotización creada" : "Cotización guardada", description: `#${String(d.quote.number).padStart(3, "0")} · ${clientName}` });
      if (isNew) router.replace(`/interno/panel/${id}`);
      else router.refresh();
    } catch {
      toast({ title: "Error de conexión", description: "No se pudo guardar. Intenta de nuevo.", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  function ItemsEditor({
    title,
    hint,
    list,
    setList,
    accent,
  }: {
    title: string;
    hint: string;
    list: QuoteItem[];
    setList: (v: QuoteItem[]) => void;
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
            onClick={() => setList([...list, emptyItem()])}
            className="flex shrink-0 items-center gap-1 rounded-md border border-[var(--line)] px-3 py-1.5 text-xs text-[#f4efe4]/80 transition hover:border-[var(--gold)]/60 hover:text-[var(--gold)]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden /> Agregar
          </button>
        </div>

        <div className="divide-y divide-[var(--line)]/50">
          {/* Encabezado escritorio */}
          <div className="hidden gap-2 px-4 py-2 text-[10px] uppercase tracking-[0.14em] text-[#f4efe4]/40 lg:grid lg:grid-cols-[1.1fr_2fr_70px_1.1fr_1fr_36px]">
            <span>Categoría</span>
            <span>Descripción</span>
            <span className="text-right">Cant.</span>
            <span className="text-right">V. unitario</span>
            <span className="text-right">Subtotal</span>
            <span />
          </div>
          {list.map((it, i) => (
            <div key={i} className="grid gap-2 px-4 py-3 lg:grid-cols-[1.1fr_2fr_70px_1.1fr_1fr_36px] lg:items-center">
              <div>
                <input
                  list="categorias-sugeridas"
                  value={it.category}
                  onChange={(e) => setRow(list, setList, i, { category: e.target.value })}
                  placeholder="Categoría"
                  className={inputCls}
                  aria-label={`Categoría del ítem ${i + 1}`}
                />
              </div>
              <div>
                <textarea
                  value={it.description}
                  onChange={(e) => setRow(list, setList, i, { description: e.target.value })}
                  placeholder="Descripción del servicio o equipo"
                  rows={2}
                  className={inputCls + " min-h-[38px] resize-y"}
                  aria-label={`Descripción del ítem ${i + 1}`}
                />
              </div>
              <div>
                <input
                  type="number"
                  min={1}
                  max={9999}
                  value={it.qty || ""}
                  onChange={(e) => setRow(list, setList, i, { qty: parseInt(e.target.value, 10) || 0 })}
                  placeholder="1"
                  className={inputCls + " text-right"}
                  aria-label={`Cantidad del ítem ${i + 1}`}
                />
              </div>
              <div>
                <input
                  type="text"
                  inputMode="numeric"
                  value={it.unitPrice ? String(it.unitPrice) : ""}
                  onChange={(e) => setRow(list, setList, i, { unitPrice: onlyDigits(e.target.value) })}
                  placeholder="0"
                  className={inputCls + " text-right tabular-nums"}
                  aria-label={`Valor unitario del ítem ${i + 1}`}
                />
              </div>
              <div className="text-right text-sm font-medium tabular-nums text-[#f4efe4]/85 lg:pr-1">
                {cop(rowSubtotal(it))}
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => removeRow(list, setList, i)}
                  className="rounded-md p-2 text-[#f4efe4]/40 transition hover:bg-red-500/10 hover:text-red-400"
                  aria-label={`Eliminar ítem ${i + 1}`}
                  title="Eliminar ítem"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
          <datalist id="categorias-sugeridas">
            {CATEGORY_SUGGESTIONS.map((c) => (
              <option key={c} value={c} />
            ))}
          </datalist>
        </div>

        <div className="flex items-center justify-end gap-6 border-t border-[var(--line)] bg-[#0f0d09]/60 px-4 py-2.5 text-sm">
          <span className="text-[#f4efe4]/50">Subtotal {title}:</span>
          <span className="font-semibold tabular-nums text-[#f4efe4]">{cop(quoteTotals(list).subtotal)}</span>
        </div>
      </section>
    );
  }

  return (
    <form onSubmit={save} className="space-y-6">
      {/* Barra superior */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/interno/panel"
          className="flex items-center gap-1.5 text-sm text-[#f4efe4]/60 transition hover:text-[var(--gold)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Volver al panel
        </Link>
        <div className="flex items-center gap-2">
          {savedId && (
            <a
              href={`/interno/panel/${savedId}/pdf`}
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
        {/* Datos del cliente y evento */}
        <section className="rounded-xl border border-[var(--line)] bg-[var(--card)]">
          <div className="border-b border-[var(--line)] px-4 py-3">
            <h2 className="font-serif text-lg font-semibold text-[#f4efe4]">Cliente y evento</h2>
            <p className="text-xs text-[#f4efe4]/40">Datos que aparecen en el encabezado de la propuesta.</p>
          </div>
          <div className="grid gap-4 p-4 sm:grid-cols-2">
            <div>
              <label className={labelCls} htmlFor="clientName">Nombre del cliente *</label>
              <input id="clientName" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="Jorge Ricardo" className={inputCls} required />
            </div>
            <div>
              <label className={labelCls} htmlFor="clientPhone">Teléfono / WhatsApp</label>
              <input id="clientPhone" value={clientPhone} onChange={(e) => setClientPhone(e.target.value)} placeholder="320 535 1642" className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="eventType">Tipo de evento</label>
              <select id="eventType" value={eventType} onChange={(e) => setEventType(e.target.value)} className={inputCls}>
                <option value="">Sin especificar</option>
                {EVENT_TYPES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls} htmlFor="serviceName">Servicio (encabezado del PDF)</label>
              <input id="serviceName" value={serviceName} onChange={(e) => setServiceName(e.target.value)} placeholder="Sonido e Iluminación" className={inputCls} />
            </div>
            <div>
              <label className={labelCls} htmlFor="eventDate">Fecha del evento *</label>
              <input id="eventDate" value={eventDate} onChange={(e) => setEventDate(e.target.value)} placeholder="19 de diciembre 2026" className={inputCls} required />
            </div>
            <div>
              <label className={labelCls} htmlFor="venue">Lugar del evento *</label>
              <input id="venue" value={venue} onChange={(e) => setVenue(e.target.value)} placeholder="Casa Volcán, Punta Canoa" className={inputCls} required />
            </div>
          </div>
        </section>

        {/* Ítems */}
        <ItemsEditor
          title="Ítems de la propuesta"
          hint="Escribe la categoría solo en la primera fila del grupo (se fusiona en el PDF, como en tus cotizaciones actuales)."
          list={items}
          setList={setItems}
        />

        {/* Adicionales */}
        <ItemsEditor
          title="Adicionales"
          hint="Servicios extra que se muestran en la sección amarilla del PDF."
          list={extras}
          setList={setExtras}
          accent
        />

        {/* Términos y notas */}
        <section className="rounded-xl border border-[var(--line)] bg-[var(--card)]">
          <div className="border-b border-[var(--line)] px-4 py-3">
            <h2 className="font-serif text-lg font-semibold text-[#f4efe4]">Términos y condiciones</h2>
            <p className="text-xs text-[#f4efe4]/40">Un término por línea. Aparecen como viñetas en la página 2 del PDF.</p>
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

        {/* Estado + totales */}
        <section className="rounded-xl border border-[var(--line)] bg-[var(--card)]">
          <div className="grid gap-4 p-4 sm:grid-cols-[220px_1fr] sm:items-center">
            <div>
              <label className={labelCls} htmlFor="status">Estado</label>
              <select id="status" value={status} onChange={(e) => setStatus(e.target.value)} className={inputCls}>
                {QUOTE_STATUSES.map((s) => (
                  <option key={s.value} value={s.value}>{s.label}</option>
                ))}
              </select>
            </div>
            <div className="rounded-lg border border-[var(--gold)]/30 bg-[#0f0d09] p-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#f4efe4]/45">Subtotal</p>
                  <p className="mt-1 text-sm font-medium tabular-nums text-[#f4efe4]/85">{cop(itemsTotals.subtotal + extrasTotals.subtotal)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[#f4efe4]/45">IVA 19%</p>
                  <p className="mt-1 text-sm font-medium tabular-nums text-[#f4efe4]/85">{cop(itemsTotals.iva + extrasTotals.iva)}</p>
                </div>
                <div>
                  <p className="text-[10px] uppercase tracking-[0.14em] text-[var(--gold)]">Total</p>
                  <p className="mt-1 text-lg font-bold tabular-nums text-[var(--gold)]">{cop(grand)}</p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </form>
  );
}
