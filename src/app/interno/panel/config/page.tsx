import { db } from "@/lib/db";
import { requireSession } from "@/lib/interno-auth";
import { PanelTopbar } from "@/components/interno/panel-topbar";
import { ConfigPanel } from "@/components/interno/config-panel";
import { loadSettings } from "@/lib/interno-settings";
import type { InventoryEntry } from "@/lib/quote";

export const dynamic = "force-dynamic";

export default async function ConfigPage({
  searchParams,
}: {
  searchParams?: Promise<{ s?: string; tab?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  await requireSession(sp?.s);
  const [rows, settings] = await Promise.all([
    db.inventoryItem.findMany({ orderBy: [{ category: "asc" }, { order: "asc" }, { name: "asc" }] }),
    loadSettings(),
  ]);
  const inventory: InventoryEntry[] = rows.map((r) => ({
    id: r.id,
    category: r.category,
    name: r.name,
    description: r.description,
    unitPrice: r.unitPrice,
    unit: r.unit,
    active: r.active,
    order: r.order,
  }));

  return (
    <>
      <PanelTopbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <h1 className="mb-1 font-serif text-2xl font-semibold text-[#f4efe4] sm:text-3xl">Configuración</h1>
        <p className="mb-6 text-sm text-[#f4efe4]/50">
          Administra el inventario de equipos, los términos por defecto y los datos de la empresa.
        </p>
        <ConfigPanel
          inventory={inventory}
          defaultTab={(sp?.tab as any) || "inventario"}
          settings={{
            terms_default: settings.raw.terms_default ?? "",
            iva_rate: String(settings.raw.iva_rate ?? "19"),
            validity_days: String(settings.raw.validity_days ?? "15"),
            company_name: settings.raw.company_name ?? "",
            company_manager: settings.raw.company_manager ?? "",
            company_role: settings.raw.company_role ?? "",
            company_phone: settings.raw.company_phone ?? "",
            company_email: settings.raw.company_email ?? "",
            company_web: settings.raw.company_web ?? "",
            company_city: settings.raw.company_city ?? "",
            google_sheets_url: settings.raw.google_sheets_url ?? "",
            google_sheets_last_sync: settings.raw.google_sheets_last_sync ?? "",
          }}
        />
      </main>
    </>
  );
}
