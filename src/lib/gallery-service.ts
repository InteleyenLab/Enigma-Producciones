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
  {
    "url": "/api/gallery/image/enigma-gallery-1795037851673-7c5732f8.webp",
    "category": "bodas",
    "titleEs": "Boda tropical chic y pista geométrica en Santos de Piedra",
    "titleEn": "Tropical chic wedding & geometric dance floor at Santos de Piedra",
    "order": 1,
    "active": true,
    "venueEs": "Casa Santos de Piedra · Centro Histórico, Cartagena",
    "venueEn": "Casa Santos de Piedra · Historic Center, Cartagena",
    "year": "2025",
    "attendance": "140 – 200 invitados",
    "sound": "Sistema Line Array compacto de alta resolución adaptado a la acústica colonial de muros en ladrillo a la vista, subwoofers ocultos bajo tarima y microfonía digital Shure.",
    "lighting": "Haces móviles Beam 7R con dispersión a través de niebla Haze, iluminación arquitectónica cálida en arcos coloniales y lámparas de diseño orgánico en mimbre suspendidas sobre dosel vegetal.",
    "video": "Telón LED de micro-puntos con efecto cielo estrellado como backing del DJ y proyección de monograma gobo personalizado en pista.",
    "fx": "Máquina de niebla profesional Haze para efecto lumínico volumétrico, chispas frías Sparkular y acentos de luz en orquídeas y follaje.",
    "rigging": "Pista de baile con patrón geométrico colonial en blanco y negro, rigging aéreo para suspensión de follaje y lámparas artesanales sin perforaciones patrimoniales."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795037306471-b97fae54.webp",
    "category": "bodas",
    "titleEs": "Recepción de gala y pista circular en Sofitel Barú",
    "titleEn": "Luxury gala reception & circular dance floor at Sofitel Barú",
    "order": 2,
    "active": true,
    "venueEs": "Gran Salón Sofitel Barú Calablanca · Cartagena",
    "venueEn": "San Francisco Javier Bastion · Walled City, Cartagena",
    "year": "2026",
    "attendance": "200 – 350 invitados",
    "sound": "Sistema de sonido Line Array de alta fidelidad con calibración acústica de sala, subwoofers dobles para fiesta y microfonía para brindis.",
    "lighting": "Diseño lumínico de alta gama: haces Beam móviles cruzados sobre pista, candelabros de cristal colgantes, lluvia de micro-cristales suspendida y barras perimetrales con iluminación LED cálida indirecta.",
    "video": "Pantalla LED central con ambientación de ventanales góticos iluminados y visuales dinámicos sincronizados a la música.",
    "fx": "Iluminación arquitectónica perimetral cálida en cortinajes blancos, máquina de niebla ligera Haze para haces de luz y reflectores vintage tipo Sunstrip.",
    "rigging": "Pista de baile circular blanca personalizada con halo de luz perimetral, estructura de rigging motorizada para suspensión de candelabros florales y barras de bar modulares retroiluminadas."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795037853617-81fa2e35.webp",
    "category": "bodas",
    "titleEs": "Diseño floral tropical y mesa imperial en Santos de Piedra",
    "titleEn": "Tropical floral styling & imperial table at Santos de Piedra",
    "order": 3,
    "active": true,
    "venueEs": "Salón Colonial Santos de Piedra · Centro Histórico, Cartagena",
    "venueEn": "Santos de Piedra Colonial Ballroom · Historic Center, Cartagena",
    "year": "2025",
    "attendance": "140 – 200 invitados",
    "sound": "Distribución sonora perimetral para música ambiental de banquete y microfonía para intervenciones acústicas.",
    "lighting": "Iluminación decorativa cálida de bajo impacto con luminarias artesanales en fibra natural, candelabros palmera de plata con velones y acento rasante en texturas coloniales.",
    "video": "Integración estética sin pantallas visibles en área de banquete para preservar la atmósfera íntima y colonial.",
    "fx": "Velas flotantes en cilindros de cristal, faroles de ratán iluminados y micro-iluminación cálida oculta entre follaje de monsteras y orquídeas.",
    "rigging": "Mesa imperial en madera maciza natural, bajoplatos tejidos en fibra vegetal y montaje seguro con canalización oculta de alimentación eléctrica."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795037515547-a72bc878.webp",
    "category": "bodas",
    "titleEs": "Boda colonial bajo el gran árbol de Bellas Artes",
    "titleEn": "Colonial wedding beneath the grand tree at Bellas Artes",
    "order": 4,
    "active": true,
    "venueEs": "Claustro de Bellas Artes (UNIBAC) · Centro Histórico, Cartagena",
    "venueEn": "Santa Clara Gardens · Cartagena",
    "year": "2025",
    "attendance": "180 – 250 invitados",
    "sound": "Distribución acústica zonificada de alta fidelidad respetando la arquitectura patrimonial del claustro, microfonía inalámbrica digital para brindis y refuerzo sonoro para saxofón y orquesta en vivo.",
    "lighting": "Cielo de bombillería vintage tipo Edison suspendida entre las ramas del árbol central con lágrimas de cristal soplado, bañadores LED cálidos perimetrales y proyección de gobos con textura botánica sobre arquerías coloniales.",
    "video": "Pantalla LED ultra delgada de alta resolución integrada a la escenografía colonial y circuito cerrado para momentos cumbre.",
    "fx": "Proyección de texturas lumínicas DMX sobre muros históricos de piedra coralina, iluminación puntual cálida para mesa de novios y fuegos fríos para apertura de pista.",
    "rigging": "Pista de baile personalizada con monograma y trazado botánico en oro rosa, anclajes aéreos especializados de protección patrimonial y cableado de bajo perfil totalmente oculto."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795037849336-b0e0ced4.webp",
    "category": "bodas",
    "titleEs": "Perspectiva aérea de recepción nupcial en Claustro Bellas Artes",
    "titleEn": "Aerial view of wedding reception at Bellas Artes Cloister",
    "order": 5,
    "active": true,
    "venueEs": "Patio Central Claustro de Bellas Artes · San Diego, Cartagena",
    "venueEn": "Central Courtyard Bellas Artes Cloister · San Diego, Cartagena",
    "year": "2025",
    "attendance": "180 – 250 invitados",
    "sound": "Sistema electroacústico calibrado para patio colonial abierto, procesador digital anti-reverberación y monitoreo de retorno en tarima de DJ y banda en vivo.",
    "lighting": "Instalación aérea inmersiva de bombillería incandescente suspendida en niveles de altura, iluminación cálida de contraste sobre balcones de madera republicanos y reflectores rasantes en columnas coloniales.",
    "video": "Cabina de DJ con estructura modular perimetral en acabados de madera y pórtico visual decorativo sincronizado.",
    "fx": "Iluminación cenital regulable sobre pista botánica personalizada, candelabros de velones y ambientación de calidez íntima para banquete nupcial.",
    "rigging": "Tarima de DJ sobreelevada en estructura layher con acabado negro mate, rigging perimetral no invasivo certificado para monumentos históricos y tendido eléctrico seguro."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795036995073-575ffbce.webp",
    "category": "bodas",
    "titleEs": "Boda frente al mar en Sofitel Barú",
    "titleEn": "Beachfront wedding ceremony at Sofitel Barú",
    "order": 6,
    "active": true,
    "venueEs": "Sofitel Barú Calablanca · Cartagena",
    "venueEn": "Mirador Terrace · Bocagrande, Cartagena",
    "year": "2026",
    "attendance": "150 – 250 invitados",
    "sound": "Sistema de audio Bose/RCF de alta fidelidad resistente a brisa marina con microfonía inalámbrica Shure para ceremonia frente al mar.",
    "lighting": "Iluminación arquitectónica cálida para transición atardecer-noche, candelabros decorativos y uplighting LED sobre pórticos.",
    "video": "Pantalla LED modular para recepción nocturna, retrospectiva y visuales de bienvenida.",
    "fx": "Chispas frías Sparkular y ambientación escénica para la salida nupcial y el brindis al atardecer.",
    "rigging": "Tarima blanca nivelada frente al mar, pórticos estructurales de gran formato y rigging anticorrosión para zona costera."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795037855409-8f1f6996.webp",
    "category": "bodas",
    "titleEs": "Boda de gala con orquesta en vivo & DJ en Club Naval",
    "titleEn": "Gala wedding with live orchestra & DJ at Club Naval",
    "order": 7,
    "active": true,
    "venueEs": "Salón Principal Club Naval de Oficiales · Castillogrande, Cartagena",
    "venueEn": "Main Ballroom Officers Naval Club · Castillogrande, Cartagena",
    "year": "2025",
    "attendance": "200 – 350 invitados",
    "sound": "Sistema de audio para orquesta en vivo: microfonía Shure para batería acústica Mapex y percusión latina, amplificación Fender y retorno de monitores en tarima.",
    "lighting": "Show de luces robóticas Beam 7R con abanico de haces sincronizados, iluminación cenital para músicos, ambientación cálida en entelado drapeado de techo y proyección gobo sobre pista.",
    "video": "Cabina de DJ capitonada en terciopelo negro mate y circuito de proyección para momentos especiales de la gala.",
    "fx": "Máquina de niebla profesional tipo Haze para corte nítido de haces de luz y proyección de texturas lumínicas florales.",
    "rigging": "Tarima modular reforzada sobreelevada con faldón perimetral negro y backing rígido con telón de fondo oscuro."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795037921297-ec6de993.webp",
    "category": "bodas",
    "titleEs": "Recepción nupcial colonial & pantallas LED en Casa Cabal",
    "titleEn": "Colonial wedding reception & LED screens at Casa Cabal",
    "order": 8,
    "active": true,
    "venueEs": "Casa Cabal · Centro Histórico, Cartagena",
    "venueEn": "Casa Cabal · Historic Center, Cartagena",
    "year": "2026",
    "attendance": "120 – 220 invitados",
    "sound": "Sistema de sonido envolvente Line Array ultra-compacto con subwoofers ocultos bajo escenario y procesamiento acústico para sala colonial.",
    "lighting": "Lámparas vintage de flecos suspendidas en dosel de hiedra, bañadores rasantes en muro de piedra coralina histórica y proyección de gobos geométricos sobre pista de baile.",
    "video": "Escenario inmersivo con tríptico de pantallas LED P2.9 de alta definición y cabina de DJ mapeada con visuales barrocos dinámicos.",
    "fx": "Máquina de niebla ligera Haze para realce de textura visual, iluminación puntual para mesas de lounge y acentos lumínicos cálidos.",
    "rigging": "Estructura autoportante de rigging con telón negro antirreflejo, techo drapeado con guirnaldas botánicas y mobiliario de lounge capitonado."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795038105013-d08ca5ae.webp",
    "category": "bodas",
    "titleEs": "Boda de gala en tonos lavanda en Hotel InterContinental",
    "titleEn": "Lavender-themed luxury wedding at InterContinental Hotel",
    "order": 9,
    "active": true,
    "venueEs": "Gran Salón Hotel InterContinental Cartagena · Bocagrande",
    "venueEn": "Grand Ballroom InterContinental Cartagena · Bocagrande",
    "year": "2026",
    "attendance": "180 – 300 invitados",
    "sound": "Sistema Line Array estéreo de sala calibrado para salón de hotel, microfonía inalámbrica digital para protocolo y vals, y monitoreo para DJ.",
    "lighting": "Diseño lumínico inmersivo en paleta lavanda y lila: arcos escenográficos con perfil de neón LED blanco, candelabros circulares con lluvia de cristales y bañadores Par LED perimetrales.",
    "video": "Integración de escenografía arquitectónica moderna con pórticos lumínicos y soporte para proyección y circuito cerrado de homenaje.",
    "fx": "Humo bajo denso tipo nube para el vals de quinceañera, chispas frías Sparkular y ambientación con velones flotantes en cilindros de cristal.",
    "rigging": "Estructura escenográfica multicapa autosoportada, suspensión aérea de candelabros circulares iluminados y sillería Tiffany en cristal."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795038179256-9f2313a0.webp",
    "category": "bodas",
    "titleEs": "Boda nocturna & concierto en Baluarte San Francisco Javier",
    "titleEn": "Night wedding & live concert at San Francisco Javier Bastion",
    "order": 10,
    "active": true,
    "venueEs": "Baluarte San Francisco Javier · Murallas de Cartagena",
    "venueEn": "San Francisco Javier Bastion · Walled City, Cartagena",
    "year": "2026",
    "attendance": "250 – 500 invitados",
    "sound": "Sistema Line Array de alta potencia y tiro largo para intemperie frente al mar Caribe, subwoofers dobles para banda en vivo y microfonía digital para artistas.",
    "lighting": "Portal de truss con luminarias retro vintage cálidas, cabezas móviles Beam 7R apuntando al cielo nocturno y cielo de micro-leds en carpa lounge.",
    "video": "Cabina de DJ integrada y circuito de iluminación perimetral en murallas coloniales y garitas históricas.",
    "fx": "Máquina de niebla profesional para show de luces al aire libre, iluminación arquitectónica en piedra colonial y lámparas de fibra natural.",
    "rigging": "Estructura portería en truss negro mate certificada para brisa marina, pista de baile geométrica personalizada y carpa con techo estrellado."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795038217238-6f5cc02b.webp",
    "category": "bodas",
    "titleEs": "Banquete nupcial imperial bajo cielo de luces en Baluarte San Francisco",
    "titleEn": "Imperial wedding banquet beneath fairy lights at San Francisco Bastion",
    "order": 11,
    "active": true,
    "venueEs": "Terraza Baluarte San Francisco Javier · Cartagena",
    "venueEn": "San Francisco Javier Bastion Terrace · Cartagena",
    "year": "2026",
    "attendance": "200 – 400 invitados",
    "sound": "Distribución de audio perimetral de alta inteligibilidad para música ambiental de banquete y microfonía inalámbrica para discursos y brindis.",
    "lighting": "Instalación aérea masiva de guirnaldas microled cálidas dimerizables en cuadrícula, lámparas campana de fibra natural con flecos y bañadores cálidos sobre muralla.",
    "video": "Integración paisajística limpia sin pantallas intrusivas para preservar la vista panorámica a la bahía y el cielo nocturno.",
    "fx": "Iluminación rasante en piedra coralina patrimonial, velas flotantes y faroles en senderos de acceso al baluarte.",
    "rigging": "Estructura aérea de postes autoportantes certificada para intemperie costera y tendido eléctrico oculto de alta seguridad."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795038307812-4b870d80.webp",
    "category": "bodas",
    "titleEs": "Gala de lujo con pantalla LED y chandelier en Casa 1537",
    "titleEn": "Luxury gala with LED display & chandelier at Casa 1537",
    "order": 12,
    "active": true,
    "venueEs": "Gran Salón Casa 1537 · Centro Histórico, Cartagena",
    "venueEn": "Grand Ballroom Casa 1537 · Historic Center, Cartagena",
    "year": "2026",
    "attendance": "150 – 280 invitados",
    "sound": "Sistema de audio Line Array calibrado digitalmente para sala abovedada colonial, microfonía Shure para músicos y retorno en cabina.",
    "lighting": "Candelabro monumental de hierro forjado y cristal suspendido, cabezas móviles Beam 7R con haces cruzados en atmósfera Haze y wash perimetral.",
    "video": "Pantalla LED P2.9 High Definition central sincronizada con cabina DJ booth LED en visuales botánicos de arte digital.",
    "fx": "Niebla ligera Haze para realce volumétrico de haces de luz, candelabros de velones en cilindros de cristal y acentos cálidos.",
    "rigging": "Estructura de soporte oculta para pantalla LED y anclajes certificados de protección patrimonial en arquerías coloniales."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795038335461-fd20b2dc.webp",
    "category": "bodas",
    "titleEs": "Cóctel de gala & fuente colonial en Casa 1537",
    "titleEn": "Gala cocktail & colonial fountain at Casa 1537",
    "order": 13,
    "active": true,
    "venueEs": "Patio de las Fuentes · Casa 1537, Cartagena",
    "venueEn": "Fountain Courtyard · Casa 1537, Cartagena",
    "year": "2026",
    "attendance": "150 – 250 invitados",
    "sound": "Audio ambiental zonificado de ultra-alta fidelidad para área de cóctel y lounge, integrado acústicamente sin parlantes a la vista.",
    "lighting": "Araña de cristal imperial de tres cuerpos suspendida, iluminación focal sobre fuente colonial y barras de bar, y bañadores cálidos en enramada.",
    "video": "Integración arquitectónica pura sin pantallas para realzar la estética clásica de época y la fuente histórica.",
    "fx": "Iluminación subacuática cálida en fuente de piedra, ambientación botánica iluminada y faroles en accesos.",
    "rigging": "Rigging de alta resistencia para suspensión de chandelier de cristal de gran formato y enramada vegetal sobre bóveda colonial."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795038414423-7ebb02f9.webp",
    "category": "bodas",
    "titleEs": "Boda de ensueño en Capilla Santa Clara con techo botánico",
    "titleEn": "Dream wedding in Santa Clara Chapel with botanical canopy",
    "order": 14,
    "active": true,
    "venueEs": "Salón Santa Clara · Hotel Sofitel Legend Santa Clara, Cartagena",
    "venueEn": "Santa Clara Ballroom · Sofitel Legend Santa Clara, Cartagena",
    "year": "2026",
    "attendance": "200 – 380 invitados",
    "sound": "Sistema de sonido envolvente Line Array con calibración acústica digital para arquitectura sacra colonial de alta reverberación.",
    "lighting": "Cielo de arañas coloniales en hierro forjado suspendidas entre follaje verde, iluminación arquitectónica cálida en nichos históricos y gobos sobre piso damero.",
    "video": "Backing escénico con estructura de bombillos vintage tipo Sunstrip y circuito de video para momentos protocolares.",
    "fx": "Máquina de niebla ligera Haze para realce de textura lumínica y acentos cálidos en arreglos florales de orquídeas.",
    "rigging": "Estructura aérea de alta carga para suspensión de follaje botánico masivo y candelabros sin perforaciones a la estructura patrimonial."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795038562961-4dbb2a16.webp",
    "category": "bodas",
    "titleEs": "Pórtico nupcial colonial & bienvenida en Claustro Santa Clara",
    "titleEn": "Colonial wedding portal & welcome foyer at Santa Clara Cloister",
    "order": 15,
    "active": true,
    "venueEs": "Corredor del Claustro · Hotel Sofitel Legend Santa Clara, Cartagena",
    "venueEn": "Cloister Corridors · Sofitel Legend Santa Clara, Cartagena",
    "year": "2026",
    "attendance": "150 – 350 invitados",
    "sound": "Música ambiental de bienvenida distribuida acústicamente con altavoces invisibles de baja presión para corredor colonial.",
    "lighting": "Bañadores Par LED a batería con luz ámbar rasante en muros de terracota colonial, pedestales con velas en cilindros de cristal y araña de forja.",
    "video": "Integración de señalética digital elegante y discreta para recepción de invitados y registro protocolario.",
    "fx": "Iluminación arquitectónica de acento en arcos florales de orquídeas y portón histórico de madera.",
    "rigging": "Pedestales de madera laqueada en blanco mate con velas protegidas contra brisa y fijación no invasiva para preservación histórica."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795038652500-7f0222d0.webp",
    "category": "bodas",
    "titleEs": "Ceremonia nupcial en galerías del Claustro Santa Clara",
    "titleEn": "Wedding ceremony in Santa Clara Cloister galleries",
    "order": 16,
    "active": true,
    "venueEs": "Galería del Claustro · Hotel Sofitel Legend Santa Clara, Cartagena",
    "venueEn": "Cloister Gallery · Sofitel Legend Santa Clara, Cartagena",
    "year": "2026",
    "attendance": "100 – 180 invitados",
    "sound": "Microfonía inalámbrica digital Shure con sistema de audio de columna ultra-discreto para inteligibilidad perfecta de voz en corredor colonial.",
    "lighting": "Iluminación arquitectónica cálida cenital con arañas de forja, sendero de velones en cilindros de cristal y realce de columnas de piedra coralina.",
    "video": "Circuito cerrado de audio y transmisión inalámbrica para musicalización clásica en vivo.",
    "fx": "Iluminación tenue de acento en altar floral y luminarias dimerizables para solemne entrada procesional.",
    "rigging": "Silletería Napoleón en madera natural con cojinería marfil, pasarela central encendida con velas y preservación patrimonial de pisos coloniales."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795038680798-4b5e9754.webp",
    "category": "bodas",
    "titleEs": "Banquete nupcial de gala & cielo estrellado en Museo Naval del Caribe",
    "titleEn": "Gala wedding banquet & starry ceiling at Caribbean Naval Museum",
    "order": 17,
    "active": true,
    "venueEs": "Salón Colonial Museo Naval del Caribe · Cartagena",
    "venueEn": "Colonial Ballroom Caribbean Naval Museum · Cartagena",
    "year": "2026",
    "attendance": "150 – 260 invitados",
    "sound": "Sistema de audio zonificado de alta inteligibilidad para sala alargada colonial, procesador anti-eco y sistema de sonido DJ en zona de fiesta.",
    "lighting": "Cielo estrellado de miles de micro-leds en techumbre colonial de madera, proyección de texturas gobo en muros blancos y candelabros de cristal en mesas.",
    "video": "Cabina de DJ en tarima posterior con bola de espejos y reflectores móviles para fiesta.",
    "fx": "Máquina de niebla ligera Haze para realce de haces lumínicos en zona de fiesta y velas encendidas en candelabros de cristal.",
    "rigging": "Instalación de cielo estrellado no invasiva anclada a cerchas coloniales de madera y sillería medallón cannè de época."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795038720961-604623ef.webp",
    "category": "bodas",
    "titleEs": "Fiesta nupcial, bola de espejos & show de DJ en Museo Naval",
    "titleEn": "Wedding party, mirror ball & DJ show at Caribbean Naval Museum",
    "order": 18,
    "active": true,
    "venueEs": "Tarima Principal Museo Naval del Caribe · Cartagena",
    "venueEn": "Main Stage Caribbean Naval Museum · Cartagena",
    "year": "2026",
    "attendance": "150 – 280 invitados",
    "sound": "Rider de DJ profesional con monitores de cabina, sistema de subwoofers reforzados para fiesta y microfonía inalámbrica para animación.",
    "lighting": "Show lumínico de alta energía con 4 cabezas móviles Beam en haz vertical, barras LED pixel mapping y bola de espejos monumental reflectiva.",
    "video": "Cabina de DJ capitonada de lujo en terciopelo negro mate con iluminación trasera volumétrica.",
    "fx": "Máquina de niebla profesional tipo Haze para haz volumétrico compacto y destellos estroboscópicos.",
    "rigging": "Tarima modular sobreelevada con faldón negro y anclaje aéreo seguro de bola de espejos en cercha colonial histórica."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795039773755-beb8950a.webp",
    "category": "bodas",
    "titleEs": "Boda imperial & chandeliers monumentales en Capilla Santa Clara",
    "titleEn": "Imperial wedding & monumental chandeliers at Santa Clara Chapel",
    "order": 19,
    "active": true,
    "venueEs": "Salón Santa Clara · Hotel Sofitel Legend Santa Clara, Cartagena",
    "venueEn": "Santa Clara Ballroom · Sofitel Legend Santa Clara, Cartagena",
    "year": "2026",
    "attendance": "200 – 350 invitados",
    "sound": "Sistema de audio Line Array con calibración acústica de precisión para salón abovedado de capilla colonial, microfonía inalámbrica para orquesta y DJ.",
    "lighting": "Tríptico monumental de candelabros de cristal colgantes de gran formato, bañadores Par LED ámbar en arquerías y cabezas móviles Beam en escenario.",
    "video": "Pantalla LED P2.9 High Definition en escenario principal con visuales geométricos luminosos sincronizados y telón LED de estrellas.",
    "fx": "Máquina de niebla ligera Haze para realce volumétrico de haces de luz, cielo estrellado y sendero continuo de velones en cilindros de cristal.",
    "rigging": "Rigging motorizado de alta seguridad para suspensión de arañas de cristal imperial, mesa imperial central y escenario sobreelevado."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795039775236-529698b7.webp",
    "category": "bodas",
    "titleEs": "Recepción nupcial de gala con haces beam & candelabros en Santa Clara",
    "titleEn": "Gala wedding reception with beam light show & chandeliers at Santa Clara",
    "order": 20,
    "active": true,
    "venueEs": "Salón Santa Clara · Hotel Sofitel Legend Santa Clara, Cartagena",
    "venueEn": "Santa Clara Ballroom · Sofitel Legend Santa Clara, Cartagena",
    "year": "2026",
    "attendance": "220 – 380 invitados",
    "sound": "Distribución acústica estereofónica Line Array con retorno en cabina para DJ y banda en vivo con cero saturación.",
    "lighting": "Espectáculo lumínico con haces móviles Beam 7R cruzados en abanico dorado sobre la nave colonial y 5 arañas de cristal suspendidas.",
    "video": "Pantalla LED frontal panorámica con arte visual barroco reactivo y backing escénico de estrellas.",
    "fx": "Atmósfera envolvente con niebla profesional Haze y mesa imperial iluminada con más de 60 velones en cristal.",
    "rigging": "Estructuras de suspensión aérea certificadas para arquerías coloniales y cableado oculto de alta seguridad."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795040392084-cbf6c718.webp",
    "category": "bodas",
    "titleEs": "Detalle floral nupcial & telón estrellado en Casa Real",
    "titleEn": "Bridal floral styling & starry backdrop at Casa Real",
    "order": 21,
    "active": true,
    "venueEs": "Salón Principal Casa Real · Centro Histórico, Cartagena",
    "venueEn": "Main Ballroom Casa Real · Historic Center, Cartagena",
    "year": "2026",
    "attendance": "120 – 220 invitados",
    "sound": "Audio ambiental de alta fidelidad zonificado para área de banquete nupcial con refuerzo acústico balanceado.",
    "lighting": "Telón LED de micro-puntos con efecto cielo estrellado, iluminación cálida de haz concentrado sobre mesas y velones en cilindros de cristal.",
    "video": "Backing escénico con telón lumínico integrado a la temática romántica de la boda.",
    "fx": "Iluminación tenue de acento para centros de mesa con lirios y rosas, y efecto bokeh lumínico de fondo.",
    "rigging": "Montaje de mesa con cubertería dorada, bajoplatos de cristal labrado y estructura de soporte para telón estrellado."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795040393905-32751335.webp",
    "category": "bodas",
    "titleEs": "Banquete nupcial con ambientación botánica en Casa Real",
    "titleEn": "Wedding banquet with botanical lighting at Casa Real",
    "order": 22,
    "active": true,
    "venueEs": "Salón Colonial Casa Real · Centro Histórico, Cartagena",
    "venueEn": "Colonial Ballroom Casa Real · Historic Center, Cartagena",
    "year": "2026",
    "attendance": "120 – 220 invitados",
    "sound": "Distribución estereofónica de audio ambiental para cena nupcial con microfonía para brindis y discursos.",
    "lighting": "Bañadores Par LED a batería con luz cálida rasante en muros coloniales y realce botánico de palmeras areca.",
    "video": "Integración arquitectónica sin pantallas visibles en área de comedor para resaltar la atmósfera colonial íntima.",
    "fx": "Iluminación cálida perimetral de contraste y centros de mesa florales iluminados con velas naturales.",
    "rigging": "Distribución de mesas redondas con sillería Thonet en madera natural y lencería marfil de caída completa."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795040395589-2bcaa28b.webp",
    "category": "bodas",
    "titleEs": "Mesa de gala, cristalería fina & show de luces en Casa Real",
    "titleEn": "Gala table, fine glassware & light show at Casa Real",
    "order": 23,
    "active": true,
    "venueEs": "Salón de Eventos Casa Real · Centro Histórico, Cartagena",
    "venueEn": "Event Hall Casa Real · Historic Center, Cartagena",
    "year": "2026",
    "attendance": "120 – 220 invitados",
    "sound": "Sistema de audio de sala con cobertura uniforme y monitores para cuarteto de cuerdas en vivo.",
    "lighting": "Haces móviles Beam 7R cortando la atmósfera con luz blanca brillante combinados con telón de estrellas de fondo.",
    "video": "Diseño lumínico dinámico sincronizado para momentos clave de la recepción.",
    "fx": "Máquina de niebla ligera Haze para definición de rayos de luz sobre mesas de invitados y copas de cristal.",
    "rigging": "Puesta en escena de mesa de gala con candelabros de vidrio, cubiertos dorados y papelería personalizada."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795040397288-52545198.webp",
    "category": "bodas",
    "titleEs": "Producción técnica integral, sonido Line Array & luces en Casa Real",
    "titleEn": "Full technical production, Line Array sound & lights at Casa Real",
    "order": 24,
    "active": true,
    "venueEs": "Salón Principal Casa Real · Centro Histórico, Cartagena",
    "venueEn": "Main Ballroom Casa Real · Historic Center, Cartagena",
    "year": "2026",
    "attendance": "120 – 220 invitados",
    "sound": "Sistema Line Array profesional activo de tiro directo con subwoofers reforzados para fiesta y monitoreo de DJ.",
    "lighting": "Cabezas móviles Beam 7R con abanico de haces sincronizados, iluminación perimetral en palmeras y telón de micro-leds.",
    "video": "Cabina de DJ integrada a escenografía con percusión latina y backing oscuro reflectivo.",
    "fx": "Atmósfera Haze profesional para haz volumétrico y fuegos fríos para momentos culminantes.",
    "rigging": "Estructuras de elevación segura para columnas de sonido Line Array y canalización estética de cableado."
  },
  {
    "url": "/api/gallery/image/enigma-gallery-1795040398823-c569e6ab.webp",
    "category": "bodas",
    "titleEs": "Área de cóctel & lounge colonial en patio de Casa Real",
    "titleEn": "Cocktail area & colonial lounge in Casa Real courtyard",
    "order": 25,
    "active": true,
    "venueEs": "Patio Colonial Casa Real · Centro Histórico, Cartagena",
    "venueEn": "Colonial Courtyard Casa Real · Historic Center, Cartagena",
    "year": "2026",
    "attendance": "100 – 180 invitados",
    "sound": "Audio ambiental zonificado para área de cóctel con reproducción acústica de alta fidelidad para lounge y bienvenida.",
    "lighting": "Iluminación arquitectónica cálida en arquerías coloniales de doble altura, ventanales de hierro y palmeras tropicales.",
    "video": "Espacio de cóctel de diseño limpio y patrimonial enfocado en la interacción de los invitados.",
    "fx": "Iluminación botánica focalizada y centros florales en vasijas rústicas de cerámica sobre mesas de madera.",
    "rigging": "Mesas altas periqueras en madera noble con butacas cross-back y vegetación exuberante integrada."
  }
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
