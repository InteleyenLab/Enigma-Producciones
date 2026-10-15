// Hoja de cotización compartida (v2.3 — ESCALA DE GRISES) — UNA SOLA HOJA
// tamaño oficio (21.6 × 35.6 cm). Paleta: SOLO negro, gris y blanco (sin dorados).
// El logo es el protagonista (tamaño grande) y el título «Cotización» va
// discreto. La usan el PDF (/interno/panel/[id]/pdf) y la versión
// interactiva del cliente (/cotizacion/<token>).
//
// PDF interactivo (variante «layers»): cada descripción larga RESERVA su alto
// completo y el post-proceso (scripts/expand_pdf.py) activa/desactiva la capa
// OCG con «mostrar más...» / «mostrar menos» — la expansión ocurre dentro del
// propio cuadro de la celda, sin enlaces ni secciones al pie.

import { Globe, Mail, Phone } from "lucide-react";
import Image from "next/image";
import { ProposalTable } from "./proposal-table";
import type { SheetVariant } from "./description-cell";
import {
  cop,
  parseItems,
  quoteTotals,
  quoteNumberLabel,
  type CotizadorSettings,
} from "@/lib/quote";
import { formatClientName } from "@/lib/client-utils";

/** Forma mínima de la cotización (Prisma.Quote) que necesita la hoja. */
export type QuoteSheetData = {
  number: number;
  clientName: string;
  clientEmail: string | null;
  clientPhone: string | null;
  clientCode: string | null;
  eventType: string | null;
  eventDate: string;
  venue: string;
  issueDate: string;
  dueDate: string | null;
  items: string;
  extras: string;
  terms: string | null;
};

export function QuoteSheet({
  quote,
  settings,
  variant = "layers",
}: {
  quote: QuoteSheetData;
  settings: CotizadorSettings;
  /** Modo de impresión: «layers» (PDF interactivo por capas OCG) o «full»
   *  (texto completo siempre visible, universal). */
  variant?: SheetVariant;
}) {
  const items = parseItems(quote.items);
  const extras = parseItems(quote.extras);
  const terms = (quote.terms ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
  const ivaRate = settings.ivaRate;
  const co = settings.company;

  // Resumen SOLO de la propuesta (los adicionales NO entran en la suma:
  // van en su propia tabla, sin IVA, entre el total y las condiciones).
  const t = quoteTotals(items, ivaRate);

  return (
    <div
      className="sheet relative mx-auto flex w-[216mm] max-w-full flex-col bg-white px-[14mm] pb-[24mm] pt-[12mm] text-[#111] shadow-[0_10px_40px_rgba(0,0,0,0.5)] print:shadow-none"
      style={{ minHeight: "356mm", fontFamily: "var(--font-int), ui-sans-serif, sans-serif" }}
    >
      {/* Barra inferior oscura con los contactos (escala de grises) */}
      <div className="absolute inset-x-0 bottom-0 flex h-[14mm] items-center justify-center gap-8 bg-[#1a1a1a] text-[9.5px] font-semibold text-white">
        <span className="inline-flex items-center gap-1.5">
          <Phone className="h-3 w-3" aria-hidden /> {co.phone}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Mail className="h-3 w-3" aria-hidden /> {co.email}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Globe className="h-3 w-3" aria-hidden /> {co.web}
        </span>
      </div>

      {/* Marca de agua sutil */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden" aria-hidden>
        <Image
          src="/images/logo-e.png"
          alt=""
          width={560}
          height={560}
          className="opacity-[0.04] invert grayscale"
          style={{ position: "absolute", top: "46%", left: "50%", transform: "translate(-50%, -50%)" }}
        />
      </div>

      {/* ── Encabezado: Logo + Empresa a la izquierda · Cotización No, fechas y ciudad a la derecha ── */}
      <div className="relative flex items-start justify-between gap-6">
        {/* Izquierda: Logo y nombre de la empresa (sin la palabra "Cotización") */}
        <div className="flex items-center gap-3.5">
          <Image
            src="/images/logo-e.png"
            alt={co.name || "ENIGMA Producciones"}
            width={72}
            height={72}
            className="invert grayscale"
            priority
          />
          <div>
            <p className="font-pop text-[19px] font-bold leading-tight tracking-[0.08em] text-[#111]">
              {co.name ? co.name.split(" ")[0].toUpperCase() : "ENIGMA"}
            </p>
            {co.name && co.name.split(" ").slice(1).join(" ") ? (
              <p className="font-pop text-[10px] font-medium uppercase tracking-[0.24em] text-[#595959]">
                {co.name.split(" ").slice(1).join(" ")}
              </p>
            ) : null}
          </div>
        </div>

        {/* Derecha: Cotización No, Fecha de expedición, Válida hasta, y ciudad/país debajo */}
        <div className="text-right text-[10.5px] leading-relaxed">
          <p id="pdf-calib" className="font-pop text-[16px] font-bold text-[#0b0a08]">
            Cotización No.{quoteNumberLabel(quote.number)}
          </p>
          <p className="text-[#333]">
            <span className="font-semibold text-[#0b0a08]">Fecha:</span> {quote.issueDate}
          </p>
          {quote.dueDate && (
            <p className="text-[#333]">
              <span className="font-semibold text-[#0b0a08]">Válida hasta:</span> {quote.dueDate}
            </p>
          )}
          <p className="mt-1 font-pop text-[9.5px] font-medium text-[#595959]">
            {co.city || "Cartagena – Colombia"}
          </p>
        </div>
      </div>

      {/* ── Cliente (izquierda) · Evento (derecha) ── */}
      <div className="relative mt-[5mm] flex items-start justify-between gap-8">
        <div className="text-[10.5px] leading-relaxed">
          <p className="font-pop text-[12px] font-bold text-[#0b0a08]">Cliente:</p>
          <p className="font-pop text-[16px] font-semibold text-[#0b0a08]">{formatClientName(quote.clientName)}</p>
          {quote.clientEmail && <p className="text-[#333]">{quote.clientEmail}</p>}
          {quote.clientPhone && <p className="text-[#333]">{quote.clientPhone}</p>}
          {quote.clientCode && (
            <p className="mt-0.5 text-[9px] uppercase tracking-[0.14em] text-[#595959]">
              Código cliente: <span className="font-semibold">{quote.clientCode}</span>
            </p>
          )}
        </div>

        <div className="text-right text-[10.5px] leading-relaxed">
          <p className="font-pop text-[12px] font-bold text-[#0b0a08]">
            Evento: {quote.eventType || "Producción de eventos"}
          </p>
          <p className="mt-0.5 text-[#333]">
            {quote.eventDate}
            {quote.eventDate && quote.venue ? " · " : ""}
            {quote.venue}
          </p>
        </div>
      </div>

      {/* ── Evento (equivalente al bloque «Servicio» del modelo) ── */}
      <div className="relative mt-[6mm]">
        <p className="font-pop text-[14px] font-bold text-[#0b0a08]">
          Evento: {quote.eventType || "Producción de eventos"}
        </p>
        <p className="mt-0.5 text-[10.5px] leading-snug text-[#333]">
          {quote.eventDate}
          {quote.eventDate && quote.venue ? " · " : ""}
          {quote.venue}
        </p>
      </div>

      <div className="relative mt-[4mm] h-[1.2px] w-full bg-gradient-to-r from-[#404040] via-[#a3a3a3]/60 to-transparent" />

      {/* ── Tabla principal: detalle de la propuesta ── */}
      <div className="relative mt-[4mm]">
        <p
          className="mb-2 text-[9px] font-bold uppercase tracking-[0.24em] text-[#404040]"
          style={{ fontFamily: "var(--font-pop), sans-serif" }}
        >
          Detalle de la propuesta
        </p>
        <ProposalTable items={items} emptyLabel="Sin ítems registrados." idPrefix="d" variant={variant} />
      </div>

      {/* ── Resumen de la propuesta: Subtotal · IVA · TOTAL (solo ítems) ── */}
      <div className="relative ml-auto mt-[5mm] w-[86mm]">
        <div className="flex items-center justify-between py-[5px] text-[11px]">
          <span className="text-[#555]">Subtotal</span>
          <span className="font-medium tabular-nums text-[#111]">{cop(t.subtotal)}</span>
        </div>
        <div className="flex items-center justify-between py-[5px] text-[11px]">
          <span className="text-[#555]">IVA ({ivaRate}%)</span>
          <span className="font-medium tabular-nums text-[#111]">{cop(t.iva)}</span>
        </div>
        <div className="mt-[2px] flex items-center justify-between rounded-[4px] bg-[#0b0a08] px-2.5 py-[8px]">
          <span
            className="text-[11px] font-bold uppercase tracking-[0.18em] text-white"
            style={{ fontFamily: "var(--font-pop), sans-serif" }}
          >
            Total
          </span>
          <span
            className="text-[16px] font-bold tabular-nums text-white"
            style={{ fontFamily: "var(--font-pop), sans-serif" }}
          >
            {cop(t.total)}
          </span>
        </div>
      </div>

      {/* ── Adicionales sugeridos: tabla APARTE entre el total y las condiciones,
              misma estructura, SIN IVA y sin sumatoria. No se imprime si no hay. ── */}
      {extras.length > 0 && (
        <div className="relative mt-[6mm]">
          <div className="mb-1 flex items-baseline justify-between gap-4">
            <p
              className="text-[9px] font-bold uppercase tracking-[0.24em] text-[#404040]"
              style={{ fontFamily: "var(--font-pop), sans-serif" }}
            >
              Adicionales sugeridos
            </p>
            <p className="text-[8.5px] font-medium text-[#555]">Precios en moneda colombiana (COP) · IVA (19%) incluido</p>
          </div>
          <p className="mb-2 max-w-[150mm] text-[9.5px] italic leading-snug text-[#555]">
            Complementos que nuestro equipo sugiere para tu tipo de evento: marcan la diferencia
            entre un buen evento y uno memorable. Agrégatelos a tiempo y asegura su disponibilidad
            para tu fecha.
          </p>
          <ProposalTable items={extras} emptyLabel="" idPrefix="x" variant={variant} />
        </div>
      )}

      {/* ── Condiciones (izquierda) · Validez y pago (derecha) ── */}
      <div className="relative mt-[7mm] grid grid-cols-[1.35fr_1fr] gap-8">
        <div>
          <p
            className="font-pop text-[14px] font-bold text-[#1a1a1a]"
          >
            Condiciones
          </p>
          <ul className="mt-1.5 space-y-1.5 text-[9.5px] leading-relaxed text-[#333]">
            {terms.map((term, i) => (
              <li key={i} className="flex gap-2">
                <span className="mt-[4px] h-[5px] w-[5px] shrink-0 rotate-45 bg-[#595959]" aria-hidden />
                <span>{term}</span>
              </li>
            ))}
            {extras.length > 0 && (
              <li className="flex gap-2">
                <span className="mt-[4px] h-[5px] w-[5px] shrink-0 rotate-45 bg-[#595959]" aria-hidden />
                <span>
                  Los <span className="font-semibold">adicionales sugeridos</span> se cotizan por
                  separado y <span className="font-semibold">no incluyen IVA</span>.
                </span>
              </li>
            )}
            {terms.length === 0 && !extras.length && (
              <li className="italic text-[#999]">Sin condiciones registradas.</li>
            )}
          </ul>
        </div>
        <div>
          <p className="font-pop text-[14px] font-bold text-[#1a1a1a]">Validez</p>
          <div className="mt-1.5 space-y-2 text-[9.5px] leading-snug text-[#333]">
            <div>
              <p className="font-semibold text-[#0b0a08]">Tiempo de validez</p>
              <p>{quote.dueDate || "—"}</p>
            </div>
            <div>
              <p className="font-semibold text-[#0b0a08]">Inicio del servicio</p>
              <p>Una vez confirmado el anticipo</p>
            </div>
            <div>
              <p className="font-semibold text-[#0b0a08]">Elaborada por</p>
              <p>
                {co.manager}
                <br />
                {co.role}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
