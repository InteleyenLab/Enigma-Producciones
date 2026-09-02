import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const data: Record<string, unknown> = {};
    if ("status" in body) data.status = String(body.status).slice(0, 20);
    const lead = await db.lead.update({ where: { id }, data });
    return NextResponse.json({ lead });
  } catch (e) {
    console.error("PATCH /api/leads/[id]", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    await db.lead.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/leads/[id]", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
