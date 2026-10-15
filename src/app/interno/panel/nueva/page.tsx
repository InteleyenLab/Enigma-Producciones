import { requireSession } from "@/lib/interno-auth";
import { PanelTopbar } from "@/components/interno/panel-topbar";
import { QuoteEditor } from "@/components/interno/quote-editor";
import { db } from "@/lib/db";
import { loadSettings } from "@/lib/interno-settings";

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
    foundClient = await db.client.findFirst({
      where: {
        OR: [
          { name: sp.client },
          { code: sp.client },
        ],
      },
    }).catch(() => null);
  }

  const [inventoryRows, settings] = await Promise.all([
    db.inventoryItem.findMany({ where: { active: true }, orderBy: [{ category: "asc" }, { order: "asc" }, { name: "asc" }] }),
    loadSettings(),
  ]);

  return (
    <>
      <PanelTopbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="mb-1 font-serif text-2xl font-semibold text-[#f4efe4] sm:text-3xl">Nueva cotización</h1>
        <p className="mb-6 text-sm text-[#f4efe4]/50">
          Se guardará con el consecutivo siguiente (la serie arranca en #1586), con expedición en vivo y PDF profesional al instante.
        </p>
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
    </>
  );
}
