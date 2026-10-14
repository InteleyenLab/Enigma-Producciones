import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/interno-auth";
import { PanelTopbar } from "@/components/interno/panel-topbar";
import { QuoteEditor } from "@/components/interno/quote-editor";
import { parseItems, quoteNumberLabel } from "@/lib/quote";
import { loadSettings } from "@/lib/interno-settings";

export const dynamic = "force-dynamic";

export default async function EditarQuotePage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams?: Promise<{ s?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  await requireSession(sp?.s);
  const { id } = await params;

  const [quote, inventoryRows, settings] = await Promise.all([
    db.quote.findUnique({ where: { id } }).catch(() => null),
    db.inventoryItem.findMany({ where: { active: true }, orderBy: [{ category: "asc" }, { order: "asc" }, { name: "asc" }] }),
    loadSettings(),
  ]);
  if (!quote) notFound();

  return (
    <>
      <PanelTopbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <div className="mb-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="font-serif text-2xl font-semibold text-[#f4efe4] sm:text-3xl">
            Cotización {quoteNumberLabel(quote.number)}
          </h1>
          <span className="text-sm text-[#f4efe4]/50">· {quote.clientName}</span>
          {quote.clientCode && (
            <span className="rounded-full border border-[var(--line)] px-2.5 py-0.5 font-mono text-[11px] text-[var(--gold)]">
              {quote.clientCode}
            </span>
          )}
        </div>
        <p className="mb-6 text-sm text-[#f4efe4]/50">
          Modifica los datos y guarda los cambios. El PDF se genera con la información actualizada.
        </p>
        <QuoteEditor
          initial={{
            id: quote.id,
            number: quote.number,
            clientCode: quote.clientCode,
            clientName: quote.clientName,
            clientPhone: quote.clientPhone ?? "",
            clientEmail: quote.clientEmail ?? "",
            eventType: quote.eventType ?? "",
            eventDate: quote.eventDate,
            venue: quote.venue,
            issueDateLabel: quote.issueDate,
            dueDate: quote.dueDate ?? "",
            items: parseItems(quote.items),
            extras: parseItems(quote.extras),
            terms: quote.terms ?? "",
            notes: quote.notes ?? "",
            status: quote.status,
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
