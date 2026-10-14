// Verifica las tablas existentes en la BD (usar: npx tsx scripts/check_tables.ts)
import { PrismaClient } from "@prisma/client";

async function main() {
  const prisma = new PrismaClient();
  const tables = await prisma.$queryRawUnsafe<{ name: string }[]>(
    "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name"
  );
  console.log("Tablas:", tables.map((t) => t.name).join(", "));
  const [leads, gallery, quotes, inventory, settings] = await Promise.all([
    prisma.lead.count(),
    prisma.galleryItem.count(),
    prisma.quote.count(),
    prisma.inventoryItem.count(),
    prisma.appSetting.count(),
  ]);
  console.log(`leads=${leads} galleryItems=${gallery} quotes=${quotes} inventory=${inventory} settings=${settings}`);
  await prisma.$disconnect();
}

main().catch(console.error);
