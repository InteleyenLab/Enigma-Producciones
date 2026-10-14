import { PrismaClient } from '@prisma/client'

if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = "file:../db/custom.db";
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

let dbInstance: any;

try {
  dbInstance =
    globalForPrisma.prisma ??
    new PrismaClient({
      log: ['error', 'warn'],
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

export const db = dbInstance;

if (process.env.NODE_ENV !== 'production' && typeof PrismaClient !== 'undefined' && dbInstance instanceof PrismaClient) {
  globalForPrisma.prisma = dbInstance;
}