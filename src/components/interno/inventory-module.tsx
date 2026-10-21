"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Package,
  FileSpreadsheet,
  Pencil,
  Trash2,
  Plus,
  Search,
  FolderPlus,
  ShieldAlert,
  CheckCircle2,
  Wrench,
  XCircle,
  Power,
  X,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  cop,
  formatCopInput,
  parseCopInput,
  type InventoryEntry,
} from "@/lib/quote";
import type { EquipmentStatus } from "@/lib/inventory-2026-data";
import { authFetch } from "@/lib/interno-client";
import { GoogleSheetsSyncTab } from "./google-sheets-sync-tab";

const inputCls =
  "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-3.5 py-2 text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600/30 transition";
const labelCls =
  "mb-1 block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]";

export function InventoryModule({
  inventory: initialInventory,
  initialCategories,
  canEdit = true,
  canViewStock = true,
  settings,
  defaultTab = "catalogo",
}: {
  inventory: InventoryEntry[];
  initialCategories: { key: string; label: string }[];
  canEdit?: boolean;
  canViewStock?: boolean;
  settings: Record<string, string>;
  defaultTab?: "catalogo" | "sheets";
}) {
  const router = useRouter();
  const [tab, setTab] = useState<"catalogo" | "sheets">(defaultTab);
  const [items, setItems] = useState<InventoryEntry[]>(initialInventory);
  const [categories, setCategories] =
    useState<{ key: string; label: string }[]>(initialCategories);

  const TABS = [
    {
      id: "catalogo" as const,
      label: "Catálogo Maestro 2026",
      count: items.length,
      icon: Package,
    },
    {
      id: "sheets" as const,
      label: "Sincronización Google Sheets",
      count: null,
      icon: FileSpreadsheet,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex flex-wrap items-center gap-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            const isActive = tab === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={isActive}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                  isActive
                    ? "bg-[var(--primary,#1d4ed8)] text-white shadow-xs"
                    : "bg-[var(--card)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-main)]"
                }`}
              >
                <Icon className="h-4 w-4" strokeWidth={2} />
                <span>{t.label}</span>
                {t.count !== null && (
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                      isActive
                        ? "bg-white/20 text-white"
                        : "bg-[var(--surface-bg)] text-[var(--text-main)] border border-[var(--border-subtle)]"
                    }`}
                  >
                    {t.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* Nota de Aislamiento de Datos Inventario vs Cotizador */}
        <div className="flex items-center gap-2 rounded-xl border border-blue-500/30 bg-blue-500/8 px-3.5 py-2 text-xs text-[var(--text-main)]">
          <ShieldAlert className="h-4 w-4 text-[var(--primary,#1d4ed8)] shrink-0" />
          <span>
            <strong>Regla de aislamiento:</strong> El Cotizador solo transfiere el{" "}
            <span className="underline font-bold">Nombre del equipo</span> de ítems con el switch{" "}
            <strong>En Cotizador</strong> activo. Stock, Estado y Precio son exclusivos del inventario.
          </span>
        </div>
      </div>

      {tab === "catalogo" && (
        <InventoryCatalogTab
          items={items}
          setItems={setItems}
          categories={categories}
          setCategories={setCategories}
          canEdit={canEdit}
          canViewStock={canViewStock}
          onRefreshServer={() => router.refresh()}
        />
      )}

      {tab === "sheets" && (
        <GoogleSheetsSyncTab
          settings={settings}
          onDone={() => {
            router.refresh();
          }}
        />
      )}
    </div>
  );
}

function StatusBadge({ status }: { status?: EquipmentStatus }) {
  const s = status || "Disponible";
  if (s === "En mantenimiento") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/12 px-2 py-0.5 text-[10px] font-bold text-amber-700 dark:text-amber-300">
        <Wrench className="h-3 w-3" />
        En mantenimiento
      </span>
    );
  }
  if (s === "Fuera de servicio") {
    return (
      <span className="inline-flex items-center gap-1 rounded-md border border-red-500/40 bg-red-500/12 px-2 py-0.5 text-[10px] font-bold text-red-700 dark:text-red-300">
        <XCircle className="h-3 w-3" />
        Fuera de servicio
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
      <CheckCircle2 className="h-3 w-3" />
      Disponible
    </span>
  );
}

function InventoryCatalogTab({
  items,
  setItems,
  categories,
  setCategories,
  canEdit,
  canViewStock,
  onRefreshServer,
}: {
  items: InventoryEntry[];
  setItems: React.Dispatch<React.SetStateAction<InventoryEntry[]>>;
  categories: { key: string; label: string }[];
  setCategories: React.Dispatch<React.SetStateAction<{ key: string; label: string }[]>>;
  canEdit: boolean;
  canViewStock: boolean;
  onRefreshServer: () => void;
}) {
  const { toast } = useToast();
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [flowFilter, setFlowFilter] = useState<"ALL" | "ACTIVE" | "INACTIVE">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  // Modales de Creación (Nuevo Equipo 2026 / Nueva Categoría)
  const [showNewItemModal, setShowNewItemModal] = useState(false);
  const [showNewCatModal, setShowNewCatModal] = useState(false);
  const [newCategoryLabel, setNewCategoryLabel] = useState("");

  const categoryLabelMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const c of categories) map.set(c.key, c.label);
    return map;
  }, [categories]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((it) => {
      if (selectedCategory !== "ALL" && it.category !== selectedCategory) return false;
      if (statusFilter !== "ALL" && (it.equipmentStatus || "Disponible") !== statusFilter)
        return false;
      if (flowFilter === "ACTIVE" && !it.active) return false;
      if (flowFilter === "INACTIVE" && it.active) return false;
      if (q) {
        const hay = [
          it.itemCode,
          it.name,
          it.originalName,
          it.notes,
          categoryLabelMap.get(it.category) || it.category,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, selectedCategory, statusFilter, flowFilter, searchQuery, categoryLabelMap]);

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const it of items) {
      counts.set(it.category, (counts.get(it.category) || 0) + 1);
    }
    return counts;
  }, [items]);

  async function toggleItemFlow(item: InventoryEntry) {
    if (!canEdit) return;
    const nextActive = !item.active;
    setTogglingId(item.id);
    // Actualización optimista inmediata
    setItems((prev) =>
      prev.map((row) => (row.id === item.id ? { ...row, active: nextActive } : row))
    );
    try {
      const r = await authFetch(`/api/interno/inventory/${item.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ active: nextActive }),
      });
      if (!r.ok) throw new Error();
      toast({
        title: nextActive
          ? `«${item.name}» habilitado en el Cotizador`
          : `«${item.name}» ocultado del Cotizador`,
      });
      onRefreshServer();
    } catch {
      // Revertir si falla
      setItems((prev) =>
        prev.map((row) => (row.id === item.id ? { ...row, active: item.active } : row))
      );
      toast({
        title: "No se pudo cambiar el estado del activador",
        variant: "destructive",
      });
    } finally {
      setTogglingId(null);
    }
  }

  async function saveItem(id: string, patch: Partial<InventoryEntry>) {
    setBusy(true);
    try {
      const r = await authFetch(`/api/interno/inventory/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Error");
      setItems((prev) =>
        prev.map((row) => (row.id === id ? { ...row, ...d.item } : row))
      );
      toast({ title: "Equipo actualizado en el Inventario 2026" });
      setEditingId(null);
      onRefreshServer();
    } catch {
      toast({ title: "Error al guardar el equipo", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  async function deleteItem(id: string, name: string) {
    setBusy(true);
    try {
      const r = await authFetch(`/api/interno/inventory/${id}`, { method: "DELETE" });
      if (!r.ok) throw new Error();
      setItems((prev) => prev.filter((row) => row.id !== id));
      toast({ title: `«${name}» eliminado del inventario` });
      onRefreshServer();
    } catch {
      toast({ title: "Error al eliminar el equipo", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateCategory(e: React.FormEvent) {
    e.preventDefault();
    if (!newCategoryLabel.trim()) return;
    setBusy(true);
    try {
      const r = await authFetch("/api/interno/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_category",
          label: newCategoryLabel.trim(),
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Error");
      if (Array.isArray(d.categories)) {
        setCategories(d.categories);
      }
      if (d.category?.key) {
        setSelectedCategory(d.category.key);
      }
      toast({ title: `Categoría «${newCategoryLabel.trim()}» añadida` });
      setNewCategoryLabel("");
      setShowNewCatModal(false);
      onRefreshServer();
    } catch {
      toast({ title: "No se pudo crear la categoría", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* Barra Superior de Filtros y Acciones de Administración */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 shadow-2xs space-y-4">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Buscador */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar por código (INV-001), nombre 2026, nombre 2025 o nota técnica..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] pl-10 pr-4 py-2 text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-blue-600"
            />
          </div>

          {/* Filtros de Estado y Activador */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-2 text-xs font-semibold text-[var(--text-main)] outline-none"
              aria-label="Filtrar por estado del equipo"
            >
              <option value="ALL">Estado: Todos</option>
              <option value="Disponible">Disponible</option>
              <option value="En mantenimiento">En mantenimiento</option>
              <option value="Fuera de servicio">Fuera de servicio</option>
            </select>

            <select
              value={flowFilter}
              onChange={(e) =>
                setFlowFilter(e.target.value as "ALL" | "ACTIVE" | "INACTIVE")
              }
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-2 text-xs font-semibold text-[var(--text-main)] outline-none"
              aria-label="Filtrar por visibilidad en el cotizador"
            >
              <option value="ALL">Flujo Cotizador: Todos</option>
              <option value="ACTIVE">Habilitados en Cotizador</option>
              <option value="INACTIVE">Deshabilitados en Cotizador</option>
            </select>

            {canEdit && (
              <>
                <button
                  type="button"
                  onClick={() => setShowNewCatModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] hover:bg-[var(--card-hover)] px-3 py-2 text-xs font-bold text-[var(--text-main)] transition cursor-pointer"
                >
                  <FolderPlus className="h-3.5 w-3.5 text-[var(--primary,#1d4ed8)]" />
                  <span>Nueva Categoría</span>
                </button>

                <button
                  type="button"
                  onClick={() => setShowNewItemModal(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] px-3.5 py-2 text-xs font-bold text-white transition cursor-pointer shadow-xs"
                >
                  <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                  <span>Añadir Equipo 2026</span>
                </button>
              </>
            )}
          </div>
        </div>

        {/* Filtro Nativo Preestablecido de Categorías */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setSelectedCategory("ALL")}
            className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
              selectedCategory === "ALL"
                ? "bg-[var(--primary,#1d4ed8)] text-white"
                : "bg-[var(--surface-bg)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-subtle)]"
            }`}
          >
            Todas ({items.length})
          </button>
          {categories.map((cat) => {
            const count = categoryCounts.get(cat.key) || 0;
            const active = selectedCategory === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setSelectedCategory(cat.key)}
                className={`shrink-0 rounded-xl px-3 py-1.5 text-xs font-bold transition cursor-pointer ${
                  active
                    ? "bg-[var(--primary,#1d4ed8)] text-white"
                    : "bg-[var(--surface-bg)] text-[var(--text-muted)] hover:text-[var(--text-main)] border border-[var(--border-subtle)]"
                }`}
              >
                {cat.label} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {/* Modal para Crear Nueva Categoría */}
      {showNewCatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleCreateCategory}
            className="w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[var(--text-main)]">
                Añadir Nueva Categoría al Inventario
              </h3>
              <button
                type="button"
                onClick={() => setShowNewCatModal(false)}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div>
              <label className={labelCls}>Nombre de la Categoría *</label>
              <input
                type="text"
                value={newCategoryLabel}
                onChange={(e) => setNewCategoryLabel(e.target.value)}
                placeholder="Ej: Microfonía Inalámbrica, Rigging, Backline..."
                className={inputCls}
                required
                autoFocus
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowNewCatModal(false)}
                className="rounded-xl px-3.5 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={busy || !newCategoryLabel.trim()}
                className="rounded-xl bg-[var(--primary,#1d4ed8)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--primary-hover,#1e40af)] disabled:opacity-50"
              >
                Guardar Categoría
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Modal para Crear Nuevo Equipo con Estructura Maestra 2026 */}
      {showNewItemModal && (
        <NewMasterItemModal
          categories={categories}
          defaultCategory={
            selectedCategory !== "ALL" ? selectedCategory : categories[0]?.key || "sonido"
          }
          nextNumber={items.length + 1}
          onClose={() => setShowNewItemModal(false)}
          onCreated={(created) => {
            setItems((prev) => [created, ...prev]);
            setShowNewItemModal(false);
            onRefreshServer();
          }}
        />
      )}

      {/* Tabla Maestra de Equipos 2026 */}
      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-bg)] text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                <th className="py-3 pl-4 pr-2">ID</th>
                <th className="py-3 px-3">Nombre del Equipo (Transferible al Cotizador)</th>
                <th className="py-3 px-3">Categoría</th>
                {canViewStock && <th className="py-3 px-3 text-center">Cant. / Stock</th>}
                <th className="py-3 px-3">Estado (Solo Inv.)</th>
                {canViewStock && <th className="py-3 px-3 text-right">Precio (Solo Inv.)</th>}
                {canViewStock && <th className="py-3 px-3">Notas Internas</th>}
                <th className="py-3 px-3 text-center">En Cotizador (Flujo)</th>
                {canEdit && <th className="py-3 pl-2 pr-4 text-right">Acciones</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)] text-xs">
              {filteredItems.length === 0 ? (
                <tr>
                  <td
                    colSpan={9}
                    className="py-10 text-center text-xs text-[var(--text-muted)]"
                  >
                    No se encontraron equipos con los filtros seleccionados.
                  </td>
                </tr>
              ) : (
                filteredItems.map((it) => {
                  const isEditing = editingId === it.id;
                  if (isEditing) {
                    return (
                      <tr key={it.id} className="bg-[var(--surface-bg)]">
                        <td colSpan={9} className="p-4">
                          <EditMasterItemInline
                            item={it}
                            categories={categories}
                            onCancel={() => setEditingId(null)}
                            onSave={(patch) => saveItem(it.id, patch)}
                            disabled={busy}
                          />
                        </td>
                      </tr>
                    );
                  }

                  return (
                    <tr
                      key={it.id}
                      className="transition hover:bg-[var(--card-hover)]/60"
                    >
                      <td className="py-3 pl-4 pr-2 font-mono text-[11px] font-bold text-[var(--text-muted)] whitespace-nowrap">
                        {it.itemCode || "INV-000"}
                      </td>
                      <td className="py-3 px-3">
                        <p className="font-bold text-[var(--text-main)]">{it.name}</p>
                        {it.originalName && it.originalName !== it.name && (
                          <p className="text-[10px] text-[var(--text-muted)] mt-0.5">
                            Ref. 2025: {it.originalName}
                          </p>
                        )}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2.5 py-1 text-[10px] font-bold text-[var(--text-main)]">
                          {categoryLabelMap.get(it.category) || it.category}
                        </span>
                      </td>
                      {canViewStock && (
                        <td className="py-3 px-3 text-center font-mono font-extrabold text-[var(--text-main)]">
                          {it.stock ?? 0}
                        </td>
                      )}
                      <td className="py-3 px-3 whitespace-nowrap">
                        <StatusBadge status={it.equipmentStatus} />
                      </td>
                      {canViewStock && (
                        <td className="py-3 px-3 text-right font-mono font-bold tabular-nums text-[var(--text-main)] whitespace-nowrap">
                          {it.unitPrice > 0 ? `$${cop(it.unitPrice)}` : "$0"}
                        </td>
                      )}
                      {canViewStock && (
                        <td className="py-3 px-3 max-w-[200px]">
                          <p className="truncate text-[11px] text-[var(--text-muted)]" title={it.notes || ""}>
                            {it.notes || "—"}
                          </p>
                        </td>
                      )}
                      <td className="py-3 px-3 text-center">
                        <button
                          type="button"
                          role="switch"
                          aria-checked={it.active}
                          disabled={!canEdit || togglingId === it.id}
                          onClick={() => toggleItemFlow(it)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-extrabold transition cursor-pointer border ${
                            it.active
                              ? "bg-emerald-600 text-white border-emerald-600 shadow-2xs"
                              : "bg-[var(--surface-bg)] text-[var(--text-muted)] border-[var(--border-subtle)] hover:text-[var(--text-main)]"
                          }`}
                          title={
                            it.active
                              ? "Activo en el Cotizador (Clic para desactivar)"
                              : "Desactivado en el Cotizador (Clic para habilitar)"
                          }
                        >
                          <Power className="h-3 w-3" />
                          <span>{it.active ? "ACTIVO" : "APAGADO"}</span>
                        </button>
                      </td>
                      {canEdit && (
                        <td className="py-3 pl-2 pr-4 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setEditingId(it.id)}
                              className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--primary,#1d4ed8)] hover:bg-[var(--surface-bg)] transition cursor-pointer"
                              title="Editar equipo"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteItem(it.id, it.name)}
                              className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-red-600 hover:bg-red-500/10 transition cursor-pointer"
                              title="Eliminar equipo"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function EditMasterItemInline({
  item,
  categories,
  onCancel,
  onSave,
  disabled,
}: {
  item: InventoryEntry;
  categories: { key: string; label: string }[];
  onCancel: () => void;
  onSave: (patch: Partial<InventoryEntry>) => void;
  disabled: boolean;
}) {
  const [itemCode, setItemCode] = useState(item.itemCode || "");
  const [name, setName] = useState(item.name);
  const [originalName, setOriginalName] = useState(item.originalName || "");
  const [category, setCategory] = useState(item.category);
  const [stock, setStock] = useState(String(item.stock ?? 0));
  const [equipmentStatus, setEquipmentStatus] = useState<EquipmentStatus>(
    item.equipmentStatus || "Disponible"
  );
  const [unitPrice, setUnitPrice] = useState(() =>
    item.unitPrice > 0 ? formatCopInput(item.unitPrice) : ""
  );
  const [notes, setNotes] = useState(item.notes || "");
  const [active, setActive] = useState(item.active);

  return (
    <div className="space-y-3 rounded-xl border border-blue-500/40 bg-[var(--card)] p-4 shadow-sm">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className={labelCls}>ID / Código</label>
          <input
            value={itemCode}
            onChange={(e) => setItemCode(e.target.value)}
            className={inputCls}
            placeholder="INV-001"
          />
        </div>
        <div className="sm:col-span-2">
          <label className={labelCls}>
            Nombre del equipo (Único dato transferible al cotizador) *
          </label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Categoría</label>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className={inputCls}
          >
            {categories.map((c) => (
              <option key={c.key} value={c.key}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label className={labelCls}>Cantidad / Stock (Solo inventario)</label>
          <input
            type="number"
            min={0}
            value={stock}
            onChange={(e) => setStock(e.target.value)}
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Estado del equipo (Solo inventario)</label>
          <select
            value={equipmentStatus}
            onChange={(e) => setEquipmentStatus(e.target.value as EquipmentStatus)}
            className={inputCls}
          >
            <option value="Disponible">Disponible</option>
            <option value="En mantenimiento">En mantenimiento</option>
            <option value="Fuera de servicio">Fuera de servicio</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Precio interno COP (Solo inventario)</label>
          <input
            value={unitPrice}
            onChange={(e) => setUnitPrice(formatCopInput(e.target.value))}
            inputMode="numeric"
            placeholder="0"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Nombre original (2025)</label>
          <input
            value={originalName}
            onChange={(e) => setOriginalName(e.target.value)}
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label className={labelCls}>Notas técnicas internas (Solo inventario)</label>
        <input
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Observaciones de bodega, conectores, seriales..."
          className={inputCls}
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[var(--border-subtle)]">
        <label className="flex items-center gap-2 text-xs font-bold text-[var(--text-main)] cursor-pointer">
          <input
            type="checkbox"
            checked={active}
            onChange={(e) => setActive(e.target.checked)}
            className="rounded accent-emerald-600 h-4 w-4"
          />
          <span>Habilitar este equipo en el selector del Cotizador</span>
        </label>
        <div className="flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            disabled={disabled}
            className="rounded-xl px-3.5 py-1.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={() =>
              onSave({
                itemCode,
                name,
                originalName,
                category,
                stock: Math.max(0, Number(stock) || 0),
                equipmentStatus,
                unitPrice: parseCopInput(unitPrice),
                notes,
                active,
              })
            }
            disabled={disabled || !name.trim()}
            className="rounded-xl bg-emerald-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-emerald-500 disabled:opacity-50 transition cursor-pointer"
          >
            Guardar cambios
          </button>
        </div>
      </div>
    </div>
  );
}

function NewMasterItemModal({
  categories,
  defaultCategory,
  nextNumber,
  onClose,
  onCreated,
}: {
  categories: { key: string; label: string }[];
  defaultCategory: string;
  nextNumber: number;
  onClose: () => void;
  onCreated: (item: InventoryEntry) => void;
}) {
  const { toast } = useToast();
  const [itemCode, setItemCode] = useState(
    `INV-${String(nextNumber).padStart(3, "0")}`
  );
  const [name, setName] = useState("");
  const [originalName, setOriginalName] = useState("");
  const [category, setCategory] = useState(defaultCategory);
  const [stock, setStock] = useState("1");
  const [equipmentStatus, setEquipmentStatus] =
    useState<EquipmentStatus>("Disponible");
  const [unitPrice, setUnitPrice] = useState("");
  const [notes, setNotes] = useState("");
  const [active, setActive] = useState(false);
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusy(true);
    try {
      const r = await authFetch("/api/interno/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          itemCode,
          name: name.trim(),
          originalName: originalName.trim() || name.trim(),
          category,
          stock: Math.max(0, Number(stock) || 0),
          equipmentStatus,
          unitPrice: parseCopInput(unitPrice),
          notes: notes.trim(),
          active,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Error");
      toast({ title: `Equipo «${name.trim()}» añadido al Inventario 2026` });
      onCreated(d.item);
    } catch {
      toast({ title: "No se pudo crear el equipo", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs">
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-2xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h3 className="font-display text-base font-bold text-[var(--text-main)]">
              Registrar Nuevo Equipo (Estructura Maestra 2026)
            </h3>
            <p className="text-xs text-[var(--text-muted)]">
              Solo el nombre del equipo se transferirá al cotizador cuando actives su switch.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-main)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={labelCls}>ID / Código 2026</label>
            <input
              value={itemCode}
              onChange={(e) => setItemCode(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Categoría *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={inputCls}
            >
              {categories.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label className={labelCls}>
              Nombre del equipo (Transferible al Cotizador) *
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ej: Cabina Activa QSC K12.2"
              className={inputCls}
              required
              autoFocus
            />
          </div>
          <div>
            <label className={labelCls}>Nombre original (2025)</label>
            <input
              value={originalName}
              onChange={(e) => setOriginalName(e.target.value)}
              placeholder="Opcional"
              className={inputCls}
            />
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Cantidad / Stock (Solo inventario)</label>
            <input
              type="number"
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Estado del equipo (Solo inventario)</label>
            <select
              value={equipmentStatus}
              onChange={(e) => setEquipmentStatus(e.target.value as EquipmentStatus)}
              className={inputCls}
            >
              <option value="Disponible">Disponible</option>
              <option value="En mantenimiento">En mantenimiento</option>
              <option value="Fuera de servicio">Fuera de servicio</option>
            </select>
          </div>
          <div>
            <label className={labelCls}>Precio interno COP (Solo inventario)</label>
            <input
              value={unitPrice}
              onChange={(e) => setUnitPrice(formatCopInput(e.target.value))}
              inputMode="numeric"
              placeholder="0"
              className={inputCls}
            />
          </div>
        </div>

        <div>
          <label className={labelCls}>Notas internas (Solo inventario)</label>
          <input
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Especificaciones internas de bodega..."
            className={inputCls}
          />
        </div>

        <div className="flex items-center justify-between border-t border-[var(--border-subtle)] pt-4">
          <label className="flex items-center gap-2 text-xs font-bold text-[var(--text-main)] cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="rounded accent-emerald-600 h-4 w-4"
            />
            <span>Habilitar inmediatamente en el Cotizador</span>
          </label>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={busy || !name.trim()}
              className="rounded-xl bg-[var(--primary,#1d4ed8)] px-4 py-2 text-xs font-bold text-white hover:bg-[var(--primary-hover,#1e40af)] disabled:opacity-50"
            >
              {busy ? "Guardando…" : "Registrar Equipo"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
