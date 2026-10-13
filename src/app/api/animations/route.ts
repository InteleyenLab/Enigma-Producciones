import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import { isAdmin } from "@/lib/admin-auth";
import { namespaceKeyframes, sanitizeAnimationCss } from "@/lib/anim-ai";

const db = new PrismaClient();

// Animaciones personalizadas (creadas con IA desde el editor).
// GET público: el sitio necesita listarlas para aplicarlas.
export async function GET() {
  const items = await db.siteAnimation.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, name: true, css: true, enabled: true, createdAt: true },
  });
  return NextResponse.json({ items }, { headers: { "Cache-Control": "no-store" } });
}

// POST (admin): crea una animación personalizada { name, css }
export async function POST(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }
  try {
    const { name, css } = await req.json();
    if (typeof name !== "string" || !name.trim() || typeof css !== "string" || !css.trim()) {
      return NextResponse.json({ ok: false, error: "name y css requeridos" }, { status: 400 });
    }
    const clean = sanitizeAnimationCss(css);
    if (!clean) {
      return NextResponse.json({ ok: false, error: "CSS inválido o inseguro" }, { status: 400 });
    }
    const created = await db.siteAnimation.create({ data: { name: name.trim().slice(0, 60), css: clean } });
    // Reescribe clase base y nombres de keyframes con el id real para que
    // cada animación sea única y no colisione con las demás
    let finalCss = clean.replace(/\.eax-ai\b/g, `.eax-ai-${created.id}`);
    finalCss = namespaceKeyframes(finalCss, created.id);
    const saved = await db.siteAnimation.update({ where: { id: created.id }, data: { css: finalCss } });
    return NextResponse.json({ ok: true, animation: saved });
  } catch (e) {
    console.error("POST /api/animations", e);
    return NextResponse.json({ ok: false, error: "Error del servidor" }, { status: 500 });
  }
}

// PATCH (admin): activar/desactivar { id, enabled }
export async function PATCH(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }
  try {
    const { id, enabled } = await req.json();
    if (typeof id !== "string") {
      return NextResponse.json({ ok: false, error: "id requerido" }, { status: 400 });
    }
    const updated = await db.siteAnimation.update({ where: { id }, data: { enabled: Boolean(enabled) } });
    return NextResponse.json({ ok: true, animation: updated });
  } catch (e) {
    console.error("PATCH /api/animations", e);
    return NextResponse.json({ ok: false, error: "Error del servidor" }, { status: 500 });
  }
}

// DELETE (admin): ?id=
export async function DELETE(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }
  const id = req.nextUrl.searchParams.get("id");
  if (!id) {
    return NextResponse.json({ ok: false, error: "id requerido" }, { status: 400 });
  }
  await db.siteAnimation.deleteMany({ where: { id } });
  return NextResponse.json({ ok: true });
}
