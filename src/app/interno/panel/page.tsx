import Link from "next/link";
import { Plus, Upload, Building2 } from "lucide-react";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/interno-auth";
import { PanelTopbar } from "@/components/interno/panel-topbar";
import { QuotesTable } from "@/components/interno/quotes-table";
import { RecentActivity } from "@/components/interno/recent-activity";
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

  const tokenParam = sp?.s ? `&s=${encodeURIComponent(sp.s)}` : "";
  const tokenParamSolo = sp?.s ? `?s=${encodeURIComponent(sp.s)}` : "";

  return (
    <>
      <PanelTopbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[var(--text-main)] sm:text-3xl">Panel de cotizaciones</h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {quotes.length === 0
                ? "Gestiona las propuestas de servicio de la empresa."
                : `${quotes.length} ${quotes.length === 1 ? "cotización" : "cotizaciones"} registradas en la base de datos.`}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Botón principal de NUEVA COTIZACIÓN con máximo protagonismo (de primero) */}
            <Link
              href={`/interno/panel/nueva${tokenParamSolo}`}
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] px-5 py-2.5 text-xs sm:text-sm font-bold tracking-wider text-black shadow-md shadow-[var(--gold)]/25 transition-all hover:scale-[1.02] hover:brightness-110 cursor-pointer"
            >
              <Plus className="h-4 w-4 stroke-[3]" aria-hidden /> NUEVA COTIZACIÓN
            </Link>

            {/* Cargar equipos / inventario como acción secundaria */}
            <Link
              href={`/interno/panel/config?tab=carga_masiva${tokenParam}`}
              className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-3.5 py-2.5 text-xs sm:text-sm font-medium text-[var(--text-main)] transition hover:border-[var(--gold)] hover:text-[var(--gold)]"
            >
              <Upload className="h-4 w-4" aria-hidden /> Cargar equipos / inventario
            </Link>
          </div>
        </div>

        {/* Widget de Actividad Reciente */}
        <RecentActivity quotes={quotes} ivaRate={settings.ivaRate} sessionToken={sp?.s} />

        {/* Tabla de cotizaciones */}
        <QuotesTable quotes={quotes} ivaRate={settings.ivaRate} />
      </main>
    </>
  );
}
