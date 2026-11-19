// Cotizaciones internas: GET lista, POST crea (también duplica). Requiere sesión.
// Numeración desde #1586 · código de cliente automático (CL-####) · expedición en hora Bogotá · Control de Versiones.
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";
import { resolveUserWithRole } from "@/lib/interno-users";
import { loadSettings } from "@/lib/interno-settings";
import { QUOTE_NUMBER_START, expiryFromDays, bogotaNowLong, type QuoteItem } from "@/lib/quote";
import { formatClientName, generateClientCode } from "@/lib/client-utils";
import { sanitizeQuoteDescription } from "@/lib/inventory-service";
import { recordNewQuoteVersion } from "@/lib/quote-versions";
import { loadQuoteAuthorsMap, recordQuoteAuthor } from "@/lib/quote-authors";

const VALID_STATUSES = new Set(["borrador", "enviada", "aprobada", "rechazada"]);

function str(v: unknown, max: number, fallback = ""): string {
  const s = typeof v === "string" ? v.trim() : "";
  return (s || fallback).slice(0, max);
}

/** Sanitiza el arreglo de ítems que llega del editor y elimina cualquier rastro de stock/estado. */
function itemsArray(v: unknown): QuoteItem[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x) => x && typeof x === "object")
    .map((x) => ({
      categoryKey: typeof x?.categoryKey === "string" ? x.categoryKey.slice(0, 40) : "",
      itemName: typeof x?.itemName === "string" ? x.itemName.slice(0, 160) : "",
      description: sanitizeQuoteDescription(
        typeof x?.description === "string" ? x.description.slice(0, 400) : ""
      ),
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

/** Creación de cotización con reintento automático si colisiona el consecutivo único */
async function createQuoteWithRetry(dataWithoutNumber: any) {
  let attempt = 0;
  while (attempt < 3) {
    attempt++;
    const number = await nextQuoteNumber();
    try {
      return await db.quote.create({
        data: {
          ...dataWithoutNumber,
          number,
        },
      });
    } catch (e: any) {
      if (attempt >= 3 || (!String(e?.message).includes("Unique constraint") && !String(e?.message).includes("UNIQUE"))) {
        throw e;
      }
    }
  }
  throw new Error("No fue posible generar un número consecutivo único para la cotización.");
}

/**
 * Identificador automático de cliente:
 * Búsqueda jerárquica estricta: Código CL-XXXX > Email > Teléfono.
 * Nunca fusiona clientes por simple coincidencia de nombre para evitar sobreescritura de homónimos.
 */
async function getOrCreateClient(
  name: string,
  phone: string,
  email: string,
  preferredCode?: string
): Promise<string> {
  const cleanPhone = (phone || "").trim();
  const cleanEmail = (email || "").trim().toLowerCase();
  const cleanName = (name || "").trim();

  let client: any = null;
  if (preferredCode && preferredCode.startsWith("CL-")) {
    client = await db.client.findUnique({ where: { code: preferredCode } }).catch(() => null);
  }
  if (!client && cleanEmail) {
    client = await db.client.findFirst({ where: { email: cleanEmail } }).catch(() => null);
  }
  if (!client && cleanPhone) {
    client = await db.client.findFirst({ where: { phone: cleanPhone } }).catch(() => null);
  }

  if (client) {
    await db.client
      .update({
        where: { id: client.id },
        data: {
          name: cleanName || client.name,
          phone: cleanPhone || client.phone,
          email: cleanEmail || client.email,
        },
      })
      .catch(() => {});
    return client.code;
  }

  const count = await db.client.count();
  let newCode =
    preferredCode && preferredCode.startsWith("CL-")
      ? preferredCode
      : generateClientCode(count + 1);

  try {
    await db.client.create({
      data: {
        code: newCode,
        name: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
      },
    });
  } catch {
    newCode = generateClientCode(count + 2);
    await db.client
      .create({
        data: {
          code: newCode,
          name: cleanName,
          phone: cleanPhone,
          email: cleanEmail,
        },
      })
      .catch(() => {});
  }

  return newCode;
}

export async function GET(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  try {
    const { role } = await resolveUserWithRole(username);
    let quotes = await db.quote.findMany({ orderBy: [{ number: "desc" }] });
    if (!role.permissions.canViewAllQuotes) {
      const authorsMap = await loadQuoteAuthorsMap();
      quotes = quotes.filter((q) => {
        const author = authorsMap[q.id]?.authorUsername?.toLowerCase();
        return author === username.toLowerCase();
      });
    }
    return NextResponse.json({ quotes });
  } catch (e) {
    console.error("GET /api/interno/quotes", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  try {
    const { user: currentUser, role: currentRole } = await resolveUserWithRole(username);
    if (!currentRole.permissions.canCreateQuotes) {
      return NextResponse.json(
        { error: "No tienes permiso para crear cotizaciones." },
        { status: 403 }
      );
    }
    const body = await req.json();

    // Duplicar una cotización existente (nuevo número + expedición de hoy + versión 1).
    if (typeof body?.duplicateOf === "string" && body.duplicateOf) {
      const src = await db.quote.findUnique({ where: { id: body.duplicateOf } });
      if (!src) return NextResponse.json({ error: "no_encontrada" }, { status: 404 });
      const settings = await loadSettings();
      const clientCode = await getOrCreateClient(
        src.clientName,
        src.clientPhone ?? "",
        src.clientEmail ?? "",
        src.clientCode
      );
      const quote = await createQuoteWithRetry({
        clientCode,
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
      });

      await recordQuoteAuthor({
        quoteId: quote.id,
        username: currentUser.username,
        displayName: currentUser.displayName,
        roleName: currentRole.name,
      });

      await recordNewQuoteVersion({
        quoteId: quote.id,
        previousQuote: null,
        updatedQuote: quote,
        authorUsername: currentUser.username,
        authorName: currentUser.displayName,
        authorRole: currentRole.name,
        actionType: "creacion",
        customSummary: `Versión 1 · Duplicada a partir de la cotización #${src.number}`,
        ivaRate: settings.ivaRate,
      });

      return NextResponse.json({ quote });
    }

    const rawName = str(body?.clientName, 120);
    const clientPhone = str(body?.clientPhone, 60);
    const clientEmail = str(body?.clientEmail, 160);
    const eventDate = str(body?.eventDate, 120);
    const venue = str(body?.venue, 160);

    if (!rawName) {
      return NextResponse.json({ error: "El nombre del cliente es obligatorio." }, { status: 400 });
    }
    if (!clientPhone) {
      return NextResponse.json(
        { error: "El teléfono / WhatsApp es obligatorio." },
        { status: 400 }
      );
    }
    if (!clientEmail) {
      return NextResponse.json(
        { error: "El correo electrónico del cliente es obligatorio." },
        { status: 400 }
      );
    }
    if (!eventDate) {
      return NextResponse.json(
        { error: "La fecha del evento es obligatoria." },
        { status: 400 }
      );
    }
    if (!venue) {
      return NextResponse.json(
        { error: "El lugar del evento es obligatorio." },
        { status: 400 }
      );
    }

    const clientName = formatClientName(rawName);
    const clientCode = await getOrCreateClient(
      clientName,
      clientPhone,
      clientEmail,
      str(body?.clientCode, 20)
    );

    const status = VALID_STATUSES.has(body?.status) ? body.status : "borrador";
    const settings = await loadSettings();
    const dueDate = str(body?.dueDate, 80) || expiryFromDays(settings.validityDays);

    const quote = await createQuoteWithRetry({
      clientCode,
      clientName,
      clientPhone,
      clientEmail,
      eventType: str(body?.eventType, 60) || null,
      eventDate,
      venue,
      issueDate: bogotaNowLong(),
      dueDate,
      items: JSON.stringify(itemsArray(body?.items)),
      extras: JSON.stringify(itemsArray(body?.extras)),
      terms: str(body?.terms, 4000) || null,
      notes: str(body?.notes, 4000) || null,
      status,
    });

    await recordQuoteAuthor({
      quoteId: quote.id,
      username: currentUser.username,
      displayName: currentUser.displayName,
      roleName: currentRole.name,
    });

    await recordNewQuoteVersion({
      quoteId: quote.id,
      previousQuote: null,
      updatedQuote: quote,
      authorUsername: currentUser.username,
      authorName: currentUser.displayName,
      authorRole: currentRole.name,
      actionType: "creacion",
      ivaRate: settings.ivaRate,
    });

    return NextResponse.json({ quote });
  } catch (e) {
    console.error("POST /api/interno/quotes", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
