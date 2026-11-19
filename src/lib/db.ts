import "server-only";
import { PrismaClient } from '@prisma/client';
import path from 'node:path';
import fs from 'node:fs';

function getDatabaseUrl(): string {
  if (process.env.DATABASE_URL) {
    const url = process.env.DATABASE_URL.trim();
    if (
      url.startsWith('mysql:') ||
      url.startsWith('mysql2:') ||
      url.startsWith('postgresql:') ||
      url.startsWith('postgres:')
    ) {
      return url;
    }
    if (url.startsWith('file:')) {
      const rawPath = url.replace(/^file:/, '');
      const absPath = path.isAbsolute(rawPath) ? rawPath : path.resolve(process.cwd(), rawPath);
      if (fs.existsSync(absPath)) {
        return `file:${absPath}`;
      }
    }
  }

  // 2. Rutas canónicas en orden de prioridad para entornos locales SQLite
  const candidates = [
    path.resolve(process.cwd(), 'db/custom.db'),
    '/app/applet/db/custom.db',
    '/app/db/custom.db',
    path.resolve(process.cwd(), 'prisma/custom.db'),
  ];

  for (const p of candidates) {
    if (fs.existsSync(p)) {
      return `file:${p}`;
    }
  }

  // 3. Crear directorio por defecto si no existe
  const defaultPath = path.resolve(process.cwd(), 'db/custom.db');
  const dir = path.dirname(defaultPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return `file:${defaultPath}`;
}

const resolvedDbUrl = getDatabaseUrl();
process.env.DATABASE_URL = resolvedDbUrl;

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
  initialized?: boolean;
};

let dbInstance: any;

try {
  dbInstance =
    globalForPrisma.prisma ??
    new PrismaClient({
      log: ['error', 'warn'],
      datasources: {
        db: {
          url: resolvedDbUrl,
        },
      },
    });
} catch (e) {
  console.warn('[AI Studio] Database not connected — using mock', e);
  const noOp: Record<string, any> = {
    findMany: async () => [],
    findFirst: async () => null,
    findUnique: async () => null,
    count: async () => 0,
    create: async (d: any) => d?.data ?? {},
    update: async (d: any) => d?.data ?? {},
    delete: async () => ({}),
    upsert: async (d: any) => d?.create ?? d?.update ?? {},
  };
  dbInstance = new Proxy({}, {
    get: (_, model) => {
      if (model === '$disconnect' || model === '$connect') return async () => {};
      return new Proxy({}, {
        get: (_, method) => noOp[method as string] ?? (async () => null),
      });
    },
  });
}

/** Auto-inicialización / resguardo: garantiza que Carlos Puello (#1586) y CL-0001 siempre existan si la base de datos está vacía */
async function ensureInitialData(client: any) {
  if (globalForPrisma.initialized || !(client instanceof PrismaClient)) return;
  globalForPrisma.initialized = true;

  try {
    // Auto-migración no destructiva de columnas para GalleryItem (SQLite y MySQL)
    const galleryCols = [
      "venueEs",
      "venueEn",
      "year",
      "attendance",
      "sound",
      "lighting",
      "video",
      "fx",
      "rigging",
    ];
    for (const c of galleryCols) {
      await (client as any).$executeRawUnsafe(`ALTER TABLE GalleryItem ADD COLUMN ${c} TEXT DEFAULT ''`).catch(() => {});
      await (client as any).$executeRawUnsafe(`ALTER TABLE \`GalleryItem\` ADD COLUMN \`${c}\` TEXT NULL`).catch(() => {});
    }

    const quoteCount = await client.quote.count().catch(() => 0);
    if (quoteCount === 0) {
      console.log('[db] Inicializando datos base: cotización #1586 y cliente Carlos Puello...');

      let c = await client.client.findFirst({ where: { code: 'CL-0001' } }).catch(() => null);
      if (!c) {
        c = await client.client.create({
          data: {
            code: 'CL-0001',
            name: 'Carlos Puello',
            phone: '321 555 8899',
            email: 'carlos@hotmail.com',
          },
        }).catch(() => null);
      }

      await client.quote.create({
        data: {
          number: 1586,
          clientCode: 'CL-0001',
          clientName: 'Carlos Puello',
          clientPhone: '321 555 8899',
          clientEmail: 'carlos@hotmail.com',
          eventType: 'Bodas',
          eventDate: '19 de diciembre 2026',
          venue: 'Museo Naval',
          issueDate: '8 de octubre de 2026 a las 5:00 p. m.',
          dueDate: '23 de octubre de 2026',
          items: JSON.stringify([
            { categoryKey: 'ilum-ambiental', itemName: 'Reflectores LED 3 W', description: '', qty: 1, unitPrice: 60000 },
            { categoryKey: 'energia', itemName: 'UPS Star Tec', description: '', qty: 1, unitPrice: 20000 },
          ]),
          extras: JSON.stringify([
            { categoryKey: 'pistas', itemName: 'Pista tablero MDF', description: '', qty: 1, unitPrice: 22222 },
          ]),
          terms: [
            'La propuesta se hará efectiva al cancelar el 30% inicial del valor total. El otro 70% se recibirá 7 días antes del evento.',
            'Esta propuesta tiene validez de 15 días a partir de su fecha de expedición.',
            'La cena de staff deberá ser suministrada por el contratante.',
            'La propuesta cubre 8 horas de servicio.',
            'Se requiere de un día previo de montaje.',
          ].join('\n'),
          status: 'borrador',
        },
      }).catch((e: any) => console.error('[db] Error creating initial quote:', e));
    }

    const clientCount = await client.client.count().catch(() => 0);
    if (clientCount === 0) {
      await client.client.create({
        data: {
          code: 'CL-0001',
          name: 'Carlos Puello',
          phone: '321 555 8899',
          email: 'carlos@hotmail.com',
        },
      }).catch(() => null);
    }
  } catch (err) {
    console.error('[db] Error en ensureInitialData:', err);
  }
}

if (dbInstance instanceof PrismaClient) {
  ensureInitialData(dbInstance);
}

export const db = dbInstance;

if (process.env.NODE_ENV !== 'production' && typeof PrismaClient !== 'undefined' && dbInstance instanceof PrismaClient) {
  globalForPrisma.prisma = dbInstance;
}