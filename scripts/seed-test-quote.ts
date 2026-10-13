// Crea una cotización de PRUEBA con descripción larga + adicionales para
// verificar el PDF (nombre de archivo, «mostrar más...») y la versión web.
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const LONG_DESC =
  "4 opciones de sonido evox para una tarima de 5metros cuadros, eso incluye la instalacion los ingenieros y toda la capicidad tecnica que vamos a utilizar en medio de un evetno de esa magitud 100% un trabajo de calidad un trabajo que garantizamos para entregarte como cliente la mejor calidad.";

async function main() {
  const existing = await db.quote.findFirst({ where: { clientName: "Carlos Puello" } });
  if (existing) {
    console.log("Ya existe:", JSON.stringify({ id: existing.id, token: existing.shareToken, number: existing.number }));
    return;
  }
  const q = await db.quote.create({
    data: {
      number: 1586,
      clientCode: "CL-0001",
      clientName: "Carlos Puello",
      clientEmail: "carlos@hotmail.com",
      clientPhone: "321 555 8899",
      eventType: "Bodas",
      eventDate: "19 de diciembre 2026",
      venue: "Museo Naval",
      issueDate: "8 de octubre de 2026 a las 5:00 p. m.",
      dueDate: "23 de octubre de 2026",
      items: JSON.stringify([
        { categoryKey: "ilum-ambiental", itemName: "Par LED plug & play", description: "Par LED inalámbrico recargable", qty: 40, unitPrice: 42000 },
        { categoryKey: "monitoreo", itemName: "In-Ear Sennheiser G4", description: "", qty: 5, unitPrice: 50000 },
        { categoryKey: "tarimas", itemName: "Tijera 100 cm", description: "", qty: 5, unitPrice: 120000 },
        { categoryKey: "sonido-profesional", itemName: "RCF EVOX 12", description: LONG_DESC, qty: 4, unitPrice: 0 },
      ]),
      extras: JSON.stringify([
        { categoryKey: "energia", itemName: "Planta / generador 40 kVA", description: "", qty: 1, unitPrice: 5100000 },
      ]),
      terms: "La propuesta se hará efectiva al cancelar el 30% inicial del valor total. El otro 70% se recibirá 7 días antes del evento.\nEsta propuesta tiene validez de 15 días a partir de su fecha de expedición.\nLa cena de staff deberá ser suministrada por el contratante.\nLa propuesta cubre 8 horas de servicio.\nSe requiere de un día previo de montaje.",
    },
  });
  console.log("Creada:", JSON.stringify({ id: q.id, number: q.number }));
}

main().finally(() => db.$disconnect());
