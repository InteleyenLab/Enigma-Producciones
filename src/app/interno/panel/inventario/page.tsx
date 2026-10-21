import { requireSession } from "@/lib/interno-auth";
import { resolveUserWithRole } from "@/lib/interno-users";
import {
  getAllInventoryCategories,
  getFullInventoryForAdmin,
} from "@/lib/inventory-service";
import { InventoryModule } from "@/components/interno/inventory-module";
import { loadSettings } from "@/lib/interno-settings";

export const dynamic = "force-dynamic";

export default async function InventarioPage({
  searchParams,
}: {
  searchParams?: Promise<{ s?: string; tab?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  const username = await requireSession(sp?.s);
  const { role } = await resolveUserWithRole(username);

  const [inventory, categories, settings] = await Promise.all([
    getFullInventoryForAdmin(role.permissions.canViewStock),
    getAllInventoryCategories(),
    loadSettings(),
  ]);

  const activeCount = inventory.filter((i) => i.active).length;
  const totalUnits = inventory.reduce((sum, i) => sum + (i.stock ?? 0), 0);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      {/* Encabezado del Módulo Maestro de Inventario 2026 */}
      <div className="mb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
              Inventario Maestro 2026
            </h1>
            <span className="rounded-full bg-blue-600/10 border border-blue-500/30 px-2.5 py-0.5 text-xs font-bold text-[var(--primary,#1d4ed8)]">
              ENIGMA_Inventario_2026
            </span>
          </div>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Gestión integral de equipos, stock interno, estados técnicos, categorías y activador de flujo hacia el Cotizador.
          </p>
        </div>

        {/* Resumen numérico en tarjetas de alto contraste */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-3.5 py-2 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Referencias 2026
            </span>
            <p className="font-mono text-sm font-extrabold text-[var(--text-main)]">
              {inventory.length} ítems
            </p>
          </div>
          {role.permissions.canViewStock && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-3.5 py-2 shadow-2xs">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                Unidades en Bodega
              </span>
              <p className="font-mono text-sm font-extrabold text-[var(--text-main)]">
                {totalUnits} uds.
              </p>
            </div>
          )}
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-3.5 py-2 shadow-2xs">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Habilitados en Cotizador
            </span>
            <p className="font-mono text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
              {activeCount} / {inventory.length}
            </p>
          </div>
        </div>
      </div>

      <InventoryModule
        inventory={inventory}
        initialCategories={categories}
        canEdit={role.permissions.canEditInventory}
        canViewStock={role.permissions.canViewStock}
        settings={{
          google_sheets_url: settings.raw.google_sheets_url ?? "",
          google_sheets_last_sync: settings.raw.google_sheets_last_sync ?? "",
        }}
        defaultTab={sp?.tab === "sheets" ? "sheets" : "catalogo"}
      />
    </main>
  );
}
