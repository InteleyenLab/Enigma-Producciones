import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/interno-auth";
import { loadSettings } from "@/lib/interno-settings";
import { QuoteSheet } from "@/components/interno/quote-sheet";
import { DownloadButton, DownloadLayersLink } from "@/components/interno/download-button";
import { CopyLinkButton } from "@/components/interno/copy-link-button";
import { PrintButton } from "@/components/interno/print-button";
import { quoteNumberLabel } from "@/lib/quote";
import { ensureShareToken, originFromHeaders } from "@/lib/share";

// Tipografías estándar y estables para el PDF (Poppins / Inter con fallbacks del sistema)
// Evita el crash del loader de next/font/google en entornos de build aislados sin red externa.

export const dynamic = "force-dynamic";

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
  searchParams: Promise<{ layers?: string; s?: string; autoPrint?: string }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  await requireSession(sp.s);

  const [quote, settings] = await Promise.all([
    db.quote.findUnique({ where: { id } }).catch(() => null),
    loadSettings(),
  ]);
  if (!quote) notFound();

  const variant = sp.layers === "1" ? "layers" : "full";
  const token = await ensureShareToken(quote);
  const origin = await originFromHeaders();

  return (
    <>
      {/* Barra de acciones (solo pantalla, no sale en el PDF) */}
      <div className="sticky top-0 z-50 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-slate-800 bg-[#0f172a] px-4 py-3 print:hidden">
        <Link
          href={sp.s ? `/interno/cotizaciones/${quote.id}?s=${encodeURIComponent(sp.s)}` : `/interno/cotizaciones/${quote.id}`}
          className="flex items-center gap-1.5 text-sm font-medium text-slate-300 transition hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden /> Volver al editor
        </Link>
        <div className="flex flex-wrap items-center justify-end gap-2">
          <span className="mr-1 hidden text-xs text-slate-400 lg:inline">
            Cotización {quoteNumberLabel(quote.number)} · {quote.clientName}
          </span>
          <CopyLinkButton url={`${origin}/cotizacion/${token}`} />
          <DownloadLayersLink href={`/interno/cotizaciones/${quote.id}/download?mode=layers`} />
          <PrintButton />
          <DownloadButton href={`/interno/cotizaciones/${quote.id}/download`} />
        </div>
      </div>

      <style>{`
        @page { size: 216mm 356mm; margin: 0; }
        :root {
          --font-pop: 'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          --font-int: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        }
        .font-pop { font-family: var(--font-pop), ui-sans-serif, sans-serif; }
      `}</style>
      <style>{`
        @media print {
          html, body { background: #fff !important; }
          * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        }
      `}</style>

      <div className="flex min-h-screen justify-center bg-[#3a3a3a] px-2 py-6 print:min-h-0 print:bg-white print:p-0" style={{ fontFamily: "var(--font-int), sans-serif" }}>
        {/* ════ HOJA ÚNICA — OFICIO 216 × 356 mm (idéntica a la del cliente) ════ */}
        <QuoteSheet quote={quote} settings={settings} variant={variant} />
      </div>

      {sp.autoPrint === "1" && (
        <script
          dangerouslySetInnerHTML={{
            __html: `if (typeof window !== 'undefined') { window.addEventListener('DOMContentLoaded', () => { setTimeout(() => window.print(), 400); }); }`,
          }}
        />
      )}
    </>
  );
}
