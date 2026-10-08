import { requireSession } from "@/lib/interno-auth";
import { PanelTopbar } from "@/components/interno/panel-topbar";
import { QuoteEditor } from "@/components/interno/quote-editor";

export const dynamic = "force-dynamic";

export default async function NuevaQuotePage() {
  await requireSession();
  return (
    <>
      <PanelTopbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="mb-1 font-serif text-2xl font-semibold text-[#f4efe4] sm:text-3xl">Nueva cotización</h1>
        <p className="mb-6 text-sm text-[#f4efe4]/50">
          Se guardará con el número consecutivo siguiente y podrás generar el PDF al instante.
        </p>
        <QuoteEditor
          initial={{
            id: null,
            number: null,
            clientName: "",
            clientPhone: "",
            eventType: "",
            eventDate: "",
            venue: "",
            serviceName: "Sonido e Iluminación",
            items: [],
            extras: [],
            terms: "",
            notes: "",
            status: "borrador",
          }}
        />
      </main>
    </>
  );
}
