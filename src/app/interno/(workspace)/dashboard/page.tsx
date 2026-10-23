import { db } from "@/lib/db";
import { requireSession } from "@/lib/interno-auth";
import { QuotesTable } from "@/components/interno/quotes-table";
import { RecentActivity } from "@/components/interno/recent-activity";
import { ClientsTable, type ClientEntry } from "@/components/interno/clients-table";
import type { QuoteRow } from "@/components/interno/quote-row";
import { loadSettings } from "@/lib/interno-settings";
import { loadQuoteAuthorsMap } from "@/lib/quote-authors";
import { ensureInventory2026Seeded } from "@/lib/inventory-service";

export const dynamic = "force-dynamic";

export default async function DashboardPage({
  searchParams,
}: {
  searchParams?: Promise<{ s?: string; tab?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  await requireSession(sp?.s);

  // Asegurar que la limpieza de descripciones y el seed 2026 estén aplicados
  await ensureInventory2026Seeded();

  const activeTab =
    sp?.tab === "cotizaciones" || sp?.tab === "clientes" ? sp.tab : "dashboard";

  const [rows, clientRows, settings, authorsMap] = await Promise.all([
    db.quote.findMany({ orderBy: [{ number: "desc" }] }).catch(() => []),
    db.client.findMany({ orderBy: [{ updatedAt: "desc" }] }).catch(() => []),
    loadSettings(),
    loadQuoteAuthorsMap(),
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

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
            {activeTab === "dashboard"
              ? "Panel Estadístico de Dirección & Analítica"
              : activeTab === "cotizaciones"
              ? "Gestión de Cotizaciones"
              : "Gestión Corporativa de Clientes & Cuentas"}
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            {activeTab === "clientes"
              ? "Directorio centralizado de clientes, historial de propuestas técnicas y control de relaciones comerciales."
              : quotes.length === 0
              ? "Gestiona las propuestas de servicio, clientes y métricas de la empresa."
              : `${quotes.length} ${
                  quotes.length === 1 ? "cotización" : "cotizaciones"
                } y ${clients.length} ${
                  clients.length === 1 ? "cliente" : "clientes"
                } registrados en el sistema.`}
          </p>
        </div>
      </div>

      {/* Vista dinámica según la pestaña activa */}
      {activeTab === "dashboard" && (
        <div className="space-y-6">
          <RecentActivity
            quotes={quotes}
            authorsMap={authorsMap}
            ivaRate={settings.ivaRate}
            sessionToken={sp?.s}
          />
        </div>
      )}

      {activeTab === "cotizaciones" && (
        <div className="space-y-4">
          <QuotesTable
            quotes={quotes}
            authorsMap={authorsMap}
            ivaRate={settings.ivaRate}
          />
        </div>
      )}

      {activeTab === "clientes" && (
        <div className="space-y-4">
          <ClientsTable
            clients={clients}
            quotes={quotes}
            ivaRate={settings.ivaRate}
            sessionToken={sp?.s}
          />
        </div>
      )}
    </main>
  );
}
