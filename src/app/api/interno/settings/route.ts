// Configuración del cotizador: GET lee todo, PUT actualiza en lote. Requiere sesión.
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";
import { resolveUserWithRole } from "@/lib/interno-users";
import { SETTING_KEYS } from "@/lib/interno-settings";

export async function GET(req: NextRequest) {
  if (!(await apiSession(req))) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  try {
    const rows = await db.appSetting.findMany({ orderBy: { key: "asc" } });
    return NextResponse.json({ settings: rows });
  } catch (e) {
    console.error("GET /api/interno/settings", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  const { role } = await resolveUserWithRole(username);
  if (!role.permissions.canAccessConfig && !role.permissions.canManageSettings) {
    return NextResponse.json(
      { error: "No tienes permiso para modificar la configuración del sistema." },
      { status: 403 }
    );
  }
  try {
    const body = await req.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "bad_request" }, { status: 400 });
    }
    const updates: { key: string; value: string }[] = [];
    for (const [key, value] of Object.entries(body)) {
      if (!(SETTING_KEYS as readonly string[]).includes(key)) continue; // ignora claves desconocidas
      updates.push({ key, value: String(value ?? "").slice(0, 6000) });
    }
    for (const u of updates) {
      await db.appSetting.upsert({ where: { key: u.key }, update: { value: u.value }, create: u });
    }
    const rows = await db.appSetting.findMany({ orderBy: { key: "asc" } });
    return NextResponse.json({ settings: rows });
  } catch (e) {
    console.error("PUT /api/interno/settings", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
