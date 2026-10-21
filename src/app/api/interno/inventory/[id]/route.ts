// Ítem de inventario individual 2026: PUT (actualizar equipo o switch active), DELETE. Requiere sesión.
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";
import { resolveUserWithRole } from "@/lib/interno-users";
import {
  getAllInventoryCategories,
  loadInventoryMetaMap,
  saveInventoryMetaMap,
} from "@/lib/inventory-service";
import type { EquipmentStatus } from "@/lib/inventory-2026-data";

const VALID_STATUSES = new Set<EquipmentStatus>([
  "Disponible",
  "En mantenimiento",
  "Fuera de servicio",
]);

async function findId(req: NextRequest): Promise<string | null> {
  const m = req.nextUrl.pathname.match(/inventory\/([^/]+)/);
  return m ? m[1] : null;
}

export async function PUT(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  const id = await findId(req);
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  try {
    const { role } = await resolveUserWithRole(username);
    if (!role.permissions.canEditInventory) {
      return NextResponse.json(
        { error: "No tienes permisos para modificar el inventario." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const existing = await db.inventoryItem.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "no_encontrado" }, { status: 404 });

    const allCategories = await getAllInventoryCategories();
    const validKeys = new Set(allCategories.map((c) => c.key));

    const category =
      typeof body?.category === "string" && validKeys.has(body.category)
        ? body.category
        : existing.category;

    const item = await db.inventoryItem.update({
      where: { id },
      data: {
        category,
        name:
          typeof body?.name === "string" && body.name.trim()
            ? body.name.trim().slice(0, 160)
            : existing.name,
        description: "", // NUNCA guardar stock ni notas en description
        unitPrice:
          body?.unitPrice === undefined
            ? existing.unitPrice
            : Math.max(0, Math.round(Number(body.unitPrice)) || 0),
        unit:
          typeof body?.unit === "string" && body.unit.trim()
            ? body.unit.trim().slice(0, 30)
            : existing.unit,
        order:
          body?.order === undefined
            ? existing.order
            : Math.round(Number(body.order)) || existing.order,
        active: body?.active === undefined ? existing.active : Boolean(body.active),
      },
    });

    const metaMap = await loadInventoryMetaMap();
    const prevMeta = metaMap[id] || {
      itemCode: `INV-${String(item.order || 1).padStart(3, "0")}`,
      originalName: "",
      stock: 0,
      equipmentStatus: "Disponible" as EquipmentStatus,
      inWeb: false,
      notes: "",
    };

    const nextMeta = {
      itemCode:
        typeof body?.itemCode === "string" && body.itemCode.trim()
          ? body.itemCode.trim().slice(0, 20)
          : prevMeta.itemCode,
      originalName:
        typeof body?.originalName === "string"
          ? body.originalName.trim().slice(0, 160)
          : prevMeta.originalName,
      stock:
        body?.stock === undefined
          ? prevMeta.stock
          : Math.max(0, Math.round(Number(body.stock)) || 0),
      equipmentStatus: VALID_STATUSES.has(body?.equipmentStatus)
        ? (body.equipmentStatus as EquipmentStatus)
        : prevMeta.equipmentStatus,
      inWeb: body?.inWeb === undefined ? prevMeta.inWeb : Boolean(body.inWeb),
      notes:
        typeof body?.notes === "string"
          ? body.notes.trim().slice(0, 500)
          : prevMeta.notes,
    };

    metaMap[id] = nextMeta;
    await saveInventoryMetaMap(metaMap);

    return NextResponse.json({
      item: {
        ...item,
        ...nextMeta,
      },
    });
  } catch (e) {
    console.error("PUT /api/interno/inventory/[id]", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  const id = await findId(req);
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  try {
    const { role } = await resolveUserWithRole(username);
    if (!role.permissions.canEditInventory) {
      return NextResponse.json(
        { error: "No tienes permisos para eliminar ítems del inventario." },
        { status: 403 }
      );
    }

    const existing = await db.inventoryItem.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "no_encontrado" }, { status: 404 });

    await db.inventoryItem.delete({ where: { id } });
    const metaMap = await loadInventoryMetaMap();
    if (metaMap[id]) {
      delete metaMap[id];
      await saveInventoryMetaMap(metaMap);
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/interno/inventory/[id]", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
