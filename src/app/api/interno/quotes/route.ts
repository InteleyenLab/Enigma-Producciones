// Cotizaciones internas: GET lista, POST crea. Requiere sesión.
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";

const VALID_STATUSES = new Set(["borrador", "enviada", "aprobada", "rechazada"]);

function str(v: unknown, max: number, fallback = ""): string {
  const s = typeof v === "string" ? v.trim() : "";
  return (s || fallback).slice(0, max);
}

export async function GET() {
  if (!(await apiSession())) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  try {
    const quotes = await db.quote.findMany({
      orderBy: [{ number: "desc" }],
    });
    return NextResponse.json({ quotes });
  } catch (e) {
    console.error("GET /api/interno/quotes", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await apiSession())) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  try {
    const body = await req.json();
    const clientName = str(body?.clientName, 120);
    const eventDate = str(body?.eventDate, 80);
    const venue = str(body?.venue, 160);
    if (!clientName || !eventDate || !venue) {
      return NextResponse.json({ error: "Faltan datos obligatorios: cliente, fecha del evento y lugar." }, { status: 400 });
    }
    const status = VALID_STATUSES.has(body?.status) ? body.status : "borrador";
    const last = await db.quote.findFirst({ orderBy: { number: "desc" }, select: { number: true } });
    const quote = await db.quote.create({
      data: {
        number: (last?.number ?? 0) + 1,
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
    console.error("POST /api/interno/quotes", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
