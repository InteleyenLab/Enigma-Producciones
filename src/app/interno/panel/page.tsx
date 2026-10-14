import Link from "next/link";
import { Plus, Upload, Building2 } from "lucide-react";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/interno-auth";
import { PanelTopbar } from "@/components/interno/panel-topbar";
import { QuotesTable } from "@/components/interno/quotes-table";
import type { QuoteRow } from "@/components/interno/quote-row";
import { loadSettings } from "@/lib/interno-settings";

export const dynamic = "force-dynamic";

export default async function PanelPage({
  searchParams,
}: {
  searchParams?: Promise<{ s?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  await requireSession(sp?.s);

  const [rows, settings] = await Promise.all([
    db.quote.findMany({ orderBy: [{ number: "desc" }] }).catch(() => []),
    loadSettings(),
  ]);
  const quotes: QuoteRow[] = rows.map((q) => ({
    ...q,
    createdAt: q.createdAt.toISOString(),
    updatedAt: q.updatedAt.toISOString(),
  }));

  return (
    <>
      <PanelTopbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-serif text-2xl font-semibold text-[#f4efe4] sm:text-3xl">Cotizaciones</h1>
            <p className="mt-1 text-sm text-[#f4efe4]/50">
              {quotes.length === 0
                ? "Gestiona las propuestas de servicio de la empresa."
                : `${quotes.length} ${quotes.length === 1 ? "cotización" : "cotizaciones"} registradas.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/interno/panel/config?tab=carga_masiva"
              className="flex items-center gap-1.5 rounded-md border border-[var(--gold)]/40 bg-[var(--gold)]/10 px-3 py-2 text-xs font-semibold text-[var(--gold)] transition hover:bg-[var(--gold)] hover:text-[#0b0a08]"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden /> Cargar equipos / inventario
            </Link>
            <Link
              href="/interno/panel/config?tab=general"
              className="flex items-center gap-1.5 rounded-md border border-[var(--line)] bg-[#16130e] px-3 py-2 text-xs font-medium text-[#f4efe4]/80 transition hover:border-[var(--gold)] hover:text-[var(--gold)]"
            >
              <Building2 className="h-3.5 w-3.5" aria-hidden /> Datos de empresa y PDF
            </Link>
            <Link
              href="/interno/panel/nueva"
              className="flex items-center gap-1.5 rounded-md bg-[var(--gold)] px-3.5 py-2 text-xs font-semibold text-[#0b0a08] transition hover:bg-[var(--gold-light)]"
            >
              <Plus className="h-4 w-4" aria-hidden /> Nueva cotización
            </Link>
          </div>
        </div>
        <QuotesTable quotes={quotes} ivaRate={settings.ivaRate} />
      </main>
    </>
  );
}
