// Seed de la app interna: inventario de equipos ENIGMA + configuración.
// Ejecutar: bun scripts/seed-interno.ts
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

// ─── Categorías del inventario ───────────────────────────────────────────────
const CATEGORIES: { key: string; label: string }[] = [
  { key: "ilum-ambiental", label: "Iluminación ambiental" },
  { key: "ilum-escenario", label: "Iluminación de escenario" },
  { key: "sonido-profesional", label: "Sonido profesional" },
  { key: "sonido-ambiental", label: "Sonido ambiental" },
  { key: "dj-booth", label: "DJ Booth" },
  { key: "estructuras", label: "Estructuras" },
  { key: "efectos", label: "Efectos especiales" },
  { key: "pantallas-led", label: "Pantallas LED" },
  { key: "tarimas", label: "Tarimas y plataformas" },
  { key: "backdrop", label: "Backdrop y cortinas" },
  { key: "pistas", label: "Pistas de baile y pasarela" },
  { key: "energia", label: "Energía" },
  { key: "monitoreo", label: "Monitoreo e in-ear" },
  { key: "otros", label: "Otros" },
];

// ─── Ítems base (referencias reales de ENIGMA) ──────────────────────────────
// NOTA: los campos marcados "(por confirmar)" quedan editables desde Configuración.
const ITEMS: { category: string; name: string; description?: string }[] = [
  // Iluminación ambiental
  { category: "ilum-ambiental", name: "Reflectores LED 3 W" },
  { category: "ilum-ambiental", name: "Reflectores LED inalámbricos" },
  { category: "ilum-ambiental", name: "Luces pinspot" },
  { category: "ilum-ambiental", name: "Bombillo vintage" },
  { category: "ilum-ambiental", name: "Luces de feria" },
  { category: "ilum-ambiental", name: "Canastos" },

  // Iluminación de escenario
  { category: "ilum-escenario", name: "Barras LED" },
  { category: "ilum-escenario", name: "Luces robóticas" },
  { category: "ilum-escenario", name: "Optiled" },
  { category: "ilum-escenario", name: "Reflectores LED" },
  { category: "ilum-escenario", name: "Luces Mantis (250 W)" },
  { category: "ilum-escenario", name: "Luces caldero redondo" },
  { category: "ilum-escenario", name: "Color estrai" },
  { category: "ilum-escenario", name: "Patt 575 W + RGB LEDs" },
  { category: "ilum-escenario", name: "Estrobo STM12 (1200 W)" },
  { category: "ilum-escenario", name: "Consola de luces Obsidian NX-P (ONYX)" },

  // Sonido profesional
  { category: "sonido-profesional", name: "RCF EVOX 12" },
  { category: "sonido-profesional", name: "AudioCenter HDL 20-A (módulo line array activo)" },
  { category: "sonido-profesional", name: "AudioCenter MA118 (bajo activo 18\", 2000 W)" },
  { category: "sonido-profesional", name: "AudioCenter S3218A (bajo activo 18\", 4000 W)" },
  { category: "sonido-profesional", name: "Kit micrófonos batería Shure PGADrumKit7" },
  { category: "sonido-profesional", name: "Bajos AudioCenter (potencia por confirmar)" },

  // Sonido ambiental
  { category: "sonido-ambiental", name: "Playlist" },
  { category: "sonido-ambiental", name: "Sonido para dúo" },
  { category: "sonido-ambiental", name: "Sonido para trío" },
  { category: "sonido-ambiental", name: "Sonido para solista" },
  { category: "sonido-ambiental", name: "Son cubano" },
  { category: "sonido-ambiental", name: "Sonido ceremonia" },
  { category: "sonido-ambiental", name: "Sonido coctel" },
  { category: "sonido-ambiental", name: "Sonido para cena" },

  // DJ Booth
  { category: "dj-booth", name: "Mesa DJ capitoneada blanca" },
  { category: "dj-booth", name: "Mesa DJ capitoneada negra" },
  { category: "dj-booth", name: "Mesa DJ nut" },
  { category: "dj-booth", name: "DJ Booth pantalla LED" },

  // Estructuras
  { category: "estructuras", name: "Estructura boonie" },
  { category: "estructuras", name: "Truss 29×29 cm — 0.50 m" },
  { category: "estructuras", name: "Truss 29×29 cm — 1 m" },
  { category: "estructuras", name: "Truss 29×29 cm — 2 m" },
  { category: "estructuras", name: "Truss 29×29 cm — 3 m" },

  // Efectos especiales
  { category: "efectos", name: "Volcán de chispas frías" },
  { category: "efectos", name: "Pistola CO2" },
  { category: "efectos", name: "Humo convencional" },
  { category: "efectos", name: "Humo bajo" },
  { category: "efectos", name: "Criojets" },
  { category: "efectos", name: "Sparkulars" },

  // Pantallas LED
  { category: "pantallas-led", name: "Pantalla LED (medida por evento)" },
  { category: "pantallas-led", name: "Procesador de video BX100 (marca por confirmar)" },

  // Tarimas y plataformas
  { category: "tarimas", name: "Tarima (medida por evento)" },
  { category: "tarimas", name: "Tijera 60 cm" },
  { category: "tarimas", name: "Tijera 100 cm" },
  { category: "tarimas", name: "Tablero 120×120 cm" },
  { category: "tarimas", name: "Escalera" },

  // Backdrop y cortinas
  { category: "backdrop", name: "Backdrop" },
  { category: "backdrop", name: "Cortina negra" },
  { category: "backdrop", name: "Cortina LED" },

  // Pistas de baile y pasarela
  { category: "pistas", name: "Módulo pista vidrio 100×100" },
  { category: "pistas", name: "Módulo pista MDF personalizada" },
  { category: "pistas", name: "Pasarela o pista" },

  // Energía
  { category: "energia", name: "Distribuidor de corriente" },
  { category: "energia", name: "Planta / generador 10 kVA" },
  { category: "energia", name: "Planta / generador 40 kVA" },
  { category: "energia", name: "Planta / generador mayor a 40 kVA" },

  // Monitoreo e in-ear
  { category: "monitoreo", name: "Monitor Yorkville (referencia por confirmar)" },
  { category: "monitoreo", name: "LD Systems MON 15 A G3" },
  { category: "monitoreo", name: "In-Ear Sennheiser G4" },
  { category: "monitoreo", name: "In-Ear Sennheiser P2" },
  { category: "monitoreo", name: "Planta de bajo Fender (referencia por confirmar)" },
];

// ─── Configuración inicial ───────────────────────────────────────────────────
const SETTINGS: Record<string, string> = {
  terms_default: [
    "La propuesta se hará efectiva al cancelar el 30% inicial del valor total. El otro 70% se recibirá 7 días antes del evento.",
    "Esta propuesta tiene validez de 15 días a partir de su fecha de expedición.",
    "La cena de staff deberá ser suministrada por el contratante.",
    "La propuesta cubre 8 horas de servicio.",
    "Se requiere de un día previo de montaje.",
  ].join("\n"),
  iva_rate: "19",
  validity_days: "15",
  company_name: "ENIGMA Producciones",
  company_manager: "Carlos Antonio Puello Castellón",
  company_role: "Gerente ENIGMA Producciones",
  company_phone: "320 535 1642 · 656 5010 · 653 0298",
  company_email: "Enigmaproduccionescartagena@hotmail.com",
  company_web: "www.enigmaproducciones.com",
  company_city: "Cartagena – Colombia",
};

async function main() {
  const count = await db.inventoryItem.count();
  if (count > 0) {
    console.log(`Inventario ya sembrado (${count} ítems). Nada que hacer.`);
    return;
  }
  for (const [i, it] of ITEMS.entries()) {
    await db.inventoryItem.create({
      data: {
        category: it.category,
        name: it.name,
        description: it.description ?? "",
        unitPrice: 0,
        order: i,
        active: true,
      },
    });
  }
  for (const [key, value] of Object.entries(SETTINGS)) {
    await db.appSetting.upsert({
      where: { key },
      update: { value },
      create: { key, value },
    });
  }
  console.log(`Sembrado: ${ITEMS.length} ítems de inventario + ${Object.keys(SETTINGS).length} configuraciones.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
