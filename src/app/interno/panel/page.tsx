import Link from "next/link";
import { LayoutDashboard, FileText, Users } from "lucide-react";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/interno-auth";
import { PanelTopbar } from "@/components/interno/panel-topbar";
import { QuotesTable } from "@/components/interno/quotes-table";
import { RecentActivity } from "@/components/interno/recent-activity";
import { ClientsTable, type ClientEntry } from "@/components/interno/clients-table";
import type { QuoteRow } from "@/components/interno/quote-row";
import { loadSettings } from "@/lib/interno-settings";

export const dynamic = "force-dynamic";

export default async function PanelPage({
  searchParams,
}: {
  searchParams?: Promise<{ s?: string; tab?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  await requireSession(sp?.s);

  const activeTab = sp?.tab === "cotizaciones" || sp?.tab === "clientes" ? sp.tab : "dashboard";

  const [rows, clientRows, settings] = await Promise.all([
    db.quote.findMany({ orderBy: [{ number: "desc" }] }).catch(() => []),
    db.client.findMany({ orderBy: [{ updatedAt: "desc" }] }).catch(() => []),
    loadSettings(),
  ]);

  const quotes: QuoteRow[] = rows.map((q) => ({
    ...q,
    createdAt: q.createdAt.toISOString(),
    updatedAt: q.updatedAt.toISOString(),
  }));

  const clients: ClientEntry[] = clientRows.map((c) => ({
    ...c,
    createdAt: c.createdAt.toISOString(),
  }));

  const tokenParam = sp?.s ? `&s=${encodeURIComponent(sp.s)}` : "";

  return (
    <>
      <PanelTopbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl font-bold text-[var(--text-main)] sm:text-3xl">
              Panel de cotizaciones
            </h1>
            <p className="mt-1 text-sm text-[var(--text-muted)]">
              {quotes.length === 0
                ? "Gestiona las propuestas de servicio y clientes de la empresa."
                : `${quotes.length} ${quotes.length === 1 ? "cotización" : "cotizaciones"} y ${clients.length} ${clients.length === 1 ? "cliente" : "clientes"} en la base de datos.`}
            </p>
          </div>

          {/* Selector de pestañas para acceder directamente a Dashboard, Cotizaciones o Clientes */}
          <div className="flex items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-1 text-xs shadow-sm">
            <Link
              href={`/interno/panel?tab=dashboard${tokenParam}`}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-semibold transition ${
                activeTab === "dashboard"
                  ? "bg-[#c9a227] text-black shadow-sm"
                  : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              <span>Dashboard</span>
            </Link>

            <Link
              href={`/interno/panel?tab=cotizaciones${tokenParam}`}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-semibold transition ${
                activeTab === "cotizaciones"
                  ? "bg-[#c9a227] text-black shadow-sm"
                  : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Cotizaciones ({quotes.length})</span>
            </Link>

            <Link
              href={`/interno/panel?tab=clientes${tokenParam}`}
              className={`flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 font-semibold transition ${
                activeTab === "clientes"
                  ? "bg-[#c9a227] text-black shadow-sm"
                  : "text-[var(--text-muted)] hover:text-[var(--text-main)]"
              }`}
            >
              <Users className="h-3.5 w-3.5" />
              <span>Clientes ({clients.length})</span>
            </Link>
          </div>
        </div>

        {/* Vista dinámica según la pestaña activa */}
        {activeTab === "dashboard" && (
          <div className="space-y-8">
            {/* Widget de Métricas y Actividad Reciente */}
            <RecentActivity quotes={quotes} ivaRate={settings.ivaRate} sessionToken={sp?.s} />

            {/* Acceso rápido a Cotizaciones */}
            <div>
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-bold text-[var(--text-main)]">Cotizaciones recientes</h2>
                <Link
                  href={`/interno/panel?tab=cotizaciones${tokenParam}`}
                  className="text-xs font-semibold text-[var(--gold)] hover:underline"
                >
                  Ver todas ({quotes.length}) →
                </Link>
              </div>
              <QuotesTable quotes={quotes} ivaRate={settings.ivaRate} />
            </div>
          </div>
        )}

        {activeTab === "cotizaciones" && (
          <div className="space-y-4">
            <QuotesTable quotes={quotes} ivaRate={settings.ivaRate} />
          </div>
        )}

        {activeTab === "clientes" && (
          <div className="space-y-4">
            <ClientsTable clients={clients} sessionToken={sp?.s} />
          </div>
        )}
      </main>
    </>
  );
}
