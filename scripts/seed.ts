// Datos iniciales: galería con fotos reales
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const gallery = [
  // Bodas
  { url: "/images/gallery/portafolio_p1_0.jpg", category: "bodas", titleEs: "Recepción bajo las estrellas", titleEn: "Reception under the stars", order: 1 },
  { url: "/images/gallery/portafolio_p3_0.jpg", category: "bodas", titleEs: "Mesa imperial con show de luces", titleEn: "Imperial table with light show", order: 2 },
  { url: "/images/gallery/portafolio_p5_1.jpg", category: "bodas", titleEs: "Arañas de cristal al aire libre", titleEn: "Crystal chandeliers outdoors", order: 3 },
  { url: "/images/gallery/stock_boda_1.jpg", category: "bodas", titleEs: "Cena de jardín con guirnaldas", titleEn: "Garden dinner with string lights", order: 4 },
  { url: "/images/gallery/stock_boda_2.jpg", category: "bodas", titleEs: "Ambientación floral elegante", titleEn: "Elegant floral styling", order: 5 },
  { url: "/images/gallery/portafolio_p2_0.jpg", category: "bodas", titleEs: "Terraza con cortina de luces", titleEn: "Terrace with curtain of lights", order: 6 },
  // Quinceañeras
  { url: "/images/gallery/stock_quince_1.jpg", category: "quinceaneras", titleEs: "Lounge rosa soñado", titleEn: "Dreamy pink lounge", order: 7 },
  { url: "/images/gallery/stock_quince_2.jpg", titleEs: "La quinceañera protagonista", titleEn: "The birthday girl as protagonist", category: "quinceaneras", order: 8 },
  { url: "/images/gallery/stock_quince_3.jpg", category: "quinceaneras", titleEs: "Gran salón con pantallas", titleEn: "Grand ballroom with screens", order: 9 },
  // Corporativos
  { url: "/images/gallery/portafolio_p7_2.jpg", category: "corporativos", titleEs: "Evento en patio colonial", titleEn: "Event in colonial courtyard", order: 10 },
  { url: "/images/gallery/portafolio_p8_3.jpg", category: "corporativos", titleEs: "Escenario con pantallas LED", titleEn: "Stage with LED screens", order: 11 },
  { url: "/images/gallery/portafolio_p4_1.jpg", category: "corporativos", titleEs: "Show de luces corporativo", titleEn: "Corporate light show", order: 12 },
  { url: "/images/gallery/stock_corp_1.jpg", category: "corporativos", titleEs: "Conferencia con producción integral", titleEn: "Conference with full production", order: 13 },
  { url: "/images/gallery/stock_corp_2.jpg", category: "corporativos", titleEs: "Gran formato en vivo", titleEn: "Large live format", order: 14 },
  { url: "/images/gallery/portafolio_p6_1.jpg", category: "corporativos", titleEs: "Haces de luz en vivo", titleEn: "Live light beams", order: 15 },
  // Grados
  { url: "/images/gallery/grad_1.jpg", category: "grados", titleEs: "Fiesta de promoción PROM 2024", titleEn: "Prom 2024 graduation party", order: 16 },
  { url: "/images/gallery/grad_2.jpg", category: "grados", titleEs: "Gala de grados con banda en vivo", titleEn: "Graduation gala with live band", order: 17 },
  { url: "/images/gallery/grad_3.jpg", category: "grados", titleEs: "Class of 2024: DJ, pista y globos dorados", titleEn: "Class of 2024: DJ, dance floor and gold balloons", order: 18 },
];

async function main() {
  const galCount = await db.galleryItem.count();
  if (galCount === 0) {
    for (const g of gallery) await db.galleryItem.create({ data: g });
    console.log(`Galería creada: ${gallery.length}`);
  } else {
    console.log(`Galería ya existe: ${galCount}`);
  }
}

main().catch(console.error).finally(() => db.$disconnect());
