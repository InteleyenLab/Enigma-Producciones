import { db } from "@/lib/db";
import { requireSession } from "@/lib/interno-auth";
import { NotificationsView } from "@/components/interno/notifications-view";
import { loadCrmRecordsMap } from "@/lib/crm-service";

export const dynamic = "force-dynamic";

export default async function NotificacionesPage({
  searchParams,
}: {
  searchParams?: Promise<{ s?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  await requireSession(sp?.s);

  const [quotes, clients, activeInventoryCount, crmRecords] = await Promise.all([
    db.quote
      .findMany({
        orderBy: [{ createdAt: "desc" }],
        select: {
          id: true,
          number: true,
          clientName: true,
          dueDate: true,
          status: true,
          createdAt: true,
        },
      })
      .catch(() => []),
    db.client
      .findMany({
        select: {
          id: true,
          code: true,
          name: true,
        },
      })
      .catch(() => []),
    db.inventoryItem
      .count({
        where: { active: true },
      })
      .catch(() => 0),
    loadCrmRecordsMap(),
  ]);

  const serializedQuotes = quotes.map((q) => ({
    ...q,
    createdAt: q.createdAt.toISOString(),
  }));

  const crmReminders = Object.values(crmRecords)
    .flatMap((r) => r.reminders || [])
    .filter((rem) => !rem.completed);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
              Centro de Notificaciones & Recordatorios CRM
            </h1>
            <span className="rounded-full bg-blue-600/12 border border-blue-500/30 px-2.5 py-0.5 text-xs font-bold text-[var(--primary,#1d4ed8)]">
              Operaciones en Vivo
            </span>
          </div>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Recordatorios comerciales agendados en el CRM, alertas de vencimiento de propuestas y estado del activador de inventario.
          </p>
        </div>
      </div>

      <NotificationsView
        quotes={serializedQuotes}
        clients={clients}
        crmReminders={crmReminders}
        activeInventoryCount={activeInventoryCount}
        sessionToken={sp?.s}
      />
    </main>
  );
}
