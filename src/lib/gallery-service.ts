import { db } from "@/lib/db";
import path from "node:path";
import fs from "node:fs";

export interface GalleryItemData {
  id: string;
  url: string;
  category: "bodas" | "quinceaneras" | "corporativos" | "grados" | string;
  titleEs: string;
  titleEn: string;
  order: number;
  active: boolean;
  venueEs?: string | null;
  venueEn?: string | null;
  year?: string | null;
  attendance?: string | null;
  sound?: string | null;
  lighting?: string | null;
  video?: string | null;
  fx?: string | null;
  rigging?: string | null;
  createdAt?: string | Date;
}

/** 18 fotos iniciales del portafolio con ficha técnica y dossier completo */
export const DEFAULT_GALLERY_ITEMS: Omit<GalleryItemData, "id" | "createdAt">[] = [
  // Bodas
  {
    url: "/images/gallery/portafolio_p1_0.jpg",
    category: "bodas",
    titleEs: "Recepción nupcial bajo las estrellas",
    titleEn: "Wedding reception under the stars",
    order: 1,
    active: true,
    venueEs: "Baluarte San Francisco Javier · Centro Histórico, Cartagena",
    venueEn: "San Francisco Javier Bastion · Walled City, Cartagena",
    year: "2025 – 2026",
    attendance: "180 – 350 invitados",
    sound: "Sistemas Line Array activo de 3 vías con subgraves 18\" y microfonía digital Shure SLX-D.",
    lighting: "Cabezas móviles Beam 7R, iluminación arquitectónica cálida en muros coloniales y mesa principal.",
    video: "Pantalla LED P2.9 High Definition calibrada para visuales personalizados de la pareja.",
    fx: "Criojets CO2 en hora loca y chispas frías Sparkular para primer baile nupcial.",
    rigging: "Estructura Truss en aluminio pulido certificada para intemperie frente al mar.",
  },
  {
    url: "/images/gallery/portafolio_p3_0.jpg",
    category: "bodas",
    titleEs: "Mesa imperial con show de luces",
    titleEn: "Imperial table with light show",
    order: 2,
    active: true,
    venueEs: "Baluarte San Francisco Javier · Centro Histórico, Cartagena",
    venueEn: "San Francisco Javier Bastion · Walled City, Cartagena",
    year: "2025 – 2026",
    attendance: "200 – 300 invitados",
    sound: "Sistemas Line Array activo de 3 vías con subgraves 18\" y microfonía digital Shure SLX-D.",
    lighting: "Cabezas móviles Beam 7R, iluminación arquitectónica cálida en muros coloniales y mesa principal.",
    video: "Pantalla LED P2.9 High Definition calibrada para visuales personalizados de la pareja.",
    fx: "Criojets CO2 en hora loca y chispas frías Sparkular para primer baile nupcial.",
    rigging: "Estructura Truss en aluminio pulido certificada para intemperie frente al mar.",
  },
  {
    url: "/images/gallery/portafolio_p5_1.jpg",
    category: "bodas",
    titleEs: "Arañas de cristal y cielo estrellado",
    titleEn: "Crystal chandeliers and starry sky",
    order: 3,
    active: true,
    venueEs: "Casa 1537 · Centro Histórico, Cartagena",
    venueEn: "Casa 1537 · Historic Center, Cartagena",
    year: "2025 – 2026",
    attendance: "150 – 280 invitados",
    sound: "Audio distribuido de alta fidelidad con microfonía para brindis y discursos.",
    lighting: "Micro-leds cielo estrellado, lámparas colgantes de cristal y wash perimetral cálido.",
    video: "Pantalla LED P2.9 sutil integrada a la decoración.",
    fx: "Humo bajo tipo nube para el baile nupcial y chispas Sparkular.",
    rigging: "Puntos de anclaje seguros y truss negro mate de bajo reflejo.",
  },
  {
    url: "/images/gallery/stock_boda_1.jpg",
    category: "bodas",
    titleEs: "Cena de jardín con guirnaldas cálidas",
    titleEn: "Garden dinner with warm string lights",
    order: 4,
    active: true,
    venueEs: "Jardines Santa Clara · Cartagena",
    venueEn: "Santa Clara Gardens · Cartagena",
    year: "2025 – 2026",
    attendance: "120 – 250 invitados",
    sound: "Sistemas de sonido ambiental envolvente y monitores para cuarteto de cuerdas.",
    lighting: "Guirnaldas microled vintage cálidas con regulación de intensidad dimerizable.",
    video: "Circuito cerrado para discursos y proyecciones emotivas.",
    fx: "Fuegos fríos sin humo para momentos especiales.",
    rigging: "Postes autosoportados en madera y aluminio pulido.",
  },
  {
    url: "/images/gallery/stock_boda_2.jpg",
    category: "bodas",
    titleEs: "Ambientación arquitectónica colonial",
    titleEn: "Colonial architectural illumination",
    order: 5,
    active: true,
    venueEs: "Claustro de las Ánimas · Cartagena",
    venueEn: "Claustro de las Animas · Cartagena",
    year: "2025 – 2026",
    attendance: "200 – 400 invitados",
    sound: "Line Array compacto con graves de impacto y calibración acústica digital.",
    lighting: "Bañadores de muro Par LED IP65 realzando la textura de piedra coralina.",
    video: "Tótem LED de bienvenida y mapa de mesas interactivo.",
    fx: "Criojets CO2 y pirotecnia fría.",
    rigging: "Estructuras modulares sin perforaciones en patrimonio histórico.",
  },
  {
    url: "/images/gallery/sofitel_baru_boda.webp",
    category: "bodas",
    titleEs: "Ceremonia nupcial frente al mar",
    titleEn: "Oceanfront wedding ceremony",
    order: 6,
    active: true,
    venueEs: "Hotel Sofitel Barú Calablanca Beach Resort · Cartagena",
    venueEn: "Sofitel Baru Calablanca Beach Resort · Cartagena",
    year: "2025 – 2026",
    attendance: "120 – 250 invitados",
    sound: "Microfonía inalámbrica de solapa y mano Shure con cobertura sonora de alta fidelidad para ceremonia en playa y brisa marina.",
    lighting: "Iluminación arquitectónica cálida y realce escénico del altar y pasarela blanca frente al mar Caribe.",
    video: "Circuito cerrado de audio y transmisión inalámbrica para musicalización en vivo de cuarteto de cuerdas.",
    fx: "Pirotecnia fría Sparkular sin humo para salida ceremonial de los novios.",
    rigging: "Tarima ceremonial blanca con acabados mate y pasarela nupcial personalizada sobre arena.",
  },

  // Quinceañeras
  {
    url: "/images/gallery/stock_quince_1.jpg",
    category: "quinceaneras",
    titleEs: "Lounge temático y pista de baile",
    titleEn: "Themed lounge and dance floor",
    order: 7,
    active: true,
    venueEs: "Salón Imperial · Casa 1537, Cartagena",
    venueEn: "Imperial Ballroom · Casa 1537, Cartagena",
    year: "2025 – 2026",
    attendance: "200 – 400 invitados",
    sound: "Rider DJ profesional con monitoreo cabina, subwoofer doble y sistema envolvente para fiesta.",
    lighting: "Show de iluminación inteligente DMX con cabezas móviles Spot y barras LED pixel mapping.",
    video: "Cabina DJ Booth LED integrada y pantalla central P2.9 para cronología y video de homenaje.",
    fx: "Humo bajo denso tipo nube para el vals, criojets CO2 y cascada de chispas frías.",
    rigging: "Montaje perimetral autoportante en aluminio sin anclajes invasivos a muros.",
  },
  {
    url: "/images/gallery/stock_quince_2.jpg",
    category: "quinceaneras",
    titleEs: "Producción central de quinceañera",
    titleEn: "Central birthday production",
    order: 8,
    active: true,
    venueEs: "Hotel Hilton Cartagena · El Laguito",
    venueEn: "Hilton Hotel Cartagena · El Laguito",
    year: "2025 – 2026",
    attendance: "180 – 320 invitados",
    sound: "Line Array de alta pegada para show juvenil y micrófono inalámbrico dorado.",
    lighting: "Cabezas móviles Beam 7R con gobos personalizados y wash multicolor neón.",
    video: "Pantalla LED trasera de 4x2.5 metros con visuales reactivos a la música.",
    fx: "Ráfagas de CO2 sincronizadas y disparadores de confeti metalizado.",
    rigging: "Portería perimetral en Truss F34 con soportes telescópicos de seguridad.",
  },
  {
    url: "/images/gallery/stock_quince_3.jpg",
    category: "quinceaneras",
    titleEs: "Gran salón con pantallas LED P2.9",
    titleEn: "Grand ballroom with P2.9 LED screens",
    order: 9,
    active: true,
    venueEs: "Gran Salón Bolívar · Cartagena",
    venueEn: "Gran Salon Bolivar · Cartagena",
    year: "2025 – 2026",
    attendance: "250 – 500 invitados",
    sound: "Sonido envolvente cuadrafónico y consolas digitales para orquesta en vivo.",
    lighting: "Luces robóticas programadas al ritmo del DJ y barras pixel mapping en tarima.",
    video: "Pantalla LED de curva suave P2.9 con procesador de video 4K NovaStar.",
    fx: "Chispas frías Sparkular y niebla densa para entrada triunfal.",
    rigging: "Estructura elevada a 5 metros con motores certificados.",
  },

  // Corporativos
  {
    url: "/images/gallery/portafolio_p7_2.jpg",
    category: "corporativos",
    titleEs: "Gala empresarial en patio colonial",
    titleEn: "Corporate gala in colonial courtyard",
    order: 10,
    active: true,
    venueEs: "Hotel Sofitel Legend Santa Clara · Cartagena de Indias",
    venueEn: "Sofitel Legend Santa Clara Hotel · Cartagena de Indias",
    year: "2025 – 2026",
    attendance: "250 – 800 delegados",
    sound: "Consolas digitales Midas, microfonía inalámbrica de solapa y mano con cero interferencias.",
    lighting: "Diseño lumínico corporativo con paleta de marca y wash escénico sin deslumbramiento.",
    video: "Display LED Ultra-HD P2.9 con switchers de video profesionales para conferencias y galas.",
    fx: "Iluminación de apertura con gobos corporativos personalizados.",
    rigging: "Estructuras modulares de aluminio con acabado negro mate de bajo reflejo.",
  },
  {
    url: "/images/gallery/portafolio_p8_3.jpg",
    category: "corporativos",
    titleEs: "Escenario principal con pantallas LED",
    titleEn: "Main stage with LED displays",
    order: 11,
    active: true,
    venueEs: "Centro de Convenciones Cartagena de Indias (CCCI)",
    venueEn: "Cartagena Convention Center (CCCI)",
    year: "2025 – 2026",
    attendance: "400 – 1.000 delegados",
    sound: "Sistema Line Array volado con tiro largo y cobertura milimétrica del auditorio.",
    lighting: "Fresnel LED cálido para oradores y cabezas robóticas para interludios.",
    video: "Pantalla LED frontal panorámica de 12 metros de ancho con switch de presentación.",
    fx: "Countdown dinámico y efectos sutiles de entrada de panelistas.",
    rigging: "Rigging profesional a motores CM Lodestar certificados.",
  },
  {
    url: "/images/gallery/portafolio_p4_1.jpg",
    category: "corporativos",
    titleEs: "Show de luces para lanzamiento",
    titleEn: "Product launch lighting show",
    order: 12,
    active: true,
    venueEs: "Teatro Adolfo Mejía · Centro Histórico, Cartagena",
    venueEn: "Adolfo Mejia Theater · Historic Center, Cartagena",
    year: "2025 – 2026",
    attendance: "300 – 600 asistentes",
    sound: "Audio acústico de alta fidelidad con microfonía para ponencias y música de cámara.",
    lighting: "Espectáculo DMX sincronizado con timecode al video de lanzamiento.",
    video: "Pantalla LED P2.9 de alto brillo y visuales 3D.",
    fx: "Haces Beam cruzados y niebla uniforme para atmósfera cinematográfica.",
    rigging: "Montaje suspendido de precisión.",
  },
  {
    url: "/images/gallery/stock_corp_1.jpg",
    category: "corporativos",
    titleEs: "Conferencia internacional de negocios",
    titleEn: "International business conference",
    order: 13,
    active: true,
    venueEs: "Hotel Estelar Cartagena de Indias · Bocagrande",
    venueEn: "Estelar Hotel Cartagena · Bocagrande",
    year: "2025 – 2026",
    attendance: "350 – 700 ejecutivos",
    sound: "Distribución sonora con altavoces de relleno y sistema de traducción simultánea.",
    lighting: "Iluminación de escenario nítida para transmisión en streaming.",
    video: "Pantallas dobles de apoyo y pantalla principal LED P2.6 ultra nítida.",
    fx: "Sin pirotecnia, enfocado en sobriedad corporativa y confort visual.",
    rigging: "Tarima modulada certificada de 12x4 metros con faldón negro.",
  },
  {
    url: "/images/gallery/stock_corp_2.jpg",
    category: "corporativos",
    titleEs: "Gran formato en vivo para congresos",
    titleEn: "Large live congress format",
    order: 14,
    active: true,
    venueEs: "Centro de Convenciones Cartagena de Indias · Claustro",
    venueEn: "Convention Center Cartagena · Claustro",
    year: "2025 – 2026",
    attendance: "600 – 1.500 participantes",
    sound: "Torres Line Array activas y monitoreo inalámbrico para ponentes internacionales.",
    lighting: "Iluminación perimetral y robótica para entrega de premios y clausura.",
    video: "Muro LED continuo de ultra alta definición con procesador multiventana.",
    fx: "Lanzadores de confeti biodegradables en ceremonia final.",
    rigging: "Estructuras de carga pesada avaladas por ingenieros calculistas.",
  },
  {
    url: "/images/gallery/portafolio_p6_1.jpg",
    category: "corporativos",
    titleEs: "Haces de luz robótica Beam en vivo",
    titleEn: "Live Beam robotic lighting",
    order: 15,
    active: true,
    venueEs: "Plaza de la Aduana · Cartagena",
    venueEn: "Customs Square · Cartagena",
    year: "2025 – 2026",
    attendance: "500 – 1.200 asistentes",
    sound: "Line Array para concierto al aire libre con subwoofers en configuración cardioide.",
    lighting: "24 cabezas Beam de alta potencia barriendo el cielo de Cartagena.",
    video: "Pantallas LED gigantes laterales para circuito cerrado IMAG.",
    fx: "Cañones de CO2 de 8 metros de altura y chispas frías múltiples.",
    rigging: "Escenario Techado Ground Support de 14 metros de frente.",
  },

  // Grados
  {
    url: "/images/gallery/grad_1.jpg",
    category: "grados",
    titleEs: "Fiesta de promoción PROM",
    titleEn: "Prom graduation celebration",
    order: 16,
    active: true,
    venueEs: "Salón Getsemaní · Centro de Convenciones CCCI",
    venueEn: "Getsemani Hall · Convention Center CCCI",
    year: "2025 – 2026",
    attendance: "400 – 900 graduandos y familias",
    sound: "Rider completo con DJ en vivo, percusión electrónica y audio de festival.",
    lighting: "Iluminación robótica Spot y Beam, barras pixel mapping y estroboscópicos.",
    video: "Pantalla LED P2.9 para visuales interactivos y fotos de graduación.",
    fx: "Criojets de CO2 continuo en hora loca y lluvia de serpentinas.",
    rigging: "Estructura cuadrada perimetral de aluminio con 8 metros de lado.",
  },
  {
    url: "/images/gallery/grad_2.jpg",
    category: "grados",
    titleEs: "Gala ceremonial con tarima y banda",
    titleEn: "Ceremonial gala with stage and band",
    order: 17,
    active: true,
    venueEs: "Centro de Convenciones Cartagena de Indias (CCCI)",
    venueEn: "Cartagena Convention Center (CCCI)",
    year: "2025 – 2026",
    attendance: "500 – 1.200 asistentes",
    sound: "Distribución sonora uniforme con delays calibrados y microfonía para presídium y oradores.",
    lighting: "Iluminación de escenario frontal blanca balanceada para transmisión y fotografía ceremonial.",
    video: "Pantalla LED gigante central y pantallas laterales de repetición con procesador 4K.",
    fx: "Confeti stream metálico dorado y chispas frías sincronizadas al momento cumbre.",
    rigging: "Parrilla de rigging suspendida a motor certificada bajo norma de seguridad.",
  },
  {
    url: "/images/gallery/grad_3.jpg",
    category: "grados",
    titleEs: "Celebración de graduación: DJ y efectos",
    titleEn: "Graduation celebration: DJ and FX",
    order: 18,
    active: true,
    venueEs: "Hotel Las Américas · Cartagena de Indias",
    venueEn: "Las Americas Hotel · Cartagena de Indias",
    year: "2025 – 2026",
    attendance: "350 – 750 invitados",
    sound: "Line Array potente, microfonía para premiación y cabina DJ retroiluminada.",
    lighting: "Cabezas móviles programadas por escenas con colores del colegio/universidad.",
    video: "Pantalla LED con proyección del anuario digital y videos de recuerdo.",
    fx: "Chispas frías no pirotécnicas (Sparkular) al momento del vals y brindis.",
    rigging: "Tarima modulada con alfombra negra y faldón corporativo.",
  },
];

let schemaEnsured = false;

/** Migra columnas faltantes, limpia registros huérfanos y siembra el catálogo base de 18 fotos */
export async function ensureGallerySchemaAndSeed(): Promise<void> {
  try {
    // 1. Migración de columnas en GalleryItem y LONGTEXT en AppSetting (una vez por instancia)
    if (!schemaEnsured) {
      schemaEnsured = true;
      const galleryCols = [
        "venueEs",
        "venueEn",
        "year",
        "attendance",
        "sound",
        "lighting",
        "video",
        "fx",
        "rigging",
      ];
      for (const c of galleryCols) {
        try {
          await (db as any).$executeRawUnsafe(`ALTER TABLE GalleryItem ADD COLUMN ${c} TEXT DEFAULT ''`);
        } catch {}
        try {
          await (db as any).$executeRawUnsafe(`ALTER TABLE \`GalleryItem\` ADD COLUMN \`${c}\` TEXT NULL`);
        } catch {}
      }
      try {
        await (db as any).$executeRawUnsafe(`ALTER TABLE AppSetting MODIFY COLUMN value LONGTEXT`);
      } catch {}
      try {
        await (db as any).$executeRawUnsafe(`ALTER TABLE \`AppSetting\` MODIFY COLUMN \`value\` LONGTEXT`);
      } catch {}
    }

    // 2. Reparación y limpieza de registros huérfanos (/images/gallery/enigma-gallery-*)
    const currentItems = await db.galleryItem.findMany().catch(() => []);
    for (const it of currentItems) {
      const urlStr = String(it.url || "");
      if (urlStr.startsWith("/images/gallery/enigma-gallery-")) {
        const fileName = path.basename(urlStr);
        const diskPath = path.resolve(process.cwd(), "public/images/gallery", fileName);
        const diskExists = fs.existsSync(diskPath);
        const dbImg = await db.appSetting
          .findUnique({ where: { key: `gallery_img_${fileName}` } })
          .catch(() => null);

        if (dbImg?.value) {
          await db.galleryItem
            .update({
              where: { id: it.id },
              data: { url: `/api/gallery/image/${fileName}` },
            })
            .catch(() => {});
        } else if (!diskExists) {
          // Registro huérfano cuya imagen efímera ya no existe en disco ni en BD
          await db.galleryItem.delete({ where: { id: it.id } }).catch(() => {});
        }
      }
    }

    // 3. Siembra garantizada de las 18 fotos oficiales si hay menos de 10 registros
    const remaining = await db.galleryItem.findMany().catch(() => []);
    if (remaining.length < 10) {
      const existingUrls = new Set(remaining.map((e: any) => e.url));
      const existingTitles = new Set(remaining.map((e: any) => e.titleEs));

      for (const item of DEFAULT_GALLERY_ITEMS) {
        if (!existingUrls.has(item.url) && !existingTitles.has(item.titleEs)) {
          try {
            await db.galleryItem.create({
              data: {
                url: item.url,
                category: item.category,
                titleEs: item.titleEs,
                titleEn: item.titleEn,
                order: item.order,
                active: item.active,
                venueEs: item.venueEs || "",
                venueEn: item.venueEn || "",
                year: item.year || "2026",
                attendance: item.attendance || "",
                sound: item.sound || "",
                lighting: item.lighting || "",
                video: item.video || "",
                fx: item.fx || "",
                rigging: item.rigging || "",
              },
            });
          } catch {
            // Fallback a campos básicos si las columnas extendidas no estuvieran listas
            await db.galleryItem
              .create({
                data: {
                  url: item.url,
                  category: item.category,
                  titleEs: item.titleEs,
                  titleEn: item.titleEn,
                  order: item.order,
                  active: item.active,
                },
              })
              .catch(() => {});
          }
        }
      }
    }
  } catch (e) {
    console.warn("[gallery-service] ensureGallerySchemaAndSeed notice:", e);
  }
}

/** Obtiene todas las fotos para el sitio público (solo activas, ordenadas) */
export async function getPublicGallery(): Promise<GalleryItemData[]> {
  try {
    await ensureGallerySchemaAndSeed();
    const items = await db.galleryItem.findMany({
      where: { active: true },
      orderBy: { order: "asc" },
    });

    if (items && items.length > 0) {
      return items.map((it: any) => ({
        ...it,
        id: String(it.id),
      }));
    }
  } catch (e) {
    console.warn("[gallery-service] Fallback a fotos por defecto:", e);
  }

  return DEFAULT_GALLERY_ITEMS.map((item, index) => ({
    ...item,
    id: `seed-${index + 1}`,
  }));
}

/** Obtiene todos los ítems para el panel interno (activos e inactivos) */
export async function getAdminGallery(): Promise<GalleryItemData[]> {
  try {
    await ensureGallerySchemaAndSeed();
    const items = await db.galleryItem.findMany({
      orderBy: { order: "asc" },
    });

    if (items && items.length > 0) {
      return items.map((it: any) => ({
        ...it,
        id: String(it.id),
      }));
    }
  } catch (e) {
    console.warn("[gallery-service] Fallback a fotos por defecto para admin:", e);
  }

  return DEFAULT_GALLERY_ITEMS.map((item, index) => ({
    ...item,
    id: `seed-${index + 1}`,
  }));
}

/** Siembra las 18 fotos por defecto en la base de datos si está vacía */
export async function seedGalleryDatabaseIfEmpty(): Promise<boolean> {
  try {
    await ensureGallerySchemaAndSeed();
    const count = await db.galleryItem.count().catch(() => 0);
    return count > 0;
  } catch (e) {
    console.error("[gallery-service] Error en seedGalleryDatabaseIfEmpty:", e);
    return false;
  }
}
