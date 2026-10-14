// Página del PDF (/interno/panel/[id]/pdf) — previsualización y centro de descarga.
// · Renderiza la HOJA ÚNICA tamaño OFICIO (216 × 356 mm) — QuoteSheet v2.3 en
//   escala de grises: la MISMA hoja que usa la versión interactiva del cliente
//   (/cotizacion/<token>). Sustituye a la antigua plantilla v1.0 de 2 hojas A4.
// · Variante por defecto «full»: todas las descripciones salen COMPLETAS en el
//   PDF (legible en WhatsApp, iPhone, Chrome, Acrobat…). Con ?layers=1 se
//   previsualiza la variante interactiva por capas OCG (solo Adobe Acrobat).
// · Barra de acciones (solo pantalla, no sale en el PDF):
//     – Descargar PDF → GET /interno/panel/[id]/download (archivo real con el
//       nombre «Cliente · Cotización #N.pdf»; requiere Chromium en el servidor).
//     – versión interactiva → el mismo archivo con capas OCG (experimental).
//     – Copiar enlace del cliente → /cotizacion/<token> (enlace secreto).
//     – Imprimir → window.print(): respaldo universal (Guardar como PDF usa el
//       título de la pestaña como nombre sugerido del archivo).

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Inter, Poppins } from "next/font/google";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/interno-auth";
import { loadSettings } from "@/lib/interno-settings";
import { QuoteSheet } from "@/components/interno/quote-sheet";
import { DownloadButton, DownloadLayersLink } from "@/components/interno/download-button";
import { CopyLinkButton } from "@/components/interno/copy-link-button";
import { PrintButton } from "@/components/interno/print-button";
import { quoteNumberLabel } from "@/lib/quote";
import { ensureShareToken, originFromHeaders } from "@/lib/share";

const poppins = Poppins({
  variable: "--font-pop",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-int",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const dynamic = "force-dynamic";

// Título de la pestaña = nombre del PDF guardado por el navegador al imprimir
// (p. ej. «Jesus del rio moreno · Cotización #1586.pdf»), sin necesidad de Chromium.
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  try {
    const q = await db.quote.findUnique({ where: { id }, select: { clientName: true, number: true } });
    if (q) return { title: `${q.clientName} · Cotización #${q.number}` };
  } catch {
    /* cae al título por defecto */
  }
  return { title: "ENIGMA · Cotización" };
}

export default async function QuotePdfPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ layers?: string; s?: string }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  await requireSession(sp.s);

  const [quote, settings] = await Promise.all([
    db.quote.findUnique({ where: { id } }).catch(() => null),
    loadSettings(),
  ]);
  if (!quote) notFound();

  // «full» (texto completo universal) es el modo POR DEFECTO; «layers» es la
  // variante interactiva experimental y hay que pedirla explícitamente.
  const variant = sp.layers === "1" ? "layers" : "full";
  const token = await ensureShareToken(quote);
  const origin = await originFromHeaders();

  return (
    <>
      {/* Barra de acciones (solo pantalla, no sale en el PDF) */}
      <div className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-[var(--line)] bg-[#0b0a08] px-4 py-3 print:hidden">
        <Link
          href={sp.s ? `/interno/panel/${quote.id}?s=${encodeURIComponent(sp.s)}` : `/interno/panel/${quote.id}`}
          className="flex items-center gap-1.5 text-sm text-[#f4efe4]/70 transition hover:text-[var(--gold)]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Volver a editar
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <span className="mr-1 hidden text-xs text-[#f4efe4]/45 lg:inline">
            Cotización {quoteNumberLabel(quote.number)} · {quote.clientName}
          </span>
          <CopyLinkButton url={`${origin}/cotizacion/${token}`} />
          <DownloadLayersLink href={`/interno/panel/${quote.id}/download?mode=layers`} />
          <PrintButton />
          <DownloadButton href={`/interno/panel/${quote.id}/download`} />
        </div>
      </div>

      <style>{`
        @page { size: 216mm 356mm; margin: 0; }
        .font-pop { font-family: var(--font-pop), ui-sans-serif, sans-serif; }
      `}</style>
      <style>{`
        @media print {
          html, body { background: #fff !important; }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>

      <div className={`${poppins.variable} ${inter.variable} flex min-h-screen justify-center bg-[#3a3a3a] px-2 py-6 print:min-h-0 print:bg-white print:p-0`}>
        {/* ════ HOJA ÚNICA — OFICIO 216 × 356 mm (idéntica a la del cliente) ════ */}
        <QuoteSheet quote={quote} settings={settings} variant={variant} />
      </div>
    </>
  );
}
