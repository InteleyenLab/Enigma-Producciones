// Plantilla PDF v1.0 — diseño moderno ENIGMA (negro + dorado sobre hoja blanca).
// Hoja 1: cotización limpia (cliente, ítems, totales con IVA discriminado).
// Hoja 2: adicionales + términos y condiciones + firma.

import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/interno-auth";
import { loadSettings } from "@/lib/interno-settings";
import { PrintButton } from "@/components/interno/print-button";
import {
  cop,
  parseItems,
  quoteTotals,
  rowSubtotal,
  quoteNumberLabel,
  categoryLabel,
  type QuoteItem,
} from "@/lib/quote";

export const dynamic = "force-dynamic";

const td = "border-b border-[#e2d9c3] px-2 py-[7px] align-top";
const tdNum = `${td} text-right tabular-nums`;

/** Tabla de ítems con la estética nueva (encabezado negro, categoría en dorado). */
function ItemsTable({ items, ivaRate }: { items: QuoteItem[]; ivaRate: number }) {
  return (
    <table className="w-full border-collapse text-[10.5px] leading-snug">
      <thead>
        <tr>
          <th className="bg-[#0b0a08] px-2 py-2 text-left text-[9px] font-semibold uppercase tracking-[0.14em] text-[#e3c25b]">Categoría</th>
          <th className="bg-[#0b0a08] px-2 py-2 text-left text-[9px] font-semibold uppercase tracking-[0.14em] text-[#e3c25b]">Ítem</th>
          <th className="bg-[#0b0a08] px-2 py-2 text-center text-[9px] font-semibold uppercase tracking-[0.14em] text-[#e3c25b]">Cant.</th>
          <th className="bg-[#0b0a08] px-2 py-2 text-left text-[9px] font-semibold uppercase tracking-[0.14em] text-[#e3c25b]">Descripción</th>
          <th className="bg-[#0b0a08] px-2 py-2 text-right text-[9px] font-semibold uppercase tracking-[0.14em] text-[#e3c25b]">V. unitario</th>
          <th className="bg-[#0b0a08] px-2 py-2 text-right text-[9px] font-semibold uppercase tracking-[0.14em] text-[#e3c25b]">Subtotal</th>
        </tr>
      </thead>
      <tbody>
        {items.map((it, idx) => (
          <tr key={idx} className={idx % 2 ? "bg-[#faf7ef]" : ""}>
            <td className={`${td} w-[92px] text-[9.5px] font-semibold uppercase tracking-wide text-[#a8841c]`}>
              {it.categoryKey ? categoryLabel(it.categoryKey) : "Otros"}
            </td>
            <td className={`${td} font-medium text-[#111]`}>{it.itemName || "—"}</td>
            <td className={`${tdNum} w-10 text-center`}>{it.qty}</td>
            <td className={`${td} text-[#333]`}>{it.description || "—"}</td>
            <td className={`${tdNum} w-20`}>{cop(it.unitPrice)}</td>
            <td className={`${tdNum} w-24 font-semibold text-[#111]`}>{cop(rowSubtotal(it))}</td>
          </tr>
        ))}
        {items.length === 0 && (
          <tr>
            <td colSpan={6} className={`${td} text-center italic text-[#999]`}>Sin ítems registrados.</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

/** Bloque de totales con IVA discriminado. */
function TotalsBlock({
  items,
  ivaRate,
  grand,
}: {
  items: QuoteItem[];
  ivaRate: number;
  grand?: boolean;
}) {
  const t = quoteTotals(items, ivaRate);
  return (
    <table className="ml-auto w-[72mm] border-collapse text-[11px]">
      <tbody>
        <tr>
          <td className="px-2 py-1.5 text-right text-[#555]">Subtotal</td>
          <td className={`${tdNum} w-28 font-medium`}>{cop(t.subtotal)}</td>
        </tr>
        <tr>
          <td className="px-2 py-1.5 text-right text-[#555]">IVA {ivaRate}%</td>
          <td className={`${tdNum} font-medium`}>{cop(t.iva)}</td>
        </tr>
        <tr>
          <td className="bg-[#0b0a08] px-2 py-2 text-right font-bold uppercase tracking-wide text-[#e3c25b]">
            {grand ? "Total general" : "Total"}
          </td>
          <td className="bg-[#0b0a08] px-2 py-2 text-right text-[14px] font-bold tabular-nums text-white">
            {cop(t.total)}
          </td>
        </tr>
      </tbody>
    </table>
  );
}

/** Pie de página con los datos de la empresa. */
function PageFooter({ company, page }: { company: { phone: string; email: string; web: string; city: string }; page: number }) {
  return (
    <div className="mt-auto pt-4">
      <div className="h-[3px] w-full bg-gradient-to-r from-[#0b0a08] via-[#c9a227] to-[#0b0a08]" />
      <div className="flex items-center justify-between pt-2 text-[9px] text-[#555]">
        <span>
          {company.phone} · {company.email} · {company.web}
        </span>
        <span>
          {company.city} — Página {page}
        </span>
      </div>
    </div>
  );
}

// Título de la pestaña = nombre del PDF guardado por el navegador al imprimir
// (p. ej. «Carlos Puello · Cotización #1586.pdf»), sin necesidad de Chromium.
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const q = await db.quote.findUnique({ where: { id }, select: { clientName: true, number: true } });
    if (q) return { title: `${q.clientName} · Cotización #${q.number}` };
  } catch {
    /* cae al título por defecto */
  }
  return { title: "ENIGMA · Cotización" };
}

export default async function QuotePdfPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession();
  const { id } = await params;

  const [quote, settings] = await Promise.all([
    db.quote.findUnique({ where: { id } }).catch(() => null),
    loadSettings(),
  ]);
  if (!quote) notFound();

  const items = parseItems(quote.items);
  const extras = parseItems(quote.extras);
  const terms = (quote.terms ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
  const ivaRate = settings.ivaRate;
  const co = settings.company;

  return (
    <>
      {/* Barra de acciones (solo pantalla, no sale en el PDF) */}
      <div className="sticky top-0 z-50 flex items-center justify-between gap-3 border-b border-[var(--line)] bg-[#0b0a08] px-4 py-3 print:hidden">
        <Link
          href={`/interno/panel/${quote.id}`}
          className="flex items-center gap-1.5 text-sm text-[#f4efe4]/70 transition hover:text-[var(--gold)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Volver a editar
        </Link>
        <div className="flex items-center gap-2">
          <span className="hidden text-xs text-[#f4efe4]/45 sm:inline">
            Cotización {quoteNumberLabel(quote.number)} · {quote.clientName} · destino: «Guardar como PDF»
          </span>
          <PrintButton />
        </div>
      </div>

      <style>{`
        @page { size: A4 portrait; margin: 0; }
        @media print {
          html, body { background: #fff !important; }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          .sheet { page-break-after: always; }
          .sheet:last-of-type { page-break-after: auto; }
        }
      `}</style>

      <div className="min-h-screen bg-[#3a3a3a] px-2 py-6 print:min-h-0 print:bg-white print:p-0">
        {/* ════ HOJA 1 — COTIZACIÓN ════ */}
        <div
          className="sheet relative mx-auto flex w-[210mm] max-w-full flex-col bg-white px-[15mm] py-[12mm] text-[#111] shadow-[0_10px_40px_rgba(0,0,0,0.5)] print:shadow-none"
          style={{ minHeight: "297mm", fontFamily: "var(--font-body), sans-serif" }}
        >
          {/* Banda superior negra */}
          <div className="absolute inset-x-0 top-0 h-[9mm] bg-[#0b0a08]" />
          <div className="absolute inset-x-0 top-[9mm] h-[1.2mm] bg-gradient-to-r from-[#c9a227] via-[#e3c25b] to-[#c9a227]" />

          {/* Marca de agua */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden" aria-hidden>
            <Image
              src="/images/logo-e.png"
              alt=""
              width={600}
              height={600}
              className="opacity-[0.05] invert grayscale"
              style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}
            />
          </div>

          {/* Encabezado */}
          <div className="relative flex items-start justify-between gap-6 pt-[4mm]">
            <div className="flex items-center gap-3">
              <Image src="/images/logo-e.png" alt="ENIGMA Producciones" width={58} height={58} className="invert grayscale" />
              <div>
                <p className="font-serif text-[17px] font-semibold tracking-[0.2em] text-[#0b0a08]">ENIGMA</p>
                <p className="text-[8.5px] uppercase tracking-[0.32em] text-[#a8841c]">Producciones</p>
                <p className="mt-1 text-[9px] text-[#666]">Producción integral de eventos · {co.city}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[9px] uppercase tracking-[0.28em] text-[#777]">Cotización</p>
              <p className="font-serif text-[26px] font-bold leading-none text-[#c9a227]">{quoteNumberLabel(quote.number)}</p>
              <div className="mt-2 inline-block rounded-md border border-[#e2d9c3] bg-[#faf7ef] px-3 py-1.5 text-left text-[9px] leading-relaxed text-[#444]">
                <p><span className="font-semibold text-[#0b0a08]">Expedida:</span> {quote.issueDate}</p>
                {quote.dueDate && <p><span className="font-semibold text-[#0b0a08]">Expira:</span> {quote.dueDate}</p>}
                {quote.clientCode && <p><span className="font-semibold text-[#0b0a08]">Cliente:</span> <span className="font-mono">{quote.clientCode}</span></p>}
              </div>
            </div>
          </div>

          <div className="relative mt-[6mm] h-[1.5px] w-full bg-gradient-to-r from-[#0b0a08] via-[#c9a227]/70 to-transparent" />

          {/* Datos del cliente y evento */}
          <div className="relative mt-[6mm] rounded-lg border border-[#e2d9c3] bg-[#faf7ef] px-5 py-4">
            <p className="text-[8.5px] font-semibold uppercase tracking-[0.24em] text-[#a8841c]">Cliente y evento</p>
            <div className="mt-2 grid grid-cols-2 gap-x-8 gap-y-1.5 text-[11px]">
              <div>
                <p className="text-[16px] font-semibold text-[#0b0a08]">{quote.clientName}</p>
                {quote.clientPhone && <p className="text-[#444]">Tel: {quote.clientPhone}</p>}
                {quote.clientEmail && <p className="text-[#444]">{quote.clientEmail}</p>}
              </div>
              <div className="grid grid-cols-[92px_1fr] gap-y-1 text-[#333]">
                <span className="text-[#777]">Tipo de evento:</span>
                <span className="font-medium">{quote.eventType || "—"}</span>
                <span className="text-[#777]">Fecha del evento:</span>
                <span className="font-medium">{quote.eventDate}</span>
                <span className="text-[#777]">Lugar:</span>
                <span className="font-medium">{quote.venue}</span>
              </div>
            </div>
          </div>

          {/* Tabla de ítems */}
          <div className="relative mt-[7mm]">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#0b0a08]">
              Detalle de la propuesta
            </p>
            <ItemsTable items={items} ivaRate={ivaRate} />
          </div>

          {/* Totales (IVA discriminado) */}
          <div className="relative mt-[5mm]">
            <TotalsBlock items={items} ivaRate={ivaRate} />
          </div>

          {/* Nota de validez */}
          {quote.dueDate && (
            <p className="relative mt-[4mm] text-[9.5px] italic text-[#666]">
              Esta cotización es válida hasta el {quote.dueDate}. Los adicionales y las condiciones generales se detallan en la página 2.
            </p>
          )}

          <PageFooter company={co} page={1} />
        </div>

        {/* ════ HOJA 2 — ADICIONALES + TÉRMINOS ════ */}
        <div
          className="sheet relative mx-auto mt-6 flex w-[210mm] max-w-full flex-col bg-white px-[15mm] py-[12mm] text-[#111] shadow-[0_10px_40px_rgba(0,0,0,0.5)] print:mt-0 print:shadow-none"
          style={{ minHeight: "297mm", fontFamily: "var(--font-body), sans-serif" }}
        >
          <div className="absolute inset-x-0 top-0 h-[9mm] bg-[#0b0a08]" />
          <div className="absolute inset-x-0 top-[9mm] h-[1.2mm] bg-gradient-to-r from-[#c9a227] via-[#e3c25b] to-[#c9a227]" />

          {/* Marca de agua */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden" aria-hidden>
            <Image
              src="/images/logo-e.png"
              alt=""
              width={560}
              height={560}
              className="opacity-[0.05] invert grayscale"
              style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}
            />
            <p className="absolute bottom-[30mm] whitespace-nowrap font-serif text-[34px] font-bold tracking-[0.14em] text-[#e8e2d2]">
              ENIGMA PRODUCCIONES
            </p>
          </div>

          {/* Mini encabezado */}
          <div className="relative flex items-center justify-between pt-[3mm]">
            <div className="flex items-center gap-2">
              <Image src="/images/logo-e.png" alt="ENIGMA Producciones" width={40} height={40} className="invert grayscale" />
              <p className="font-serif text-[12px] font-semibold tracking-[0.2em] text-[#0b0a08]">
                ENIGMA <span className="text-[9px] text-[#a8841c]">· {quoteNumberLabel(quote.number)}</span>
              </p>
            </div>
            <p className="text-[10px] text-[#555]">{quote.clientName}</p>
          </div>

          {/* Adicionales */}
          <div className="relative mt-[9mm]">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#0b0a08]">Adicionales</p>
            <ItemsTable items={extras} ivaRate={ivaRate} />
            <div className="mt-3">
              <TotalsBlock items={extras} ivaRate={ivaRate} />
            </div>
          </div>

          {/* Términos y condiciones */}
          <div className="relative mt-[8mm]">
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-[#0b0a08]">Términos y condiciones</p>
            <ul className="space-y-2 text-[10.5px] leading-relaxed text-[#333]">
              {terms.map((term, i) => (
                <li key={i} className="flex gap-2">
                  <span className="mt-[5px] h-1.5 w-1.5 shrink-0 rotate-45 bg-[#c9a227]" aria-hidden />
                  <span>{term}</span>
                </li>
              ))}
              {terms.length === 0 && <li className="italic text-[#999]">Sin términos registrados.</li>}
            </ul>
          </div>

          {/* Firma */}
          <div className="relative mt-[10mm] flex items-end justify-between gap-8">
            <div className="text-[9.5px] leading-relaxed text-[#555]">
              <p className="text-[8.5px] font-semibold uppercase tracking-[0.22em] text-[#a8841c]">Contacto</p>
              <p className="mt-1">{co.phone}</p>
              <p>{co.email}</p>
              <p>{co.web}</p>
            </div>
            <div className="w-[70mm] text-center">
              <div className="mx-auto border-t border-[#999] pt-2">
                <p className="text-[11px] font-semibold text-[#0b0a08]">{co.manager}</p>
                <p className="text-[9.5px] text-[#555]">{co.role}</p>
              </div>
            </div>
          </div>

          <PageFooter company={co} page={2} />
        </div>
      </div>
    </>
  );
}
