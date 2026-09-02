import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { isAdmin } from "@/lib/admin-auth";

const db = new PrismaClient();

// GET público: devuelve TODOS los overrides (textos + ajustes).
// Si no hay ninguno, el sitio usa los valores por defecto del código.
export async function GET() {
  const [texts, settings] = await Promise.all([
    db.siteText.findMany(),
    db.siteSetting.findMany(),
  ]);
  return NextResponse.json(
    { texts, settings },
    { headers: { "Cache-Control": "no-store" } },
  );
}

// POST (admin): crea o actualiza un texto o un ajuste
export async function POST(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }
  try {
    const body = await req.json();
    if (body.type === "text") {
      const { key, es, en } = body;
      if (typeof key !== "string" || !key.trim()) {
        return NextResponse.json({ ok: false, error: "key requerida" }, { status: 400 });
      }
      const saved = await db.siteText.upsert({
        where: { key },
        update: { es: String(es ?? ""), en: String(en ?? "") },
        create: { key, es: String(es ?? ""), en: String(en ?? "") },
      });
      return NextResponse.json({ ok: true, text: saved });
    }
    if (body.type === "texts") {
      // Guardado por lotes: { type:"texts", items:[{key,es,en}, ...] }
      const items = Array.isArray(body.items) ? body.items : [];
      if (items.length === 0 || items.length > 2000) {
        return NextResponse.json({ ok: false, error: "items inválido" }, { status: 400 });
      }
      const valid = items.filter(
        (it: { key?: unknown }) => typeof it?.key === "string" && it.key.trim(),
      );
      await db.$transaction(
        valid.map((it: { key: string; es?: unknown; en?: unknown }) =>
          db.siteText.upsert({
            where: { key: it.key },
            update: { es: String(it.es ?? ""), en: String(it.en ?? "") },
            create: { key: it.key, es: String(it.es ?? ""), en: String(it.en ?? "") },
          }),
        ),
      );
      return NextResponse.json({ ok: true, count: valid.length });
    }
    if (body.type === "setting") {
      const { key, value } = body;
      if (typeof key !== "string" || !key.trim() || typeof value !== "string") {
        return NextResponse.json({ ok: false, error: "key y value requeridos" }, { status: 400 });
      }
      const saved = await db.siteSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      });
      return NextResponse.json({ ok: true, setting: saved });
    }
    return NextResponse.json({ ok: false, error: "type inválido" }, { status: 400 });
  } catch (e) {
    console.error("POST /api/content", e);
    return NextResponse.json({ ok: false, error: "Error del servidor" }, { status: 500 });
  }
}

// DELETE (admin): restablece un texto o ajuste a su valor por defecto
export async function DELETE(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }
  const type = req.nextUrl.searchParams.get("type");
  const key = req.nextUrl.searchParams.get("key");
  if (!key || (type !== "text" && type !== "setting")) {
    return NextResponse.json({ ok: false, error: "Parámetros inválidos" }, { status: 400 });
  }
  if (type === "text") {
    await db.siteText.deleteMany({ where: { key } });
  } else {
    await db.siteSetting.deleteMany({ where: { key } });
  }
  return NextResponse.json({ ok: true });
}
