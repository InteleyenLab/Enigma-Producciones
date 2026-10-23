// Registro de autoría / atribución de asesores en cotizaciones.
import { db } from "@/lib/db";

export interface QuoteAuthorRecord {
  quoteId: string;
  authorUsername: string;
  authorName: string;
  authorRoleName: string;
  createdAt: string;
}

const AUTHORS_DATA_KEY = "enigma_quote_authors_v1";

export async function loadQuoteAuthorsMap(): Promise<Record<string, QuoteAuthorRecord>> {
  const row = await db.appSetting.findUnique({ where: { key: AUTHORS_DATA_KEY } }).catch(() => null);
  if (!row?.value) return {};
  try {
    return JSON.parse(row.value);
  } catch {
    return {};
  }
}

export async function saveQuoteAuthorsMap(map: Record<string, QuoteAuthorRecord>): Promise<void> {
  const value = JSON.stringify(map);
  await db.appSetting.upsert({
    where: { key: AUTHORS_DATA_KEY },
    create: { key: AUTHORS_DATA_KEY, value },
    update: { value },
  }).catch(() => {});
}

export async function recordQuoteAuthor(params: {
  quoteId: string;
  username: string;
  displayName: string;
  roleName: string;
}): Promise<void> {
  const map = await loadQuoteAuthorsMap();
  map[params.quoteId] = {
    quoteId: params.quoteId,
    authorUsername: params.username,
    authorName: params.displayName,
    authorRoleName: params.roleName,
    createdAt: new Date().toISOString(),
  };
  await saveQuoteAuthorsMap(map);
}
