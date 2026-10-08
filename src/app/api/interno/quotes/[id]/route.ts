// Cotización individual: GET, PUT (actualizar), DELETE. Requiere sesión.
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";

const VALID_STATUSES = new Set(["borrador", "enviada", "aprobada", "rechazada"]);

function str(v: unknown, max: number, fallback = ""): string {
  const s = typeof v === "string" ? v.trim() : "";
  return (s || fallback).slice(0, max);
}

async function findId(req: NextRequest): Promise<string | null> {
  const m = req.nextUrl.pathname.match(/quotes\/([^/]+)/);
  return m ? m[1] : null;
}

export async function GET(req: NextRequest) {
  if (!(await apiSession())) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  const id = await findId(req);
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    const quote = await db.quote.findUnique({ where: { id } });
    if (!quote) return NextResponse.json({ error: "no_encontrada" }, { status: 404 });
    return NextResponse.json({ quote });
  } catch (e) {
    console.error("GET /api/interno/quotes/[id]", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  if (!(await apiSession())) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  const id = await findId(req);
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    const body = await req.json();
    const clientName = str(body?.clientName, 120);
    const eventDate = str(body?.eventDate, 80);
    const venue = str(body?.venue, 160);
    if (!clientName || !eventDate || !venue) {
      return NextResponse.json({ error: "Faltan datos obligatorios: cliente, fecha del evento y lugar." }, { status: 400 });
    }
    const existing = await db.quote.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return NextResponse.json({ error: "no_encontrada" }, { status: 404 });
    const status = VALID_STATUSES.has(body?.status) ? body.status : "borrador";
    const quote = await db.quote.update({
      where: { id },
      data: {
        clientName,
        clientPhone: str(body?.clientPhone, 60) || null,
        eventType: str(body?.eventType, 40) || null,
        eventDate,
        venue,
        serviceName: str(body?.serviceName, 80, "Sonido e Iluminación"),
        items: JSON.stringify(Array.isArray(body?.items) ? body.items : []),
        extras: JSON.stringify(Array.isArray(body?.extras) ? body.extras : []),
        terms: str(body?.terms, 2000) || null,
        notes: str(body?.notes, 2000) || null,
        status,
      },
    });
    return NextResponse.json({ quote });
  } catch (e) {
    console.error("PUT /api/interno/quotes/[id]", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  if (!(await apiSession())) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  const id = await findId(req);
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    const existing = await db.quote.findUnique({ where: { id }, select: { id: true } });
    if (!existing) return NextResponse.json({ error: "no_encontrada" }, { status: 404 });
    await db.quote.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/interno/quotes/[id]", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
