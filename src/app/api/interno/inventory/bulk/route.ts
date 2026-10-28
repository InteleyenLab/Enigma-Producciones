import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";
import { resolveUserWithRole } from "@/lib/interno-users";
import { INVENTORY_CATEGORIES } from "@/lib/quote";

// Mapa para normalizar nombres o variaciones de categorías a su clave canónica
const CATEGORY_MAP = new Map<string, string>();
for (const cat of INVENTORY_CATEGORIES) {
  CATEGORY_MAP.set(cat.key.toLowerCase(), cat.key);
  CATEGORY_MAP.set(cat.label.toLowerCase(), cat.key);
  CATEGORY_MAP.set(cat.label.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), cat.key);
}

// Variaciones comunes
CATEGORY_MAP.set("sonido", "sonido-profesional");
CATEGORY_MAP.set("audio", "sonido-profesional");
CATEGORY_MAP.set("iluminacion", "ilum-ambiental");
CATEGORY_MAP.set("luces", "ilum-ambiental");
CATEGORY_MAP.set("pantallas", "pantallas-led");
CATEGORY_MAP.set("pantalla", "pantallas-led");
CATEGORY_MAP.set("tarima", "tarimas");
CATEGORY_MAP.set("dj", "dj-booth");
CATEGORY_MAP.set("djs", "dj-booth");
CATEGORY_MAP.set("planta", "energia");
CATEGORY_MAP.set("generador", "energia");
CATEGORY_MAP.set("in-ear", "monitoreo");

function normalizeCategory(raw: string): string {
  const clean = (raw || "").trim().toLowerCase();
  const normalized = clean.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return CATEGORY_MAP.get(clean) || CATEGORY_MAP.get(normalized) || "otros";
}

export async function POST(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }

  const { role } = await resolveUserWithRole(username);
  if (!role.permissions.canEditInventory && !role.permissions.canManageInventory) {
    return NextResponse.json(
      { error: "No tienes permiso para modificar o importar el inventario de equipos." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const rawItems = Array.isArray(body?.items) ? body.items : [];
    const action = body?.action === "replace" ? "replace" : "append"; // 'append' | 'replace'

    if (rawItems.length === 0) {
      return NextResponse.json({ error: "No se enviaron ítems para procesar." }, { status: 400 });
    }

    const parsedItems: {
      category: string;
      name: string;
      description: string;
      unitPrice: number;
      unit: string;
      order: number;
      active: boolean;
    }[] = [];

    let currentOrder = 0;
    if (action === "append") {
      const last = await db.inventoryItem.findFirst({ orderBy: { order: "desc" }, select: { order: true } });
      currentOrder = (last?.order ?? 0) + 1;
    }

    for (let i = 0; i < rawItems.length; i++) {
      const it = rawItems[i];
      const name = typeof it?.name === "string" ? it.name.trim().slice(0, 160) : "";
      if (!name) continue;

      const category = normalizeCategory(it?.category || it?.categoryKey || "");
      const description = typeof it?.description === "string" ? it.description.trim().slice(0, 400) : "";
      const unitPrice = Math.max(0, Math.round(Number(it?.unitPrice)) || 0);
      const unit = typeof it?.unit === "string" && it.unit.trim() ? it.unit.trim().slice(0, 30) : "unidad";
      const active = it?.active !== false;

      parsedItems.push({
        category,
        name,
        description,
        unitPrice,
        unit,
        order: currentOrder + i,
        active,
      });
    }

    if (parsedItems.length === 0) {
      return NextResponse.json(
        { error: "Ningún ítem válido encontrado. Cada ítem debe contener al menos un 'nombre'." },
        { status: 400 }
      );
    }

    // Si la acción es 'replace', limpiamos el inventario actual
    if (action === "replace") {
      await db.inventoryItem.deleteMany();
    }

    // Inserción secuencial segura
    let inserted = 0;
    for (const item of parsedItems) {
      await db.inventoryItem.create({ data: item });
      inserted++;
    }

    return NextResponse.json({
      ok: true,
      action,
      count: inserted,
      message: `Se cargaron exitosamente ${inserted} equipos en el catálogo.`,
    });
  } catch (e) {
    console.error("POST /api/interno/inventory/bulk", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
