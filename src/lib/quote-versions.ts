// Control de Versiones y Línea de Tiempo Auditable para Cotizaciones ENIGMA.
// Registra automáticamente cada modificación sin sobrescribir el historial,
// almacenando qué cambió, cuándo (hora Bogotá) y qué usuario/rol lo realizó.

import { db } from "@/lib/db";
import { bogotaNowLong, cop, parseItems, quoteTotals, type QuoteItem } from "@/lib/quote";

export interface QuoteVersionSnapshot {
  clientName: string;
  clientPhone: string;
  clientEmail: string;
  eventType: string;
  eventDate: string;
  venue: string;
  dueDate: string;
  status: string;
  items: QuoteItem[];
  extras: QuoteItem[];
  terms: string;
  notes: string;
  totalCop: number;
}

export interface QuoteVersionEntry {
  version: number;
  id: string;
  createdAtIso: string;
  createdAtLabel: string;
  authorUsername: string;
  authorName: string;
  authorRole: string;
  actionType: "creacion" | "edicion" | "estado" | "restauracion";
  summary: string;
  changes: string[];
  snapshot: QuoteVersionSnapshot;
}

function versionKey(quoteId: string): string {
  return `quote_versions_${quoteId}`;
}

export function buildSnapshot(
  q: {
    clientName: string;
    clientPhone?: string | null;
    clientEmail?: string | null;
    eventType?: string | null;
    eventDate: string;
    venue: string;
    dueDate?: string | null;
    status: string;
    items: string | QuoteItem[];
    extras: string | QuoteItem[];
    terms?: string | null;
    notes?: string | null;
  },
  ivaRate = 19
): QuoteVersionSnapshot {
  const items = typeof q.items === "string" ? parseItems(q.items) : q.items;
  const extras = typeof q.extras === "string" ? parseItems(q.extras) : q.extras;
  const totalCop =
    quoteTotals(items, ivaRate).total + quoteTotals(extras, ivaRate).total;

  return {
    clientName: q.clientName || "",
    clientPhone: q.clientPhone || "",
    clientEmail: q.clientEmail || "",
    eventType: q.eventType || "",
    eventDate: q.eventDate || "",
    venue: q.venue || "",
    dueDate: q.dueDate || "",
    status: q.status || "borrador",
    items,
    extras,
    terms: q.terms || "",
    notes: q.notes || "",
    totalCop,
  };
}

/** Calcula de forma exacta las diferencias entre dos instantáneas de una cotización. */
export function computeQuoteChanges(
  prev: QuoteVersionSnapshot,
  next: QuoteVersionSnapshot
): string[] {
  const changes: string[] = [];

  if (prev.status !== next.status) {
    changes.push(`Estado comercial: «${prev.status.toUpperCase()}» → «${next.status.toUpperCase()}»`);
  }
  if (prev.clientName !== next.clientName) {
    changes.push(`Cliente actualizado: ${prev.clientName} → ${next.clientName}`);
  }
  if (prev.eventDate !== next.eventDate) {
    changes.push(`Fecha del evento: ${prev.eventDate} → ${next.eventDate}`);
  }
  if (prev.venue !== next.venue) {
    changes.push(`Lugar del evento: ${prev.venue} → ${next.venue}`);
  }
  if (prev.dueDate !== next.dueDate && next.dueDate) {
    changes.push(`Fecha de vencimiento: ${prev.dueDate || "Sin definir"} → ${next.dueDate}`);
  }

  // Comparar ítems principales por nombre
  const prevMap = new Map<string, QuoteItem>();
  for (const it of prev.items) {
    const key = (it.itemName || it.description || "Ítem").trim();
    if (key) prevMap.set(key, it);
  }

  const nextMap = new Map<string, QuoteItem>();
  for (const it of next.items) {
    const key = (it.itemName || it.description || "Ítem").trim();
    if (key) nextMap.set(key, it);
  }

  for (const [name, nextIt] of nextMap.entries()) {
    const oldIt = prevMap.get(name);
    if (!oldIt) {
      changes.push(`+ Equipo agregado: ${name} (Cant: ${nextIt.qty} · $${cop(nextIt.unitPrice)})`);
    } else {
      const itemDiffs: string[] = [];
      if (oldIt.qty !== nextIt.qty) {
        itemDiffs.push(`Cant: ${oldIt.qty} → ${nextIt.qty}`);
      }
      if (oldIt.unitPrice !== nextIt.unitPrice) {
        itemDiffs.push(`Valor: $${cop(oldIt.unitPrice)} → $${cop(nextIt.unitPrice)}`);
      }
      if ((oldIt.description || "") !== (nextIt.description || "")) {
        itemDiffs.push("especificación ajustada");
      }
      if (itemDiffs.length > 0) {
        changes.push(`Modificado «${name}»: ${itemDiffs.join(", ")}`);
      }
    }
  }

  for (const [name, oldIt] of prevMap.entries()) {
    if (!nextMap.has(name)) {
      changes.push(`- Equipo retirado: ${name} (Cant: ${oldIt.qty})`);
    }
  }

  // Comparar adicionales
  if (prev.extras.length !== next.extras.length) {
    changes.push(`Adicionales sugeridos: ${prev.extras.length} → ${next.extras.length} filas`);
  }

  if (prev.totalCop !== next.totalCop) {
    changes.push(`Total propuesta (con IVA): $${cop(prev.totalCop)} → $${cop(next.totalCop)} COP`);
  }

  if (prev.terms !== next.terms) {
    changes.push("Términos y condiciones actualizados");
  }
  if (prev.notes !== next.notes) {
    changes.push("Notas internas de producción actualizadas");
  }

  return changes;
}

export async function getQuoteVersions(
  quote: {
    id: string;
    number: number;
    clientName: string;
    clientPhone?: string | null;
    clientEmail?: string | null;
    eventType?: string | null;
    eventDate: string;
    venue: string;
    dueDate?: string | null;
    status: string;
    items: string;
    extras: string;
    terms?: string | null;
    notes?: string | null;
    createdAt: Date | string;
    issueDate?: string | null;
  },
  ivaRate = 19
): Promise<QuoteVersionEntry[]> {
  const row = await db.appSetting
    .findUnique({ where: { key: versionKey(quote.id) } })
    .catch(() => null);

  if (row?.value) {
    try {
      const parsed = JSON.parse(row.value);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    } catch {}
  }

  // Si aún no tenía historial guardado, construir la versión 1 inicial (baseline)
  const initialSnap = buildSnapshot(quote, ivaRate);
  const createdIso =
    typeof quote.createdAt === "string"
      ? quote.createdAt
      : quote.createdAt.toISOString();

  const v1: QuoteVersionEntry = {
    version: 1,
    id: `v1_${quote.id}`,
    createdAtIso: createdIso,
    createdAtLabel: quote.issueDate || bogotaNowLong(),
    authorUsername: "enigma",
    authorName: "Carlos Antonio Puello Castellón",
    authorRole: "Superadministrador",
    actionType: "creacion",
    summary: `Versión 1 · Emisión inicial de la cotización con ${initialSnap.items.length} equipos por $${cop(initialSnap.totalCop)} COP`,
    changes: [
      `Creación de propuesta para ${quote.clientName} (${quote.venue})`,
      `${initialSnap.items.length} ítems principales y ${initialSnap.extras.length} adicionales registrados`,
    ],
    snapshot: initialSnap,
  };

  return [v1];
}

export async function recordNewQuoteVersion(params: {
  quoteId: string;
  previousQuote: any;
  updatedQuote: any;
  authorUsername: string;
  authorName: string;
  authorRole: string;
  actionType?: "creacion" | "edicion" | "estado" | "restauracion";
  customSummary?: string;
  ivaRate?: number;
}): Promise<QuoteVersionEntry[]> {
  const ivaRate = params.ivaRate ?? 19;
  const existingVersions = await getQuoteVersions(params.previousQuote || params.updatedQuote, ivaRate);

  const prevSnap = params.previousQuote
    ? buildSnapshot(params.previousQuote, ivaRate)
    : null;
  const nextSnap = buildSnapshot(params.updatedQuote, ivaRate);

  if (!prevSnap) {
    // Creación inicial
    const v1: QuoteVersionEntry = {
      version: 1,
      id: `v1_${Date.now()}`,
      createdAtIso: new Date().toISOString(),
      createdAtLabel: bogotaNowLong(),
      authorUsername: params.authorUsername,
      authorName: params.authorName,
      authorRole: params.authorRole,
      actionType: "creacion",
      summary:
        params.customSummary ||
        `Versión 1 · Cotización creada con ${nextSnap.items.length} equipos por $${cop(nextSnap.totalCop)} COP`,
      changes: [
        `Propuesta creada para ${nextSnap.clientName} en ${nextSnap.venue}`,
        `Total inicial con IVA: $${cop(nextSnap.totalCop)} COP`,
      ],
      snapshot: nextSnap,
    };
    const list = [v1];
    await db.appSetting.upsert({
      where: { key: versionKey(params.quoteId) },
      create: { key: versionKey(params.quoteId), value: JSON.stringify(list) },
      update: { value: JSON.stringify(list) },
    });
    return list;
  }

  const diffs = computeQuoteChanges(prevSnap, nextSnap);
  // Si no hubo ningún cambio efectivo y no es una restauración explícita, devolver versiones actuales
  if (diffs.length === 0 && params.actionType !== "restauracion") {
    return existingVersions;
  }

  const nextVersionNum = existingVersions.length + 1;
  const actionType =
    params.actionType ||
    (diffs.length === 1 && diffs[0].startsWith("Estado comercial:") ? "estado" : "edicion");

  const summary =
    params.customSummary ||
    `Versión ${nextVersionNum} · ${
      diffs.length === 1
        ? diffs[0]
        : `${diffs.length} modificaciones aplicadas (Total: $${cop(nextSnap.totalCop)} COP)`
    }`;

  const newEntry: QuoteVersionEntry = {
    version: nextVersionNum,
    id: `v${nextVersionNum}_${Date.now()}`,
    createdAtIso: new Date().toISOString(),
    createdAtLabel: bogotaNowLong(),
    authorUsername: params.authorUsername,
    authorName: params.authorName,
    authorRole: params.authorRole,
    actionType,
    summary,
    changes: diffs.length > 0 ? diffs : ["Actualización general de la cotización"],
    snapshot: nextSnap,
  };

  const updatedList = [...existingVersions, newEntry];
  await db.appSetting.upsert({
    where: { key: versionKey(params.quoteId) },
    create: { key: versionKey(params.quoteId), value: JSON.stringify(updatedList) },
    update: { value: JSON.stringify(updatedList) },
  });

  return updatedList;
}
