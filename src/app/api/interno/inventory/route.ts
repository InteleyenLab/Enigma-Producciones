// Inventario de equipos: GET lista, POST crea. Requiere sesión.
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";
import { INVENTORY_CATEGORIES } from "@/lib/quote";

const VALID_CATEGORIES = new Set(INVENTORY_CATEGORIES.map((c) => c.key));

export async function GET(req: NextRequest) {
  if (!(await apiSession(req))) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  try {
    const items = await db.inventoryItem.findMany({ orderBy: [{ category: "asc" }, { order: "asc" }, { name: "asc" }] });
    return NextResponse.json({ items });
  } catch (e) {
    console.error("GET /api/interno/inventory", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await apiSession(req))) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const name = typeof body?.name === "string" ? body.name.trim().slice(0, 160) : "";
    const category = typeof body?.category === "string" ? body.category.trim() : "";
    if (!name || !VALID_CATEGORIES.has(category)) {
      return NextResponse.json({ error: "Categoría y nombre del ítem son obligatorios." }, { status: 400 });
    }
    const item = await db.inventoryItem.create({
      data: {
        category,
        name,
        description: typeof body?.description === "string" ? body.description.trim().slice(0, 400) : "",
        unitPrice: Math.max(0, Math.round(Number(body?.unitPrice)) || 0),
        unit: typeof body?.unit === "string" && body.unit.trim() ? body.unit.trim().slice(0, 30) : "unidad",
        order: Math.round(Number(body?.order)) || 0,
        active: body?.active === undefined ? true : Boolean(body.active),
      },
    });
    return NextResponse.json({ item });
  } catch (e) {
    console.error("POST /api/interno/inventory", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
