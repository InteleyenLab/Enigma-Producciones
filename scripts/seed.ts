// Datos iniciales: servicios del portafolio ENIGMA + galería con fotos reales
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

const services = [
  {
    slug: "iluminacion",
    nameEs: "Iluminación Profesional",
    nameEn: "Professional Lighting",
    descEs: "Conceptos modernos de iluminación y ambientación manejados por personal capacitado. Show de luces que transforma cada espacio.",
    descEn: "Modern lighting and ambience concepts handled by trained staff. Light shows that transform every space.",
    icon: "lightbulb",
    features: JSON.stringify([
      "Luces móviles Chauvet",
      "Barras LED y Par LED",
      "Luces Edison y ferias",
      "Cortinas de luces",
      "Lámparas de mimbres",
      "Show de luces",
    ]),
    order: 1,
  },
  {
    slug: "sonido",
    nameEs: "Sonido Profesional",
    nameEn: "Professional Sound",
    descEs: "Sistemas de audio de alta tecnología para que usted y sus invitados vivan la mejor experiencia sonora durante todo el evento.",
    descEn: "High-tech audio systems so you and your guests enjoy the best sound experience throughout the event.",
    icon: "speaker",
    features: JSON.stringify([
      "Sistema line array RFC",
      "Subwoofers profesionales",
      "Consolas digitales",
      "Sistemas de monitoreo",
      "Micrófonos Shure",
      "DJs profesionales",
    ]),
    order: 2,
  },
  {
    slug: "efectos",
    nameEs: "Efectos Especiales",
    nameEn: "Special Effects",
    descEs: "Pioneros en la innovación de conceptos de efectos especiales. Momentos que sorprenden y se recuerdan para siempre.",
    descEn: "Pioneers in innovative special effects concepts. Moments that surprise and are remembered forever.",
    icon: "flame",
    features: JSON.stringify([
      "Cryo jets y pistolas CO2",
      "Sparkular (chispas frías)",
      "Máquinas de humo bajo",
      "Hazer y humo convencional",
    ]),
    order: 3,
  },
  {
    slug: "pantallas",
    nameEs: "Pantallas LED",
    nameEn: "LED Screens",
    descEs: "Escenarios de gran impacto visual que hacen que sus eventos tengan un factor diferencial inolvidable.",
    descEn: "High-impact visual stages that give your events an unforgettable differential factor.",
    icon: "monitor",
    features: JSON.stringify([
      "Pantallas LED de gran formato",
      "Visuales y animaciones",
      "Transmisión en vivo",
      "Scenografía digital",
    ]),
    order: 4,
  },
  {
    slug: "tarimas",
    nameEs: "Tarimas y Estructuras",
    nameEn: "Stages & Structures",
    descEs: "Estructuras certificadas y pasarelas montadas con los más altos estándares de seguridad y acabado.",
    descEn: "Certified structures and runways built to the highest safety and finishing standards.",
    icon: "layers",
    features: JSON.stringify([
      "Estructuras certificadas",
      "Trimalla",
      "Pasarelas y tarimas",
      "Montaje seguro",
    ]),
    order: 5,
  },
  {
    slug: "dj",
    nameEs: "DJs Profesionales",
    nameEn: "Professional DJs",
    descEs: "DJs con experiencia en bodas, quinceañeras y eventos corporativos que leen el ambiente y mantienen la pista llena.",
    descEn: "DJs experienced in weddings, quinceañeras and corporate events who read the room and keep the dance floor full.",
    icon: "disc-3",
    features: JSON.stringify([
      "DJs con experiencia",
      "Repertorio a tu medida",
      "Mezcla en vivo",
      "Cabina completa",
    ]),
    order: 6,
  },
];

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
];

async function main() {
  const svcCount = await db.service.count();
  if (svcCount === 0) {
    for (const s of services) await db.service.create({ data: s });
    console.log(`Servicios creados: ${services.length}`);
  } else {
    console.log(`Servicios ya existen: ${svcCount}`);
  }

  const galCount = await db.galleryItem.count();
  if (galCount === 0) {
    for (const g of gallery) await db.galleryItem.create({ data: g });
    console.log(`Galería creada: ${gallery.length}`);
  } else {
    console.log(`Galería ya existe: ${galCount}`);
  }
}

main().catch(console.error).finally(() => db.$disconnect());
