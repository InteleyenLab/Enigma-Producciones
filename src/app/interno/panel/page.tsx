import { db } from "@/lib/db";
import { requireSession } from "@/lib/interno-auth";
import { PanelTopbar } from "@/components/interno/panel-topbar";
import { QuotesTable } from "@/components/interno/quotes-table";
import type { QuoteRow } from "@/components/interno/quote-row";

export const dynamic = "force-dynamic";

export default async function PanelPage() {
  await requireSession();

  let quotes: QuoteRow[] = [];
  try {
    const rows = await db.quote.findMany({ orderBy: [{ number: "desc" }] });
    quotes = rows.map((q) => ({
      ...q,
      createdAt: q.createdAt.toISOString(),
      updatedAt: q.updatedAt.toISOString(),
    }));
  } catch (e) {
    console.error("Panel: error cargando cotizaciones", e);
  }

  return (
    <>
      <PanelTopbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#f4efe4] sm:text-3xl">Cotizaciones</h1>
            <p className="mt-1 text-sm text-[#f4efe4]/50">
              {quotes.length === 0
                ? "Gestiona las propuestas de servicio de la empresa."
                : `${quotes.length} ${quotes.length === 1 ? "cotización" : "cotizaciones"} registradas.`}
            </p>
          </div>
        </div>
        <QuotesTable quotes={quotes} />
      </main>
    </>
  );
}
