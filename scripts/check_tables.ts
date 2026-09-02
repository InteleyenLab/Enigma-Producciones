// Verifica las tablas existentes en la BD (usar: bun scripts/check_tables.ts)
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();
const tables = await prisma.$queryRawUnsafe<{ name: string }[]>(
  "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
);
console.log("Tablas:", tables.map((t) => t.name).join(", "));
const [leads, gallery] = await Promise.all([prisma.lead.count(), prisma.galleryItem.count()]);
console.log(`leads=${leads} galleryItems=${gallery}`);
await prisma.$disconnect();
