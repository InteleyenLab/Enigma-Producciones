import { db } from "@/lib/db";
import { requireSession } from "@/lib/interno-auth";
import { CrmPipeline } from "@/components/interno/crm-pipeline";
import { loadSettings } from "@/lib/interno-settings";
import { loadCrmRecordsMap } from "@/lib/crm-service";

export const dynamic = "force-dynamic";

export default async function CrmPage({
  searchParams,
}: {
  searchParams?: Promise<{ s?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  await requireSession(sp?.s);

  const [quotes, clients, settings, crmRecords] = await Promise.all([
    db.quote.findMany({ orderBy: [{ createdAt: "desc" }] }).catch(() => []),
    db.client.findMany({ orderBy: [{ updatedAt: "desc" }] }).catch(() => []),
    loadSettings(),
    loadCrmRecordsMap(),
  ]);

  const serializedQuotes = quotes.map((q) => ({
    id: q.id,
    number: q.number,
    clientCode: q.clientCode,
    clientName: q.clientName,
    clientPhone: q.clientPhone,
    eventType: q.eventType,
    eventDate: q.eventDate,
    venue: q.venue,
    status: q.status,
    items: q.items,
    extras: q.extras,
    createdAt: q.createdAt.toISOString(),
    dueDate: q.dueDate,
  }));

  const serializedClients = clients.map((c) => ({
    id: c.id,
    code: c.code,
    name: c.name,
    phone: c.phone,
    email: c.email,
    createdAt: c.createdAt.toISOString(),
  }));

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
              CRM Profesional & Pipeline de Clientes
            </h1>
            <span className="rounded-full bg-blue-600/12 border border-blue-500/30 px-2.5 py-0.5 text-xs font-bold text-[var(--primary,#1d4ed8)]">
              Estilo EspoCRM
            </span>
          </div>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Pipeline visual interactivo por etapas con transiciones fluidas, historial de interacciones con el cliente y recordatorios comerciales.
          </p>
        </div>
      </div>

      <CrmPipeline
        quotes={serializedQuotes}
        clients={serializedClients}
        initialCrmRecords={crmRecords}
        ivaRate={settings.ivaRate}
        sessionToken={sp?.s}
      />
    </main>
  );
}
