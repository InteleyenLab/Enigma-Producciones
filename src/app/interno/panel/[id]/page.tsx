import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { requireSession } from "@/lib/interno-auth";
import { PanelTopbar } from "@/components/interno/panel-topbar";
import { QuoteEditor } from "@/components/interno/quote-editor";
import { parseItems } from "@/lib/quote";

export const dynamic = "force-dynamic";

export default async function EditarQuotePage({ params }: { params: Promise<{ id: string }> }) {
  await requireSession();
  const { id } = await params;

  const quote = await db.quote.findUnique({ where: { id } }).catch(() => null);
  if (!quote) notFound();

  return (
    <>
      <PanelTopbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <div className="mb-1 flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h1 className="font-serif text-2xl font-semibold text-[#f4efe4] sm:text-3xl">
            Cotización #{String(quote.number).padStart(3, "0")}
          </h1>
          <span className="text-sm text-[#f4efe4]/50">· {quote.clientName}</span>
        </div>
        <p className="mb-6 text-sm text-[#f4efe4]/50">
          Modifica los datos y guarda los cambios. El PDF se genera con la información actualizada.
        </p>
        <QuoteEditor
          initial={{
            id: quote.id,
            number: quote.number,
            clientName: quote.clientName,
            clientPhone: quote.clientPhone ?? "",
            eventType: quote.eventType ?? "",
            eventDate: quote.eventDate,
            venue: quote.venue,
            serviceName: quote.serviceName,
            items: parseItems(quote.items),
            extras: parseItems(quote.extras),
            terms: quote.terms ?? "",
            notes: quote.notes ?? "",
            status: quote.status,
          }}
        />
      </main>
    </>
  );
}
