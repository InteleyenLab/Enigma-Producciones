// Servicio de CRM Profesional (Inspiración EspoCRM) y Atribución de Asesores.
// Almacena etapas de negociación de clientes, historial de interacciones,
// recordatorios comerciales y autoría de cotizaciones.

import { db } from "@/lib/db";
import { bogotaNowLong } from "@/lib/quote";

export type CrmStageKey =
  | "prospecto"
  | "borrador"
  | "enviada"
  | "aprobada"
  | "rechazada";

export interface CrmInteraction {
  id: string;
  type: "whatsapp" | "llamada" | "reunion" | "nota" | "etapa";
  summary: string;
  authorName: string;
  createdAtIso: string;
  createdAtLabel: string;
}

export interface CrmReminder {
  id: string;
  clientId: string;
  clientName: string;
  title: string;
  dueDateIso: string; // YYYY-MM-DD
  dueTime?: string; // HH:mm
  completed: boolean;
  assignedTo: string;
  createdAtIso: string;
}

export interface ClientCrmRecord {
  clientId: string;
  clientCode: string;
  stage: CrmStageKey;
  estimatedValueCop: number;
  assignedUsername: string;
  assignedName: string;
  notes: string;
  interactions: CrmInteraction[];
  reminders: CrmReminder[];
  updatedAtIso: string;
}

export interface QuoteAuthorRecord {
  quoteId: string;
  authorUsername: string;
  authorName: string;
  authorRole: string;
}

const CRM_DATA_KEY = "enigma_crm_records_v1";
const QUOTE_AUTHORS_KEY = "enigma_quote_authors_v1";

export async function loadCrmRecordsMap(): Promise<Record<string, ClientCrmRecord>> {
  const row = await db.appSetting.findUnique({ where: { key: CRM_DATA_KEY } }).catch(() => null);
  if (!row?.value) return {};
  try {
    const parsed = JSON.parse(row.value);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function saveCrmRecordsMap(map: Record<string, ClientCrmRecord>): Promise<void> {
  const value = JSON.stringify(map);
  await db.appSetting.upsert({
    where: { key: CRM_DATA_KEY },
    create: { key: CRM_DATA_KEY, value },
    update: { value },
  });
}

export async function loadQuoteAuthorsMap(): Promise<Record<string, QuoteAuthorRecord>> {
  const row = await db.appSetting.findUnique({ where: { key: QUOTE_AUTHORS_KEY } }).catch(() => null);
  if (!row?.value) return {};
  try {
    const parsed = JSON.parse(row.value);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

export async function recordQuoteAuthor(record: QuoteAuthorRecord): Promise<void> {
  const map = await loadQuoteAuthorsMap();
  if (!map[record.quoteId]) {
    map[record.quoteId] = record;
    const value = JSON.stringify(map);
    await db.appSetting.upsert({
      where: { key: QUOTE_AUTHORS_KEY },
      create: { key: QUOTE_AUTHORS_KEY, value },
      update: { value },
    });
  }
}

export function getDefaultCrmRecord(client: {
  id: string;
  code: string;
  name?: string;
}): ClientCrmRecord {
  return {
    clientId: client.id,
    clientCode: client.code,
    stage: "prospecto",
    estimatedValueCop: 0,
    assignedUsername: "enigma",
    assignedName: "Carlos Antonio Puello Castellón",
    notes: "",
    interactions: [],
    reminders: [],
    updatedAtIso: new Date().toISOString(),
  };
}

export async function addCrmInteraction(params: {
  clientId: string;
  clientCode: string;
  type: CrmInteraction["type"];
  summary: string;
  authorName: string;
}): Promise<ClientCrmRecord> {
  const map = await loadCrmRecordsMap();
  const current =
    map[params.clientId] ||
    getDefaultCrmRecord({ id: params.clientId, code: params.clientCode });

  const entry: CrmInteraction = {
    id: `int_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    type: params.type,
    summary: params.summary.trim().slice(0, 1000),
    authorName: params.authorName,
    createdAtIso: new Date().toISOString(),
    createdAtLabel: bogotaNowLong(),
  };

  current.interactions = [entry, ...(current.interactions || [])];
  current.updatedAtIso = new Date().toISOString();
  map[params.clientId] = current;
  await saveCrmRecordsMap(map);
  return current;
}
