// Versión interactiva de la cotización PARA EL CLIENTE (/cotizacion/<token>).
// · Enlace secreto por cotización (token aleatorio); no requiere inicio de sesión.
// · Muestra la MISMA hoja del PDF, pero «mostrar más...» expande la descripción
//   de verdad; al imprimir, salta al «Detalle de las descripciones» del pie.
// · Barra superior con CTA de WhatsApp para responder de inmediato.
// · Aquí vivirán los links de los equipos (próxima iteración).

import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { cache } from "react";
import { MessageCircle } from "lucide-react";
import { db } from "@/lib/db";
import { loadSettings } from "@/lib/interno-settings";
import { QuoteSheet } from "@/components/interno/quote-sheet";
import { FitScale } from "@/components/share/fit-scale";
import { HashExpand } from "@/components/share/hash-expand";
import { quoteNumberLabel } from "@/lib/quote";
import { waLink } from "@/lib/site-config";

export const dynamic = "force-dynamic";

const getQuote = cache(async (token: string) => {
  return db.quote.findUnique({ where: { shareToken: token } }).catch(() => null);
});

export async function generateMetadata({ params }: { params: Promise<{ token: string }> }): Promise<Metadata> {
  const { token } = await params;
  const quote = await getQuote(token);
  if (!quote) return { title: "Cotización no disponible", robots: { index: false, follow: false } };
  return {
    title: `Cotización ${quoteNumberLabel(quote.number)} · ${quote.clientName} · ENIGMA Producciones`,
    robots: { index: false, follow: false },
  };
}

export default async function CotizacionClientePage({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const [quote, settings] = await Promise.all([getQuote(token), loadSettings()]);
  if (!quote) notFound();

  const msg = waLink(
    `Hola ENIGMA, soy ${quote.clientName}. Estoy revisando la cotización ${quoteNumberLabel(quote.number)} y quiero más información.`
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#3a3a3a]">
      <style>{`
        @page { size: 216mm 356mm; margin: 0; }
        .font-pop { font-family: var(--font-pop), ui-sans-serif, sans-serif; }
        .desc-flash { box-shadow: 0 0 0 3px rgba(201, 162, 39, 0.6); border-radius: 4px; transition: box-shadow 0.3s; }
      `}</style>

      {/* Barra superior (solo pantalla) */}
      <div className="sticky top-0 z-40 border-b border-black/30 bg-[#0b0a08]/95 px-4 py-3 backdrop-blur print:hidden">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Image src="/images/logo-e.png" alt="" width={30} height={30} className="invert grayscale" />
            <div className="leading-tight">
              <p className="text-[13px] font-bold tracking-[0.08em] text-[#f4efe4]">ENIGMA Producciones</p>
              <p className="text-[11px] text-[#f4efe4]/55">
                Cotización {quoteNumberLabel(quote.number)} · {quote.clientName}
              </p>
            </div>
          </div>
          <a
            href={msg}
            target="_blank"
            rel="noreferrer"
            className="flex items-center gap-1.5 rounded-md bg-[var(--gold)] px-3.5 py-2 text-sm font-semibold text-[#0b0a08] transition hover:bg-[var(--gold-light)]"
          >
            <MessageCircle className="h-4 w-4" aria-hidden /> Consultar por WhatsApp
          </a>
        </div>
      </div>

      {/* Pista para el cliente (solo pantalla) */}
      <p className="px-4 pt-4 text-center text-xs text-white/60 print:hidden">
        Toca <span className="font-semibold text-[#e3c25b]">«mostrar más...»</span> para ver la descripción
        completa de cada ítem.
      </p>

      {/* Hoja de cotización (idéntica al PDF) */}
      <div className="flex-1 px-1 py-5 print:p-0">
        <FitScale>
          <QuoteSheet quote={quote} settings={settings} variant="full" />
        </FitScale>
      </div>

      <HashExpand />
    </div>
  );
}
