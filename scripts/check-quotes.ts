import { PrismaClient } from "@prisma/client";
const db = new PrismaClient();
const rows = await db.quote.findMany({ select: { number: true, clientName: true, items: true, extras: true } });
for (const q of rows) console.log(`#${q.number}`, q.clientName, "| items:", q.items.slice(0, 60), "| extras:", q.extras.slice(0, 40));
console.log("total:", rows.length);
await db.$disconnect();
