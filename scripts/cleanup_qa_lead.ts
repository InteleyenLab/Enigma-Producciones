// Elimina el lead de prueba del QA (usar: bun scripts/cleanup_qa_lead.ts)
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
const r = await prisma.lead.deleteMany({ where: { phone: "3001234567" } });
console.log("Leads de prueba eliminados:", r.count);
await prisma.$disconnect();
