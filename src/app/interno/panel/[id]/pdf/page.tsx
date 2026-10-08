import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/interno-auth";
import { PrintButton } from "@/components/interno/print-button";
import { cop, parseItems, quoteTotals, rowSubtotal, todayLong, SIGNATURE, type QuoteItem } from "@/lib/quote";

export const dynamic = "force-dynamic";

/** Agrupa filas consecutivas por categoría (celda fusionada, como el PDF original). */
function withCategorySpans(items: QuoteItem[]): { item: QuoteItem; catSpan: number | null }[] {
  const out: { item: QuoteItem; catSpan: number | null }[] = [];
  let i = 0;
  while (i < items.length) {
    const cat = items[i].category.trim();
    if (!cat) {
      out.push({ item: items[i], catSpan: null });
      i++;
      continue;
    }
    let span = 1;
    let j = i + 1;
    while (j < items.length && items[j].category.trim() === "") {
      span++;
      j++;
    }
    out.push({ item: items[i], catSpan: span });
    for (let k = i + 1; k < j; k++) out.push({ item: items[k], catSpan: null });
    i = j;
  }
  return out;
}

/** Tabla de ítems con columnas Ítem/Descripción/Cantidad/Valor/IVA/Total. */
function ItemsTable({
  rows,
  label,
  totals,
}: {
  rows: { item: QuoteItem; catSpan: number | null }[];
  label: "items" | "extras";
  totals: { subtotal: number; iva: number };
}) {
  const td = "border border-[#333] px-1.5 py-[5px] align-middle";
  const tdNum = `${td} text-right tabular-nums`;
  return (
    <table className="w-full border-collapse text-[10.5px] leading-snug">
      <thead>
        <tr>
          <th className={`${td} bg-[#ececec] text-center font-semibold`}>Ítem</th>
          <th className={`${td} bg-[#ececec] text-center font-semibold`}>Descripción</th>
          <th className={`${td} bg-[#ececec] text-center font-semibold`}>Cantidad</th>
          <th className={`${td} bg-[#ececec] text-center font-semibold`}>Valor unitario</th>
          <th className={`${td} bg-[#ececec] text-center font-semibold`}>Sub total</th>
          <th className={`${td} bg-[#ececec] text-center font-semibold`}>IVA 19%</th>
          <th className={`${td} bg-[#ececec] text-center font-semibold`}>Valor Total</th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ item, catSpan }, idx) => (
          <tr key={idx}>
            {catSpan !== null && (
              <td className={`${td} bg-[#f5f5f5] text-center font-medium`} rowSpan={catSpan}>
                {item.category}
              </td>
            )}
            <td className={td}>{item.description}</td>
            <td className={`${tdNum} w-14`}>{item.qty}</td>
            <td className={`${tdNum} w-24`}>{cop(item.unitPrice)}</td>
            <td className={`${tdNum} w-24`}>{cop(rowSubtotal(item))}</td>
            <td className={`${tdNum} w-20`}>{cop(Math.round(rowSubtotal(item) * 0.19))}</td>
            <td className={`${tdNum} w-24 font-medium`}>{cop(Math.round(rowSubtotal(item) * 1.19))}</td>
          </tr>
        ))}
        <tr>
          <td colSpan={5} className={td} />
          <td className={`${td} bg-[#ececec] text-right font-bold`}>{label === "extras" ? "SUB TOTAL ADIC." : "SUB TOTAL"}</td>
          <td className={`${tdNum} bg-[#ececec] font-bold`}>{cop(totals.subtotal)}</td>
        </tr>
        <tr>
          <td colSpan={5} className={td} />
          <td className={`${td} bg-[#ececec] text-right font-bold`}>IVA 19%</td>
          <td className={`${tdNum} bg-[#ececec] font-bold`}>{cop(totals.iva)}</td>
        </tr>
        {label === "items" && (
          <tr>
            <td colSpan={5} className={td} />
            <td className={`${td} bg-[#ececec] text-right font-bold`}>TOTAL</td>
            <td className={`${tdNum} bg-[#ececec] text-[13px] font-bold`}>{cop(totals.subtotal + totals.iva)}</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}

/** Pie de firma con los datos del gerente. */
function SheetFooter() {
  return (
    <div className="mt-auto pt-6">
      <div className="flex items-center justify-center gap-3 border-t border-[#ddd] pt-4">
        <Image src="/images/logo-e.png" alt="ENIGMA Producciones" width={52} height={52} className="invert grayscale" />
        <div className="text-center text-[10.5px] leading-relaxed text-[#222]">
          <p className="text-[12px] font-bold">{SIGNATURE.name}</p>
          <p>{SIGNATURE.role}</p>
          <p className="text-[#1a4b8c] underline">{SIGNATURE.email}</p>
          <p>{SIGNATURE.phones}</p>
          <p>{SIGNATURE.city}</p>
          <p>{SIGNATURE.website}</p>
        </div>
      </div>
    </div>
  );
}

export default async function QuotePdfPage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession();
  const { id } = await params;

  const quote = await db.quote.findUnique({ where: { id } }).catch(() => null);
  if (!quote) notFound();

  const items = parseItems(quote.items);
  const extras = parseItems(quote.extras);
  const t1 = quoteTotals(items);
  const t2 = quoteTotals(extras);
  const terms = (quote.terms ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
  const itemRows = withCategorySpans(items);
  const extraRows = withCategorySpans(extras);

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
            Cotización #{String(quote.number).padStart(3, "0")} · {quote.clientName} · destino: «Guardar como PDF»
          </span>
          <PrintButton />
        </div>
      </div>

      {/* Hoja 1: propuesta */}
      <div className="min-h-screen bg-[#3a3a3a] px-2 py-6 print:min-h-0 print:bg-white print:p-0">
        <style>{`
          @page { size: A4 portrait; margin: 0; }
          @media print {
            html, body { background: #fff !important; }
            * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
          }
        `}</style>

        <div
          className="sheet relative mx-auto flex w-[210mm] max-w-full flex-col bg-white px-[16mm] py-[14mm] text-[#111] shadow-[0_10px_40px_rgba(0,0,0,0.5)] print:shadow-none"
          style={{ minHeight: "297mm", fontFamily: "var(--font-body), sans-serif" }}
        >
          {/* Marca de agua */}
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden print:block" aria-hidden>
            <Image
              src="/images/logo-e.png"
              alt=""
              width={620}
              height={620}
              className="opacity-[0.10] invert grayscale"
              style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}
            />
          </div>

          {/* Encabezado */}
          <div className="relative text-right">
            <Image src="/images/logo-e.png" alt="ENIGMA Producciones" width={64} height={64} className="ml-auto invert grayscale" />
            <p className="mt-1 text-[13px] italic text-[#333]">{quote.serviceName}</p>
          </div>

          <div className="relative mt-4 text-[12.5px] leading-relaxed">
            <p>Cartagena, {todayLong()}</p>
            <p className="mt-3">Cordial saludo</p>
            <p className="mt-3">Señor:</p>
            <p className="mt-1 font-medium">{quote.clientName}</p>
            <p className="mt-3">Reciba nuestro cordial saludo deseándole el mayor de los éxitos en su evento.</p>
          </div>

          {/* Título */}
          <div className="relative mt-5 text-center">
            <h1 className="text-[17px] font-bold tracking-wide">PROPUESTA DE SERVICIO</h1>
            <p className="text-[14px] font-bold">Fecha de evento: {quote.eventDate}</p>
            <p className="text-[14px] font-bold">{quote.venue}</p>
          </div>

          {/* Tabla principal */}
          <div className="relative mt-4">
            <ItemsTable rows={itemRows} label="items" totals={t1} />
          </div>

          {/* Adicionales */}
          {extraRows.length > 0 && (
            <div className="relative mt-4">
              <div className="inline-block bg-[#ffe94a] px-3 py-1 text-[12px] font-bold">Adicionales</div>
              <div className="mt-1.5">
                <ItemsTable rows={extraRows} label="extras" totals={t2} />
              </div>
            </div>
          )}

          <SheetFooter />
        </div>

        {/* Hoja 2: términos */}
        <div
          className="sheet sheet-2 relative mx-auto mt-6 flex w-[210mm] max-w-full flex-col bg-white px-[16mm] py-[14mm] text-[#111] shadow-[0_10px_40px_rgba(0,0,0,0.5)] print:mt-0 print:shadow-none"
          style={{ minHeight: "297mm", fontFamily: "var(--font-body), sans-serif" }}
        >
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden" aria-hidden>
            <Image
              src="/images/logo-e.png"
              alt=""
              width={560}
              height={560}
              className="opacity-[0.10] invert grayscale"
              style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)" }}
            />
            <p
              className="whitespace-nowrap text-[40px] font-bold tracking-[0.12em] text-[#d9d9d9]"
              style={{ position: "absolute", bottom: "48mm" }}
            >
              ENIGMA PRODUCCIONES
            </p>
          </div>

          <div className="relative">
            <Image src="/images/logo-e.png" alt="ENIGMA Producciones" width={56} height={56} className="ml-auto invert grayscale" />
            <p className="mt-1 text-right text-[13px] italic text-[#333]">{quote.serviceName}</p>
          </div>

          <div className="relative mt-8">
            <h2 className="text-[15px] font-bold">Términos y condiciones</h2>
            <ul className="mt-4 list-disc space-y-2.5 pl-6 text-[12.5px] leading-relaxed">
              {terms.map((term, i) => (
                <li key={i}>{term}</li>
              ))}
            </ul>
          </div>

          <SheetFooter />
        </div>
      </div>

      <style>{`
        @media print {
          .sheet { page-break-after: always; }
          .sheet:last-of-type { page-break-after: auto; }
        }
      `}</style>
    </>
  );
}
