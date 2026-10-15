// Cotización individual: GET, PUT (actualizar), DELETE. Requiere sesión.
// La fecha de expedición NO se modifica al editar: se fija al crear la cotización.
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";
import { loadSettings } from "@/lib/interno-settings";
import { expiryFromDays, type QuoteItem } from "@/lib/quote";
import { formatClientName } from "@/lib/client-utils";

const VALID_STATUSES = new Set(["borrador", "enviada", "aprobada", "rechazada"]);

function str(v: unknown, max: number, fallback = ""): string {
  const s = typeof v === "string" ? v.trim() : "";
  return (s || fallback).slice(0, max);
}

function itemsArray(v: unknown): QuoteItem[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x) => x && typeof x === "object")
    .map((x) => ({
      categoryKey: typeof x?.categoryKey === "string" ? x.categoryKey.slice(0, 40) : "",
      itemName: typeof x?.itemName === "string" ? x.itemName.slice(0, 160) : "",
      description: typeof x?.description === "string" ? x.description.slice(0, 400) : "",
      qty: Math.max(1, Math.round(Number(x?.qty)) || 1),
      unitPrice: Math.max(0, Math.round(Number(x?.unitPrice)) || 0),
    }))
    .filter((x) => x.itemName.trim() || x.description.trim() || x.unitPrice > 0);
}

async function findId(req: NextRequest): Promise<string | null> {
  const m = req.nextUrl.pathname.match(/quotes\/([^/]+)/);
  return m ? m[1] : null;
}

export async function GET(req: NextRequest) {
  if (!(await apiSession(req))) {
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
  if (!(await apiSession(req))) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  const id = await findId(req);
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    const body = await req.json();
    const rawName = str(body?.clientName, 120);
    const clientPhone = str(body?.clientPhone, 60);
    const clientEmail = str(body?.clientEmail, 160);
    const eventDate = str(body?.eventDate, 120);
    const venue = str(body?.venue, 160);

    if (!rawName) {
      return NextResponse.json({ error: "El nombre del cliente es obligatorio." }, { status: 400 });
    }
    if (!clientPhone) {
      return NextResponse.json({ error: "El teléfono / WhatsApp es obligatorio." }, { status: 400 });
    }
    if (!clientEmail) {
      return NextResponse.json({ error: "El correo electrónico del cliente es obligatorio." }, { status: 400 });
    }
    if (!eventDate) {
      return NextResponse.json({ error: "La fecha del evento es obligatoria." }, { status: 400 });
    }
    if (!venue) {
      return NextResponse.json({ error: "El lugar del evento es obligatorio." }, { status: 400 });
    }

    const existing = await db.quote.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "no_encontrada" }, { status: 404 });

    const clientName = formatClientName(rawName);
    const status = VALID_STATUSES.has(body?.status) ? body.status : existing.status;
    const settings = await loadSettings();

    // Sincronizar directorio de clientes
    if (existing.clientCode) {
      await db.client.upsert({
        where: { code: existing.clientCode },
        update: {
          name: clientName,
          phone: clientPhone,
          email: clientEmail,
        },
        create: {
          code: existing.clientCode,
          name: clientName,
          phone: clientPhone,
          email: clientEmail,
        },
      });
    }

    const quote = await db.quote.update({
      where: { id },
      data: {
        clientName,
        clientPhone: clientPhone || null,
        clientEmail: clientEmail || null,
        eventType: str(body?.eventType, 60) || null,
        eventDate,
        venue,
        dueDate: str(body?.dueDate, 80) || expiryFromDays(settings.validityDays),
        items: JSON.stringify(itemsArray(body?.items)),
        extras: JSON.stringify(itemsArray(body?.extras)),
        terms: str(body?.terms, 4000) || null,
        notes: str(body?.notes, 4000) || null,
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
  if (!(await apiSession(req))) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  const id = await findId(req);
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    await db.quote.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/interno/quotes/[id]", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
