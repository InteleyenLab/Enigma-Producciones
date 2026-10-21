// Inventario de equipos 2026: GET lista (con metadatos y categorías), POST crea ítem o categoría. Requiere sesión.
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";
import { resolveUserWithRole } from "@/lib/interno-users";
import {
  addCustomCategory,
  getAllInventoryCategories,
  getCleanInventoryForQuoter,
  getFullInventoryForAdmin,
  loadInventoryMetaMap,
  saveInventoryMetaMap,
} from "@/lib/inventory-service";
import type { EquipmentStatus } from "@/lib/inventory-2026-data";

const VALID_STATUSES = new Set<EquipmentStatus>([
  "Disponible",
  "En mantenimiento",
  "Fuera de servicio",
]);

export async function GET(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  try {
    const mode = req.nextUrl.searchParams.get("mode");
    const categories = await getAllInventoryCategories();

    if (mode === "quoter") {
      const items = await getCleanInventoryForQuoter();
      return NextResponse.json({ items, categories });
    }

    const { role } = await resolveUserWithRole(username);
    const items = await getFullInventoryForAdmin(role.permissions.canViewStock);
    return NextResponse.json({ items, categories, canEdit: role.permissions.canEditInventory });
  } catch (e) {
    console.error("GET /api/interno/inventory", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  try {
    const { role } = await resolveUserWithRole(username);
    if (!role.permissions.canEditInventory) {
      return NextResponse.json(
        { error: "No tienes permisos para modificar el inventario maestro." },
        { status: 403 }
      );
    }

    const body = await req.json();

    // Crear nueva categoría personalizada
    if (body?.action === "create_category") {
      const label = typeof body?.label === "string" ? body.label.trim() : "";
      if (!label) {
        return NextResponse.json(
          { error: "El nombre de la categoría es obligatorio." },
          { status: 400 }
        );
      }
      const created = await addCustomCategory(label);
      const categories = await getAllInventoryCategories();
      return NextResponse.json({ category: created, categories });
    }

    const name = typeof body?.name === "string" ? body.name.trim().slice(0, 160) : "";
    const category = typeof body?.category === "string" ? body.category.trim() : "";
    const allCategories = await getAllInventoryCategories();
    const validKeys = new Set(allCategories.map((c) => c.key));

    if (!name || !validKeys.has(category)) {
      return NextResponse.json(
        { error: "Categoría y nombre del equipo son obligatorios." },
        { status: 400 }
      );
    }

    const count = await db.inventoryItem.count();
    const metaMap = await loadInventoryMetaMap();

    const defaultCode = `INV-${String(count + 1).padStart(3, "0")}`;
    const itemCode =
      typeof body?.itemCode === "string" && body.itemCode.trim()
        ? body.itemCode.trim().slice(0, 20)
        : defaultCode;

    const equipmentStatus: EquipmentStatus = VALID_STATUSES.has(body?.equipmentStatus)
      ? body.equipmentStatus
      : "Disponible";

    const item = await db.inventoryItem.create({
      data: {
        category,
        name,
        description: "", // NUNCA guardar stock ni notas en description
        unitPrice: Math.max(0, Math.round(Number(body?.unitPrice)) || 0),
        unit:
          typeof body?.unit === "string" && body.unit.trim()
            ? body.unit.trim().slice(0, 30)
            : "unidad",
        order: body?.order !== undefined ? Math.round(Number(body.order)) || count + 1 : count + 1,
        active: body?.active === undefined ? false : Boolean(body.active),
      },
    });

    metaMap[item.id] = {
      itemCode,
      originalName:
        typeof body?.originalName === "string" ? body.originalName.trim().slice(0, 160) : "",
      stock: Math.max(0, Math.round(Number(body?.stock)) || 0),
      equipmentStatus,
      inWeb: Boolean(body?.inWeb),
      notes: typeof body?.notes === "string" ? body.notes.trim().slice(0, 500) : "",
    };

    await saveInventoryMetaMap(metaMap);

    return NextResponse.json({
      item: {
        ...item,
        ...metaMap[item.id],
      },
    });
  } catch (e) {
    console.error("POST /api/interno/inventory", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
