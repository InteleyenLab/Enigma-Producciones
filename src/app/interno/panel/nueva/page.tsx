import { requireSession } from "@/lib/interno-auth";
import { QuoteEditor } from "@/components/interno/quote-editor";
import { db } from "@/lib/db";
import { loadSettings } from "@/lib/interno-settings";
import { getCleanInventoryForQuoter } from "@/lib/inventory-service";

export const dynamic = "force-dynamic";

export default async function NuevaQuotePage({
  searchParams,
}: {
  searchParams?: Promise<{ s?: string; client?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  await requireSession(sp?.s);

  let foundClient: { name: string; phone: string; email: string; code: string } | null = null;
  if (sp?.client) {
    foundClient = await db.client
      .findFirst({
        where: {
          OR: [{ name: sp.client }, { code: sp.client }],
        },
      })
      .catch(() => null);
  }

  const [inventoryRows, settings] = await Promise.all([
    getCleanInventoryForQuoter(),
    loadSettings(),
  ]);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <h1 className="font-display text-2xl font-bold text-[var(--text-main)] sm:text-3xl">
          Nueva cotización
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Se guardará con el consecutivo siguiente (serie oficial #1586+), con control automático de versiones (v1) y PDF tamaño Oficio al instante.
        </p>
      </div>
      <QuoteEditor
        initial={{
          id: null,
          number: null,
          clientCode: foundClient?.code || "",
          clientName: foundClient?.name || sp?.client || "",
          clientPhone: foundClient?.phone || "",
          clientEmail: foundClient?.email || "",
          eventType: "",
          eventDate: "",
          venue: "",
          issueDateLabel: "",
          dueDate: "",
          items: [],
          extras: [],
          terms: "",
          notes: "",
          status: "borrador",
        }}
        inventory={inventoryRows}
        ivaRate={settings.ivaRate}
        validityDays={settings.validityDays}
        termsDefault={settings.termsDefault}
      />
    </main>
  );
}
