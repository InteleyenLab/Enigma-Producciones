import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const data: Record<string, unknown> = {};
    for (const k of ["nameEs", "nameEn", "descEs", "descEn", "icon", "order", "active"]) {
      if (k in body) data[k] = body[k];
    }
    if ("features" in body) data.features = JSON.stringify(Array.isArray(body.features) ? body.features : []);
    const service = await db.service.update({ where: { id }, data });
    return NextResponse.json({ service });
  } catch (e) {
    console.error("PATCH /api/services/[id]", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await db.service.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/services/[id]", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
