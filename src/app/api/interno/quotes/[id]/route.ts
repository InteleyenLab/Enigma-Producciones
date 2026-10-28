// Cotización individual: GET (con versiones), PUT (actualizar + nueva versión), PATCH (estado/restaurar versión), DELETE.
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";
import { resolveUserWithRole } from "@/lib/interno-users";
import { loadSettings } from "@/lib/interno-settings";
import { expiryFromDays, type QuoteItem } from "@/lib/quote";
import { formatClientName } from "@/lib/client-utils";
import { sanitizeQuoteDescription } from "@/lib/inventory-service";
import { getQuoteVersions, recordNewQuoteVersion } from "@/lib/quote-versions";
import { loadQuoteAuthorsMap } from "@/lib/quote-authors";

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
      description: sanitizeQuoteDescription(
        typeof x?.description === "string" ? x.description.slice(0, 400) : ""
      ),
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
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  const id = await findId(req);
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    const { role } = await resolveUserWithRole(username);
    if (!role.permissions.canViewAllQuotes) {
      const authorsMap = await loadQuoteAuthorsMap();
      const author = authorsMap[id]?.authorUsername?.toLowerCase();
      if (author && author !== username.toLowerCase()) {
        return NextResponse.json(
          { error: "No tienes permiso para ver esta cotización." },
          { status: 403 }
        );
      }
    }
    const quote = await db.quote.findUnique({ where: { id } });
    if (!quote) return NextResponse.json({ error: "no_encontrada" }, { status: 404 });
    const settings = await loadSettings();
    const versions = await getQuoteVersions(quote, settings.ivaRate);
    return NextResponse.json({ quote, versions });
  } catch (e) {
    console.error("GET /api/interno/quotes/[id]", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  const id = await findId(req);
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    const { user: currentUser, role: currentRole } = await resolveUserWithRole(username);
    if (!currentRole.permissions.canViewAllQuotes) {
      const authorsMap = await loadQuoteAuthorsMap();
      const author = authorsMap[id]?.authorUsername?.toLowerCase();
      if (author && author !== username.toLowerCase()) {
        return NextResponse.json(
          { error: "No tienes permiso para editar esta cotización." },
          { status: 403 }
        );
      }
    }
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

    const existing = await db.quote.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "no_encontrada" }, { status: 404 });

    const clientName = formatClientName(rawName);
    const status = VALID_STATUSES.has(body?.status) ? body.status : existing.status;
    const settings = await loadSettings();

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

    const versions = await recordNewQuoteVersion({
      quoteId: id,
      previousQuote: existing,
      updatedQuote: quote,
      authorUsername: currentUser.username,
      authorName: currentUser.displayName,
      authorRole: currentRole.name,
      actionType: "edicion",
      ivaRate: settings.ivaRate,
    });

    return NextResponse.json({ quote, versions });
  } catch (e) {
    console.error("PUT /api/interno/quotes/[id]", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  const id = await findId(req);
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    const { user: currentUser, role: currentRole } = await resolveUserWithRole(username);
    if (!currentRole.permissions.canViewAllQuotes) {
      const authorsMap = await loadQuoteAuthorsMap();
      const author = authorsMap[id]?.authorUsername?.toLowerCase();
      if (author && author !== username.toLowerCase()) {
        return NextResponse.json(
          { error: "No tienes permiso para modificar esta cotización." },
          { status: 403 }
        );
      }
    }
    const body = await req.json();
    const existing = await db.quote.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: "no_encontrada" }, { status: 404 });
    const settings = await loadSettings();

    // Restaurar una versión histórica específica sin sobrescribir el historial (crea una nueva versión de restauración)
    if (body?.action === "restore_version" && typeof body?.version === "number") {
      const currentVersions = await getQuoteVersions(existing, settings.ivaRate);
      const target = currentVersions.find((v) => v.version === body.version);
      if (!target) {
        return NextResponse.json({ error: "Versión no encontrada." }, { status: 404 });
      }

      const snap = target.snapshot;
      const quote = await db.quote.update({
        where: { id },
        data: {
          clientName: snap.clientName || existing.clientName,
          clientPhone: snap.clientPhone || existing.clientPhone,
          clientEmail: snap.clientEmail || existing.clientEmail,
          eventType: snap.eventType || null,
          eventDate: snap.eventDate || existing.eventDate,
          venue: snap.venue || existing.venue,
          dueDate: snap.dueDate || existing.dueDate,
          status: VALID_STATUSES.has(snap.status) ? snap.status : existing.status,
          items: JSON.stringify(itemsArray(snap.items)),
          extras: JSON.stringify(itemsArray(snap.extras)),
          terms: snap.terms || null,
          notes: snap.notes || null,
        },
      });

      const versions = await recordNewQuoteVersion({
        quoteId: id,
        previousQuote: existing,
        updatedQuote: quote,
        authorUsername: currentUser.username,
        authorName: currentUser.displayName,
        authorRole: currentRole.name,
        actionType: "restauracion",
        customSummary: `Versión ${currentVersions.length + 1} · Restaurada a partir de la Versión ${target.version}`,
        ivaRate: settings.ivaRate,
      });

      return NextResponse.json({ quote, versions });
    }

    const data: Record<string, unknown> = {};
    if (body.status && VALID_STATUSES.has(body.status)) {
      data.status = body.status;
    }
    if (typeof body.notes === "string") {
      data.notes = body.notes.slice(0, 4000);
    }
    const quote = await db.quote.update({
      where: { id },
      data,
    });

    const versions = await recordNewQuoteVersion({
      quoteId: id,
      previousQuote: existing,
      updatedQuote: quote,
      authorUsername: currentUser.username,
      authorName: currentUser.displayName,
      authorRole: currentRole.name,
      actionType: body.status ? "estado" : "edicion",
      ivaRate: settings.ivaRate,
    });

    return NextResponse.json({ quote, versions });
  } catch (e) {
    console.error("PATCH /api/interno/quotes/[id]", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }
  const id = await findId(req);
  if (!id) return NextResponse.json({ error: "bad_request" }, { status: 400 });
  try {
    const { role } = await resolveUserWithRole(username);
    if (!role.permissions.canDeleteQuotes) {
      return NextResponse.json(
        { error: "No tienes permisos para eliminar cotizaciones." },
        { status: 403 }
      );
    }
    await db.quote.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("DELETE /api/interno/quotes/[id]", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
