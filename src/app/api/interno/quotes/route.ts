// Cotizaciones internas: GET lista, POST crea (también duplica). Requiere sesión.
// Numeración desde #1586 · código de cliente automático (CL-####) · expedición en hora Bogotá.
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";
import { loadSettings } from "@/lib/interno-settings";
import { QUOTE_NUMBER_START, expiryFromDays, bogotaNowLong, type QuoteItem } from "@/lib/quote";

const VALID_STATUSES = new Set(["borrador", "enviada", "aprobada", "rechazada"]);

function str(v: unknown, max: number, fallback = ""): string {
  const s = typeof v === "string" ? v.trim() : "";
  return (s || fallback).slice(0, max);
}

/** Sanitiza el arreglo de ítems que llega del editor. */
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

/** Siguiente número consecutivo: nunca por debajo de QUOTE_NUMBER_START (1586). */
async function nextQuoteNumber(): Promise<number> {
  const last = await db.quote.findFirst({ orderBy: { number: "desc" }, select: { number: true } });
  return Math.max(QUOTE_NUMBER_START, (last?.number ?? 0) + 1);
}

/**
 * Identificador automático de cliente:
 * reutiliza el código si ya existe una cotización con el mismo teléfono,
 * si no, genera el siguiente CL-0001, CL-0002, …
 */
async function nextClientCode(phone: string): Promise<string> {
  if (phone) {
    const existing = await db.quote.findFirst({
      where: { clientPhone: phone, clientCode: { not: "" } },
      orderBy: { createdAt: "desc" },
      select: { clientCode: true },
    });
    if (existing?.clientCode) return existing.clientCode;
  }
  const all = await db.quote.findMany({ where: { clientCode: { not: "" } }, select: { clientCode: true } });
  const max = all.reduce((m, q) => {
    const n = parseInt(q.clientCode.replace(/\D/g, ""), 10);
    return Number.isFinite(n) ? Math.max(m, n) : m;
  }, 0);
  return `CL-${String(max + 1).padStart(4, "0")}`;
}

export async function GET(req: NextRequest) {
  if (!(await apiSession(req))) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  try {
    const quotes = await db.quote.findMany({ orderBy: [{ number: "desc" }] });
    return NextResponse.json({ quotes });
  } catch (e) {
    console.error("GET /api/interno/quotes", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await apiSession(req))) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  try {
    const body = await req.json();

    // Duplicar una cotización existente (nuevo número + expedición de hoy).
    if (typeof body?.duplicateOf === "string" && body.duplicateOf) {
      const src = await db.quote.findUnique({ where: { id: body.duplicateOf } });
      if (!src) return NextResponse.json({ error: "no_encontrada" }, { status: 404 });
      const settings = await loadSettings();
      const quote = await db.quote.create({
        data: {
          number: await nextQuoteNumber(),
          clientCode: await nextClientCode(src.clientPhone ?? ""),
          clientName: src.clientName,
          clientPhone: src.clientPhone,
          clientEmail: src.clientEmail,
          eventType: src.eventType,
          eventDate: src.eventDate,
          venue: src.venue,
          issueDate: bogotaNowLong(),
          dueDate: expiryFromDays(settings.validityDays),
          items: src.items,
          extras: src.extras,
          terms: src.terms,
          notes: src.notes,
          status: "borrador",
        },
      });
      return NextResponse.json({ quote });
    }

    const clientName = str(body?.clientName, 120);
    const eventDate = str(body?.eventDate, 120);
    const venue = str(body?.venue, 160);
    if (!clientName || !eventDate || !venue) {
      return NextResponse.json({ error: "Faltan datos obligatorios: cliente, fecha del evento y lugar." }, { status: 400 });
    }
    const status = VALID_STATUSES.has(body?.status) ? body.status : "borrador";
    const settings = await loadSettings();
    const clientPhone = str(body?.clientPhone, 60);
    const dueDate = str(body?.dueDate, 80) || expiryFromDays(settings.validityDays);

    const quote = await db.quote.create({
      data: {
        number: await nextQuoteNumber(),
        clientCode: await nextClientCode(clientPhone),
        clientName,
        clientPhone: clientPhone || null,
        clientEmail: str(body?.clientEmail, 160) || null,
        eventType: str(body?.eventType, 60) || null,
        eventDate,
        venue,
        issueDate: bogotaNowLong(), // expedición automática: ahora, hora Bogotá
        dueDate,
        items: JSON.stringify(itemsArray(body?.items)),
        extras: JSON.stringify(itemsArray(body?.extras)),
        terms: str(body?.terms, 4000) || null,
        notes: str(body?.notes, 4000) || null,
        status,
      },
    });
    return NextResponse.json({ quote });
  } catch (e) {
    console.error("POST /api/interno/quotes", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
