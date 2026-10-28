import { NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

export const DEFAULT_GALLERY = [
  // Bodas
  { id: 1, url: "/images/gallery/portafolio_p1_0.jpg", category: "bodas", titleEs: "Recepción nupcial bajo las estrellas", titleEn: "Wedding reception under the stars", order: 1, active: true },
  { id: 2, url: "/images/gallery/portafolio_p3_0.jpg", category: "bodas", titleEs: "Mesa imperial con show de luces", titleEn: "Imperial table with light show", order: 2, active: true },
  { id: 3, url: "/images/gallery/portafolio_p5_1.jpg", category: "bodas", titleEs: "Arañas de cristal y cielo estrellado", titleEn: "Crystal chandeliers and starry sky", order: 3, active: true },
  { id: 4, url: "/images/gallery/stock_boda_1.jpg", category: "bodas", titleEs: "Cena de jardín con guirnaldas cálidas", titleEn: "Garden dinner with warm string lights", order: 4, active: true },
  { id: 5, url: "/images/gallery/stock_boda_2.jpg", category: "bodas", titleEs: "Ambientación arquitectónica colonial", titleEn: "Colonial architectural illumination", order: 5, active: true },
  { id: 6, url: "/images/gallery/portafolio_p2_0.jpg", category: "bodas", titleEs: "Terraza con cortina de micro-leds", titleEn: "Terrace with curtain of micro-leds", order: 6, active: true },
  
  // Quinceañeras
  { id: 7, url: "/images/gallery/stock_quince_1.jpg", category: "quinceaneras", titleEs: "Lounge temático y pista de baile", titleEn: "Themed lounge and dance floor", order: 7, active: true },
  { id: 8, url: "/images/gallery/stock_quince_2.jpg", category: "quinceaneras", titleEs: "Producción central de quinceañera", titleEn: "Central birthday production", order: 8, active: true },
  { id: 9, url: "/images/gallery/stock_quince_3.jpg", category: "quinceaneras", titleEs: "Gran salón con pantallas LED P2.9", titleEn: "Grand ballroom with P2.9 LED screens", order: 9, active: true },
  
  // Corporativos
  { id: 10, url: "/images/gallery/portafolio_p7_2.jpg", category: "corporativos", titleEs: "Gala empresarial en patio colonial", titleEn: "Corporate gala in colonial courtyard", order: 10, active: true },
  { id: 11, url: "/images/gallery/portafolio_p8_3.jpg", category: "corporativos", titleEs: "Escenario principal con pantallas LED", titleEn: "Main stage with LED displays", order: 11, active: true },
  { id: 12, url: "/images/gallery/portafolio_p4_1.jpg", category: "corporativos", titleEs: "Show de luces para lanzamiento", titleEn: "Product launch lighting show", order: 12, active: true },
  { id: 13, url: "/images/gallery/stock_corp_1.jpg", category: "corporativos", titleEs: "Conferencia internacional de negocios", titleEn: "International business conference", order: 13, active: true },
  { id: 14, url: "/images/gallery/stock_corp_2.jpg", category: "corporativos", titleEs: "Gran formato en vivo para congresos", titleEn: "Large live congress format", order: 14, active: true },
  { id: 15, url: "/images/gallery/portafolio_p6_1.jpg", category: "corporativos", titleEs: "Haces de luz robótica Beam en vivo", titleEn: "Live Beam robotic lighting", order: 15, active: true },
  
  // Grados
  { id: 16, url: "/images/gallery/grad_1.jpg", category: "grados", titleEs: "Fiesta de promoción PROM", titleEn: "Prom graduation celebration", order: 16, active: true },
  { id: 17, url: "/images/gallery/grad_2.jpg", category: "grados", titleEs: "Gala ceremonial con tarima y banda", titleEn: "Ceremonial gala with stage and band", order: 17, active: true },
  { id: 18, url: "/images/gallery/grad_3.jpg", category: "grados", titleEs: "Celebración de graduación: DJ y efectos", titleEn: "Graduation celebration: DJ and FX", order: 18, active: true },
];

export async function GET() {
  try {
    const items = await db.galleryItem.findMany({
      where: { active: true },
      orderBy: { order: "asc" },
    });
    
    // Si la base de datos está vacía en producción, suministrar el catálogo enriquecido
    if (!items || items.length === 0) {
      return NextResponse.json({ items: DEFAULT_GALLERY });
    }
    
    return NextResponse.json({ items });
  } catch (e) {
    console.error("GET /api/gallery error, using robust fallback", e);
    return NextResponse.json({ items: DEFAULT_GALLERY });
  }
}
