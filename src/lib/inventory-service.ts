// Servicio centralizado de Inventario Maestro 2026 y Categorías Personalizadas.
// Garantiza:
// 1. Carga automática de las 219 referencias de ENIGMA_Inventario_2026 con active = false por defecto.
// 2. Limpieza absoluta de descripciones con datos de stock/estado en inventario y cotizaciones.
// 3. Separación estricta: el cotizador solo recibe { id, category, name, active, order } sin stock, estado ni precio en descripción.

import { db } from "@/lib/db";
import { INVENTORY_CATEGORIES, type InventoryEntry } from "@/lib/quote";
import {
  MASTER_INVENTORY_2026,
  resolveCategoryKey,
  type EquipmentStatus,
  type InventoryItemMetadata,
} from "@/lib/inventory-2026-data";

const META_SETTING_KEY = "enigma_inventory_meta_v2026";
const SEED_FLAG_KEY = "enigma_inventory_2026_seeded_v2";
const CUSTOM_CATEGORIES_KEY = "enigma_custom_categories_v1";

/** Limpia cualquier rastro de stock, disponibilidad o estado técnico en una descripción de cotización */
export function sanitizeQuoteDescription(desc?: string | null): string {
  if (!desc) return "";
  return desc
    .replace(/stock\s*[:=-]?\s*\d+/gi, "")
    .replace(/\b\d+\s*(unidades?\s+)?disponibles?\b/gi, "")
    .replace(/\b(estado|stock|disponibilidad)\s*:\s*[^·|\n]+/gi, "")
    .replace(/\(\s*stock[^)]*\)/gi, "")
    .replace(/[·|]\s*$/g, "")
    .trim();
}

export async function loadInventoryMetaMap(): Promise<Record<string, InventoryItemMetadata>> {
  const row = await db.appSetting.findUnique({ where: { key: META_SETTING_KEY } }).catch(() => null);
  if (!row?.value) return {};
  try {
    const parsed = JSON.parse(row.value);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function saveInventoryMetaMap(map: Record<string, InventoryItemMetadata>): Promise<void> {
  const value = JSON.stringify(map);
  await db.appSetting.upsert({
    where: { key: META_SETTING_KEY },
    create: { key: META_SETTING_KEY, value },
    update: { value },
  });
}

export async function loadCustomCategories(): Promise<{ key: string; label: string }[]> {
  const row = await db.appSetting.findUnique({ where: { key: CUSTOM_CATEGORIES_KEY } }).catch(() => null);
  if (!row?.value) return [];
  try {
    const arr = JSON.parse(row.value);
    if (!Array.isArray(arr)) return [];
    return arr.filter((c) => c && typeof c.key === "string" && typeof c.label === "string");
  } catch {
    return [];
  }
}

export async function getAllInventoryCategories(): Promise<{ key: string; label: string }[]> {
  const custom = await loadCustomCategories();
  const existingKeys = new Set(INVENTORY_CATEGORIES.map((c) => c.key));
  const merged = [...INVENTORY_CATEGORIES];
  for (const c of custom) {
    if (!existingKeys.has(c.key)) {
      merged.push(c);
      existingKeys.add(c.key);
    }
  }
  return merged;
}

export async function addCustomCategory(label: string): Promise<{ key: string; label: string }> {
  const cleanLabel = label.trim().slice(0, 80);
  const key = resolveCategoryKey(cleanLabel);
  const all = await getAllInventoryCategories();
  const existing = all.find((c) => c.key === key || c.label.toLowerCase() === cleanLabel.toLowerCase());
  if (existing) return existing;

  const custom = await loadCustomCategories();
  const nextEntry = { key, label: cleanLabel };
  custom.push(nextEntry);
  await db.appSetting.upsert({
    where: { key: CUSTOM_CATEGORIES_KEY },
    create: { key: CUSTOM_CATEGORIES_KEY, value: JSON.stringify(custom) },
    update: { value: JSON.stringify(custom) },
  });
  return nextEntry;
}

/**
 * Asegura que los 219 ítems oficiales de ENIGMA_Inventario_2026 estén cargados en la base de datos
 * con active = false por defecto, y limpia cualquier texto de stock de las cotizaciones existentes.
 */
export async function ensureInventory2026Seeded(): Promise<void> {
  const flag = await db.appSetting.findUnique({ where: { key: SEED_FLAG_KEY } }).catch(() => null);
  if (flag?.value === "true") return;

  try {
    // 1. Reemplazar el catálogo anterior con los 219 equipos exactos de ENIGMA_Inventario_2026
    // Todos desactivados (active: false) en el cotizador inicialmente según instrucción del propietario.
    await db.inventoryItem.deleteMany({});

    const metaMap: Record<string, InventoryItemMetadata> = {};

    for (let i = 0; i < MASTER_INVENTORY_2026.length; i++) {
      const m = MASTER_INVENTORY_2026[i];
      const itemId = `inv2026_${m.itemCode.toLowerCase().replace(/[^a-z0-9]/g, "")}`;

      await db.inventoryItem.create({
        data: {
          id: itemId,
          category: m.categoryKey,
          name: m.name,
          description: "", // NUNCA guardar stock ni notas internas en description
          unitPrice: m.unitPrice,
          unit: "unidad",
          order: i + 1,
          active: false, // Desactivado por defecto en el cotizador hasta activación manual
        },
      });

      metaMap[itemId] = {
        itemCode: m.itemCode,
        originalName: m.originalName,
        stock: m.stock,
        equipmentStatus: m.equipmentStatus,
        inWeb: m.inWeb,
        notes: m.notes,
      };
    }

    await saveInventoryMetaMap(metaMap);

    // 2. Limpiar descripciones con stock en todas las cotizaciones existentes
    const quotes = await db.quote.findMany().catch(() => []);
    for (const q of quotes) {
      let changed = false;
      const cleanJsonList = (rawJson: string) => {
        try {
          const arr = JSON.parse(rawJson);
          if (!Array.isArray(arr)) return rawJson;
          const next = arr.map((it) => {
            if (!it || typeof it !== "object") return it;
            const cleaned = sanitizeQuoteDescription(it.description);
            if (cleaned !== (it.description || "")) changed = true;
            return { ...it, description: cleaned };
          });
          return JSON.stringify(next);
        } catch {
          return rawJson;
        }
      };

      const nextItems = cleanJsonList(q.items);
      const nextExtras = cleanJsonList(q.extras);
      if (changed) {
        await db.quote.update({
          where: { id: q.id },
          data: { items: nextItems, extras: nextExtras },
        });
      }
    }

    await db.appSetting.upsert({
      where: { key: SEED_FLAG_KEY },
      create: { key: SEED_FLAG_KEY, value: "true" },
      update: { value: "true" },
    });
  } catch (err) {
    console.error("Error seeding Inventory 2026:", err);
  }
}

/** Obtiene el inventario completo enriquecido para el módulo de administración de Inventario */
export async function getFullInventoryForAdmin(canViewStock = true): Promise<InventoryEntry[]> {
  await ensureInventory2026Seeded();

  const [rows, metaMap] = await Promise.all([
    db.inventoryItem.findMany({
      orderBy: [{ order: "asc" }, { name: "asc" }],
    }),
    loadInventoryMetaMap(),
  ]);

  return rows.map((r, idx) => {
    const meta = metaMap[r.id];
    const fallbackCode = `INV-${String(idx + 1).padStart(3, "0")}`;
    return {
      id: r.id,
      category: r.category,
      name: r.name,
      description: "", // No exponer notas como descripción de cotizador
      unitPrice: canViewStock ? r.unitPrice : 0,
      unit: r.unit,
      active: r.active,
      order: r.order,
      itemCode: meta?.itemCode || fallbackCode,
      originalName: meta?.originalName || "",
      stock: canViewStock ? (meta?.stock ?? 0) : undefined,
      equipmentStatus: (meta?.equipmentStatus || "Disponible") as EquipmentStatus,
      inWeb: meta?.inWeb ?? false,
      notes: canViewStock ? (meta?.notes || "") : "",
    };
  });
}

/**
 * Obtiene la lista de inventario EXCLUSIVA para el Cotizador:
 * - Solo equipos habilitados con el switch (active: true)
 * - SOLO transfiere el Nombre del equipo (sin stock, sin estado, sin notas, sin precio en descripción)
 */
export async function getCleanInventoryForQuoter(): Promise<InventoryEntry[]> {
  await ensureInventory2026Seeded();

  const rows = await db.inventoryItem.findMany({
    where: { active: true },
    orderBy: [{ category: "asc" }, { order: "asc" }, { name: "asc" }],
  });

  return rows.map((r) => ({
    id: r.id,
    category: r.category,
    name: r.name,
    description: "", // Estrictamente vacío: el cotizador solo carga el Nombre del equipo
    unitPrice: 0, // El precio es exclusivo del inventario; en el cotizador se define por propuesta
    unit: r.unit,
    active: r.active,
    order: r.order,
  }));
}
