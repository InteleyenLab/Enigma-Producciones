// Script de importación masiva de inventario para ENIGMA Producciones
// Ejecutar: node scripts/import_inventory.mjs [ruta_archivo.csv|json] [--replace]
import fs from "node:fs";
import path from "node:path";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const INVENTORY_CATEGORIES = [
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

const CATEGORY_MAP = new Map();
for (const cat of INVENTORY_CATEGORIES) {
  CATEGORY_MAP.set(cat.key.toLowerCase(), cat.key);
  CATEGORY_MAP.set(cat.label.toLowerCase(), cat.key);
  CATEGORY_MAP.set(cat.label.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""), cat.key);
}
CATEGORY_MAP.set("sonido", "sonido-profesional");
CATEGORY_MAP.set("audio", "sonido-profesional");
CATEGORY_MAP.set("iluminacion", "ilum-ambiental");
CATEGORY_MAP.set("luces", "ilum-ambiental");
CATEGORY_MAP.set("pantallas", "pantallas-led");
CATEGORY_MAP.set("tarima", "tarimas");
CATEGORY_MAP.set("dj", "dj-booth");
CATEGORY_MAP.set("planta", "energia");
CATEGORY_MAP.set("generador", "energia");
CATEGORY_MAP.set("in-ear", "monitoreo");

function normalizeCategory(raw) {
  const clean = (raw || "").trim().toLowerCase();
  const normalized = clean.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return CATEGORY_MAP.get(clean) || CATEGORY_MAP.get(normalized) || "otros";
}

async function main() {
  const args = process.argv.slice(2);
  const shouldReplace = args.includes("--replace");
  const filePath = args.find((a) => !a.startsWith("--"));

  let content = "";
  if (filePath && fs.existsSync(filePath)) {
    console.log(`Leyendo archivo: ${filePath}`);
    content = fs.readFileSync(filePath, "utf-8");
  } else {
    console.log("No se especificó archivo. Usando catálogo oficial predeterminado de ENIGMA...");
    content = `Categoria | Nombre | Descripcion | Precio | Unidad
ilum-ambiental | Reflectores LED 3 W | Iluminación perimetral y decorativa de muros | 25000 | unidad
ilum-ambiental | Reflectores LED inalámbricos | Batería recargable 8h para lugares sin tomas | 45000 | unidad
ilum-ambiental | Luces pinspot | Destacado puntual de centros de mesa y pasteles | 20000 | unidad
ilum-ambiental | Bombillo vintage | Guirnaldas tipo filamento Edison para ambiente cálido | 80000 | tramo
ilum-ambiental | Luces de feria | Cielo de luces tipo festival o feria | 120000 | tramo
ilum-ambiental | Canastos | Lámparas colgantes artesanales con iluminación cálida | 35000 | unidad
ilum-escenario | Barras LED | Bañadores de luz para escenario o fondos | 50000 | unidad
ilum-escenario | Luces robóticas Beam 7R | Cabezas móviles con prisma, gobos y efectos aéreos | 90000 | unidad
ilum-escenario | Optiled | Luces ópticas de alta definición para escenario | 40000 | unidad
ilum-escenario | Reflectores LED para escenario | Par LED potentes para lavado de tarima | 35000 | unidad
ilum-escenario | Luces Mantis (250 W) | Luces de alta potencia para impacto visual | 110000 | unidad
ilum-escenario | Luces caldero redondo | Foco vintage teatral de alto impacto | 80000 | unidad
ilum-escenario | Color estrai | Efecto lumínico envolvente y rítmico | 65000 | unidad
ilum-escenario | Patt 575 W + RGB LEDs | Luz de diseño retro cálida con halo RGB | 130000 | unidad
ilum-escenario | Estrobo STM12 (1200 W) | Flash estroboscópico de alta velocidad para shows | 95000 | unidad
ilum-escenario | Consola de luces Obsidian NX-P (ONYX) | Control DMX computarizado profesional en vivo | 350000 | día
sonido-profesional | RCF EVOX 12 | Sistema activo de columna y subwoofer 1400 W | 280000 | unidad
sonido-profesional | AudioCenter HDL 20-A (Line Array activo) | Módulo line array de 2 vías activo para grandes audiencias | 320000 | unidad
sonido-profesional | AudioCenter MA118 (bajo activo 18", 2000 W) | Subwoofer de alta presión sonora 2000 W | 260000 | unidad
sonido-profesional | AudioCenter S3218A (bajo activo 18", 4000 W) | Subwoofer doble 18" de ultra baja frecuencia | 420000 | unidad
sonido-profesional | Kit micrófonos batería Shure PGADrumKit7 | Set de 7 micrófonos especializados para percusión | 150000 | día
sonido-profesional | Bajos AudioCenter | Refuerzo de graves para pista y agrupaciones en vivo | 220000 | unidad
sonido-ambiental | Playlist | Selección musical automatizada según el momento del evento | 180000 | evento
sonido-ambiental | Sonido para dúo | PA compacto + micrófonos para presentación acústica | 280000 | evento
sonido-ambiental | Sonido para trío | Sistema balanceado para formato instrumental mediano | 350000 | evento
sonido-ambiental | Sonido para solista | Monitoreo + micrófono profesional para cantante o solista | 220000 | evento
sonido-ambiental | Son cubano | Cobertura acústica para agrupación en vivo | 450000 | evento
sonido-ambiental | Sonido ceremonia | Sistema discreto con micrófonos inalámbricos para votos | 320000 | evento
sonido-ambiental | Sonido coctel | Música ambiental y locución para bienvenida de invitados | 290000 | evento
sonido-ambiental | Sonido para cena | Cobertura envolvente a volumen moderado | 290000 | evento
dj-booth | Mesa DJ capitoneada blanca | Mobiliario elegante capitoneado blanco para DJ | 180000 | día
dj-booth | Mesa DJ capitoneada negra | Mobiliario elegante capitoneado negro | 180000 | día
dj-booth | Mesa DJ nut | Estructura vanguardista acabado amaderado nogal | 210000 | día
dj-booth | DJ Booth pantalla LED | Cabina con pantalla LED frontal para visuales personalizados | 650000 | día
estructuras | Estructura boonie | Soporte curvo o especial para escenografía | 200000 | día
estructuras | Truss 29×29 cm — 0.50 m | Tramo en aluminio estructural certificado | 25000 | tramo
estructuras | Truss 29×29 cm — 1 m | Tramo en aluminio 1 metro | 35000 | tramo
estructuras | Truss 29×29 cm — 2 m | Tramo en aluminio 2 metros | 50000 | tramo
estructuras | Truss 29×29 cm — 3 m | Tramo en aluminio 3 metros | 70000 | tramo
efectos | Volcán de chispas frías | Disparos de pirotecnia fría no inflamable para interiores | 90000 | disparo
efectos | Pistola CO2 | Cañón manual de gas criogénico para clímax de fiesta | 180000 | carga
efectos | Humo convencional | Máquina de niebla para realce de rayos de luz | 65000 | servicio
efectos | Humo bajo | Efecto nube rasa por suelo para primer baile de novios o quinceañera | 240000 | servicio
efectos | Criojets | Disparadores automáticos de chorros de CO2 sincronizados | 260000 | pareja
efectos | Sparkulars | Máquina de chispas continuas controlable por DMX | 280000 | unidad
pantallas-led | Pantalla LED (medida por evento) | Pantalla LED P3.91 para interiores o exteriores con video mapping | 1200000 | día
pantallas-led | Procesador de video BX100 | Scaler y switcher de señales de video multimedios | 250000 | día
tarimas | Tarima (medida por evento) | Plataforma modular antideslizante con faldón negro | 550000 | montaje
tarimas | Tijera 60 cm | Base estructural tijera altura 60 centímetros | 40000 | unidad
tarimas | Tijera 100 cm | Base estructural tijera altura 1 metro | 50000 | unidad
tarimas | Tablero 120×120 cm | Módulo madera contrachapada de alto tráfico | 45000 | unidad
tarimas | Escalera | Acceso de 2 o 3 peldaños con barandilla | 60000 | unidad
backdrop | Backdrop | Estructura y telón de fondo decorativo para fotos o tarima | 220000 | día
backdrop | Cortina negra | Fondo negro en tela ignífuga para aforamiento | 90000 | tramo
backdrop | Cortina LED | Telón con estrellas y patrones LED dinámicos | 240000 | día
pistas | Módulo pista vidrio 100×100 | Pista iluminada de cristal templado de alta resistencia | 65000 | módulo
pistas | Módulo pista MDF personalizada | Pista vinilada con diseño personalizado de los novios | 55000 | módulo
pistas | Pasarela o pista | Configuración alargada para desfiles o cortejo nupcial | 450000 | día
energia | Distribuidor de corriente | Tablero eléctrico con protecciones termomagnéticas | 120000 | día
energia | Planta / generador 10 kVA | Respaldo silencioso para sonido e iluminación básica | 750000 | día
energia | Planta / generador 40 kVA | Planta eléctrica diésel para producción completa | 1500000 | día
energia | Planta / generador mayor a 40 kVA | Generador de gran capacidad para megaeventos | 2200000 | día
monitoreo | Monitor Yorkville | Monitor de piso de alta fidelidad para músicos | 90000 | unidad
monitoreo | LD Systems MON 15 A G3 | Monitor coaxial activo 15 pulgadas para escenario | 120000 | unidad
monitoreo | In-Ear Sennheiser G4 | Sistema inalámbrico de monitoreo personal intrauditivo | 140000 | unidad
monitoreo | In-Ear Sennheiser P2 | Receptor y auriculares estéreo de monitoreo | 110000 | unidad
monitoreo | Planta de bajo Fender | Amplificador profesional para bajo eléctrico | 160000 | día`;
  }

  const lines = content.split("\n").map((l) => l.trim()).filter(Boolean);
  const items = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (i === 0 && (line.toLowerCase().includes("categoria") || line.toLowerCase().includes("nombre"))) continue;
    let parts = [];
    if (line.includes("|")) parts = line.split("|");
    else if (line.includes("\t")) parts = line.split("\t");
    else if (line.includes(";")) parts = line.split(";");
    else parts = line.split(",");

    const clean = parts.map((p) => p.trim());
    if (clean.length < 2) continue;

    const cat = normalizeCategory(clean[0] || "");
    const name = clean[1] || "";
    if (!name) continue;
    const desc = clean[2] || "";
    const price = parseInt((clean[3] || "0").replace(/[^\d]/g, ""), 10) || 0;
    const unit = clean[4] || "unidad";

    items.push({
      category: cat,
      name,
      description: desc,
      unitPrice: price,
      unit,
      active: true,
    });
  }

  console.log(`Detectados ${items.length} equipos clasificados por categoría.`);
  if (items.length === 0) {
    console.log("No hay ítems para importar.");
    return;
  }

  if (shouldReplace) {
    console.log("Modo --replace: eliminando inventario previo...");
    await prisma.inventoryItem.deleteMany();
  }

  const last = await prisma.inventoryItem.findFirst({ orderBy: { order: "desc" } });
  let order = (last?.order ?? 0) + 1;

  for (const it of items) {
    await prisma.inventoryItem.create({
      data: {
        category: it.category,
        name: it.name,
        description: it.description,
        unitPrice: it.unitPrice,
        unit: it.unit,
        order: order++,
        active: it.active,
      },
    });
  }

  const total = await prisma.inventoryItem.count();
  console.log(`✅ ¡Importación completada con éxito! Total de equipos en catálogo: ${total}.`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
