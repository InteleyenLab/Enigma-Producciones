// Ítem de inventario individual: PUT (actualizar), DELETE. Requiere sesión.
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";
import { INVENTORY_CATEGORIES } from "@/lib/quote";

const VALID_CATEGORIES = new Set(INVENTORY_CATEGORIES.map((c) => c.key));

async function findId(req: NextRequest): Promise<string | null> {
  const m = req.nextUrl.pathname.match(/inventory\/([^/]+)/);
  return m ? m[1] : null;
}

export async function PUT(req: NextRequest) {
  if (!(await apiSession(req))) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  const id = await findId(req);
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    const body = await req.json();
    const existing = await db.inventoryItem.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "no_encontrado" }, { status: 404 });
    const category = typeof body?.category === "string" && VALID_CATEGORIES.has(body.category) ? body.category : existing.category;
    const item = await db.inventoryItem.update({
      where: { id },
      data: {
        category,
        name: typeof body?.name === "string" && body.name.trim() ? body.name.trim().slice(0, 160) : existing.name,
        description: typeof body?.description === "string" ? body.description.trim().slice(0, 400) : existing.description,
        unitPrice: body?.unitPrice === undefined ? existing.unitPrice : Math.max(0, Math.round(Number(body.unitPrice)) || 0),
        unit: typeof body?.unit === "string" && body.unit.trim() ? body.unit.trim().slice(0, 30) : existing.unit,
        order: body?.order === undefined ? existing.order : Math.round(Number(body.order)) || 0,
        active: body?.active === undefined ? existing.active : Boolean(body.active),
      },
    });
    return NextResponse.json({ item });
  } catch (e) {
    console.error("PUT /api/interno/inventory/[id]", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await apiSession(req))) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  const id = await findId(req);
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    const existing = await db.inventoryItem.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "no_encontrado" }, { status: 404 });
    await db.inventoryItem.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/interno/inventory/[id]", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
