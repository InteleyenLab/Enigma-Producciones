import type { Lang } from "@/lib/i18n";

/**
 * Contenido editorial rico por servicio (bilingüe).
 * Los datos base (nombre/desc/orden/activo) viven en la base de datos y son
 * editables desde el panel admin; el contenido de las páginas de detalle
 * (descripción larga, características, equipos con specs y FAQs) vive aquí
 * para garantizar SEO, rendimiento y consistencia.
 */

export interface Bilingual {
  es: string;
  en: string;
}
export const bi = (es: string, en: string): Bilingual => ({ es, en });
export const pick = (b: Bilingual, lang: Lang) => (lang === "es" ? b.es : b.en);

export interface EquipmentItem {
  img: string;
  name: Bilingual;
  desc: Bilingual;
  specs: { es: string[]; en: string[] };
}

export interface FaqItem {
  q: Bilingual;
  a: Bilingual;
}

export interface ServiceRich {
  slug: string;
  icon: string;
  name: Bilingual;
  image: string;
  tagline: Bilingual;
  short: Bilingual;
  long: Bilingual[];
  features: Bilingual[];
  equipment: EquipmentItem[];
  faqs: FaqItem[];
}

export const SERVICES: ServiceRich[] = [
  {
    slug: "sonido",
    icon: "speaker",
    name: bi("Sonido Profesional", "Professional Sound"),
    image: "/images/equipment/line-array.jpg",
    tagline: bi(
      "Audio profesional que se siente en cada nota",
      "Professional audio you feel in every note"
    ),
    short: bi(
      "Sistemas line array, subwoofers de alto rendimiento y micrófonos Shure para una experiencia de audio impecable.",
      "Line array systems, high-performance subwoofers and Shure microphones for an impeccable audio experience."
    ),
    long: [
      bi(
        "Nuestro sistema de sonido está diseñado para que usted y sus invitados vivan la mejor experiencia en calidad de audio durante todo su evento. Partimos de un estudio acústico del salón o espacio: dimensiones, aforo, materiales y ubicación del escenario, para definir la cantidad de módulos, la altura de vuelo y la potencia real necesaria.",
        "Our sound system is designed so that you and your guests enjoy the best audio quality throughout your event. We start with an acoustic study of the room: dimensions, capacity, materials and stage location, to determine the number of modules, flying height and the real power required."
      ),
      bi(
        "Trabajamos con sistemas line array de tres vías con amplificación clase D y subwoofers de 18 pulgadas que entregan graves profundos sin saturar. Todo el sistema es procesado por DSP: ecualización, delays y limitadores calibrados por nuestro ingeniero de sonido, que permanece operando durante toda la celebración.",
        "We work with three-way line array systems with class D amplification and 18-inch subwoofers that deliver deep lows without saturation. The entire system is DSP-processed: equalization, delays and limiters calibrated by our sound engineer, who operates the system throughout the celebration."
      ),
      bi(
        "Para la transmisión de la voz usamos micrófonos inalámbricos Shure de la serie SLX-D, el estándar en bodas y conferencias: claridad digital para votos, discursos y presentaciones sin cortes ni interferencias. También integramos bandas, DJs y presentaciones en vivo al mismo sistema con monitoreo independiente.",
        "For voice reinforcement we use Shure SLX-D series wireless microphones, the standard for weddings and conferences: digital clarity for vows, speeches and presentations with no dropouts or interference. We also integrate live bands, DJs and performances into the same system with independent monitoring."
      ),
    ],
    features: [
      bi("Diseño acústico previo del salón o espacio", "Previous acoustic design of the venue"),
      bi("Ingeniero de sonido operando todo el evento", "Sound engineer operating the whole event"),
      bi("Cobertura uniforme desde 50 hasta 1.500 invitados", "Even coverage from 50 to 1,500 guests"),
      bi("Integración con banda, DJ y presentaciones en vivo", "Integration with live band, DJ and shows"),
      bi("Respaldos de energía y equipos redundantes", "Power backups and redundant equipment"),
      bi("Montaje, prueba y calibración horas antes", "Setup, soundcheck and calibration hours before"),
    ],
    equipment: [
      {
        img: "/images/equipment/line-array.jpg",
        name: bi("Sistema Line Array + Subwoofers", "Line Array + Subwoofer System"),
        desc: bi(
          "Módulos activos de tres vías colgados o apilados según el salón, con subgraves de 18 pulgadas para un sonido envolvente.",
          "Active three-way modules, flown or ground-stacked depending on the venue, with 18-inch subwoofers for enveloping sound."
        ),
        specs: {
          es: [
            "Módulos activos de 3 vías, amplificación clase D",
            "Hasta 129 dB SPL por módulo · 70 Hz – 19 kHz",
            "Subwoofer profesional 2×18\" · hasta 7.200 W pico y 142 dB",
            "Cobertura pareja para eventos de 100 a 1.500 asistentes",
          ],
          en: [
            "Active 3-way modules, class D amplification",
            "Up to 129 dB SPL per module · 70 Hz – 19 kHz",
            "Pro 2×18\" subwoofer · up to 7,200 W peak and 142 dB",
            "Even coverage for events of 100 to 1,500 guests",
          ],
        },
      },
      {
        img: "/images/equipment/console.jpg",
        name: bi("Consola Digital de Última Generación", "State-of-the-Art Digital Console"),
        desc: bi(
          "Mezcla en vivo con memorias, efectos y grabación multicanal para conservar los mejores momentos del evento.",
          "Live mixing with memories, effects and multichannel recording to keep the best moments of the event."
        ),
        specs: {
          es: [
            "Hasta 48 canales de mezcla (40 mono + 2 estéreo)",
            "Preamplificadores XLR con alimentación phantom +48V",
            "Faders motorizados, buses auxiliares y grupos DCA",
            "Grabación multitrack por USB disponible",
          ],
          en: [
            "Up to 48 mixing channels (40 mono + 2 stereo)",
            "XLR preamps with +48V phantom power",
            "Motorized faders, aux buses and DCA groups",
            "USB multitrack recording available",
          ],
        },
      },
      {
        img: "/images/equipment/microfono.jpg",
        name: bi("Micrófonos Inalámbricos Shure SLX-D", "Shure SLX-D Wireless Microphones"),
        desc: bi(
          "El estándar para votos, discursos y presentaciones: audio digital puro sin cortes ni interferencias.",
          "The standard for vows, speeches and presentations: pure digital audio with no dropouts or interference."
        ),
        specs: {
          es: [
            "Transmisión digital con audio de 24 bits",
            "Alcance de 100 m en línea de vista",
            "Rango RF 470 – 937,5 MHz según región",
            "Hasta 8 horas de operación con 2 pilas AA",
          ],
          en: [
            "Digital transmission with 24-bit audio",
            "100 m range in line of sight",
            "RF range 470 – 937.5 MHz by region",
            "Up to 8 hours of operation on 2 AA batteries",
          ],
        },
      },
    ],
    faqs: [
      {
        q: bi("¿Cuánta potencia de sonido necesito para mi evento?", "How much sound power do I need for my event?"),
        a: bi(
          "Depende del aforo, el tamaño del salón y si es abierto o cerrado. Como referencia: 50–100 invitados requieren un sistema compacto; de 150 a 300 usamos line array con subwoofers; y por encima de 300 configuramos arreglos laterales y delays. Nuestro ingeniero realiza este cálculo al recibir tu cotización, sin costo adicional.",
          "It depends on capacity, room size and whether it is indoors or outdoors. As a reference: 50–100 guests need a compact system; for 150 to 300 we deploy line array with subwoofers; above 300 we configure side arrays and delays. Our engineer performs this calculation when you request your quote, at no extra cost."
        ),
      },
      {
        q: bi("¿El servicio incluye técnico u operador de sonido?", "Does the service include a sound technician?"),
        a: bi(
          "Sí. Todos nuestros paquetes de sonido incluyen operador certificado que monta, calibra y opera el sistema durante toda la celebración: microfonía de ceremonia, discursos, entrada de la novia, primer baile y pista de baile.",
          "Yes. All our sound packages include a certified operator who sets up, calibrates and runs the system throughout the celebration: ceremony microphones, speeches, the bride's entrance, first dance and dance floor."
        ),
      },
      {
        q: bi("¿Pueden conectar una banda o presentaciones en vivo?", "Can you connect a live band or performances?"),
        a: bi(
          "Sí. Integramos bandas, mariachis, cantantes o presentadores al mismo sistema con canales independientes, monitores de piso o in-ear para los artistas y consola dedicada, para que todo suene uniforme sin importar cuántos actos tengan.",
          "Yes. We integrate bands, mariachi, singers or hosts into the same system with independent channels, floor monitors or in-ears for artists and a dedicated console, so everything sounds consistent no matter how many acts you have."
        ),
      },
      {
        q: bi("¿Qué pasa si el evento es al aire libre?", "What if the event is outdoors?"),
        a: bi(
          "Dimensionamos la potencia para espacios abiertos (donde el sonido se dispersa más), protegemos los equipos con cubiertas y elevamos las conexiones. Si el plan requiere respaldo, coordinamos plantas eléctricas. También definimos un plan de lluvia contigo.",
          "We size the power for open spaces (where sound disperses more), protect the equipment with covers and elevate connections. If the plan requires backup, we coordinate power generators. We also define a rain plan with you."
        ),
      },
    ],
  },
  {
    slug: "iluminacion",
    icon: "lightbulb",
    name: bi("Iluminación & Estructura", "Lighting & Structure"),
    image: "/images/equipment/moving-heads.jpg",
    tagline: bi(
      "Conceptos de luz que transforman espacios",
      "Light concepts that transform spaces"
    ),
    short: bi(
      "Luces móviles Chauvet, uplighting, trimalla y estructuras certificadas para ambientaciones de gran impacto.",
      "Chauvet moving heads, uplighting, truss and certified structures for high-impact ambience."
    ),
    long: [
      bi(
        "La creatividad hace parte de nuestra promesa. Utilizamos las mejores estructuras y cuidamos cada detalle para que vivas una verdadera experiencia: diseñamos conceptos de iluminación modernos y personalizados, operados por personal capacitado, que acompañan cada momento del evento con la intensidad y el color adecuados.",
        "Creativity is part of our promise. We use the best structures and take care of every detail so you live a true experience: we design modern, personalized lighting concepts, operated by trained staff, accompanying every moment of the event with the right intensity and color."
      ),
      bi(
        "Nuestro portafolio va desde uplighting elegante que viste las paredes del salón con tonos dorados o colores de tu paleta, hasta shows de cabezas móviles sincronizados con la música para la pista de baile. Complementamos con cortinas de luces, luces Edison, barras LED y lámparas de mimbre para lograr ambientes cálidos o vanguardistas.",
        "Our portfolio ranges from elegant uplighting that dresses the room walls with golden tones or your palette colors, to moving head shows synchronized with the music for the dance floor. We complement with curtain lights, Edison bulbs, LED bars and wicker lamps to achieve warm or cutting-edge atmospheres."
      ),
      bi(
        "Todas las estructuras —trimalla, torres y escenarios— son certificadas y calculadas: altura de vuelo, carga, anclajes y seguridad. El montaje se realiza horas antes del evento con pruebas completas, para que solo te ocupes de disfrutar.",
        "All structures —truss, towers and stages— are certified and calculated: flying height, load, anchoring and safety. Setup takes place hours before the event with full tests, so you only worry about enjoying."
      ),
    ],
    features: [
      bi("Diseño de iluminación personalizado por momento", "Custom lighting design per moment"),
      bi("Luces móviles Chauvet operadas en escena", "Chauvet moving heads operated live"),
      bi("Uplighting con la paleta de colores del evento", "Uplighting with the event color palette"),
      bi("Estructuras certificadas con cálculo de carga", "Certified structures with load calculation"),
      bi("Cortinas de luces, Edison y lámparas de mimbre", "Curtain lights, Edison bulbs and wicker lamps"),
      bi("Show sincronizado con la música para la pista", "Music-synchronized show for the dance floor"),
    ],
    equipment: [
      {
        img: "/images/equipment/moving-heads.jpg",
        name: bi("Luces Móviles Chauvet", "Chauvet Moving Heads"),
        desc: bi(
          "Cabezas móviles de spot y beam que dibujan haces, colores y gobos sobre la pista, sincronizadas con cada canción.",
          "Spot and beam moving heads that draw beams, colors and gobos over the dance floor, synchronized to every song."
        ),
        specs: {
          es: [
            "Línea Chauvet: desde 75 W LED (Intimidator 260X) hasta 300 W",
            "Beam ultraestrecho de 0,8° (serie Rogue) para haces largos",
            "Ruedas de colores y gobos con cambios en escena",
            "Control DMX programado por nuestro operador",
          ],
          en: [
            "Chauvet line: from 75 W LED (Intimidator 260X) up to 300 W",
            "Ultra-narrow 0.8° beam (Rogue series) for long throws",
            "Color and gobo wheels with live changes",
            "DMX control programmed by our operator",
          ],
        },
      },
      {
        img: "/images/equipment/par-led.jpg",
        name: bi("Par LED & Uplighting", "LED Par & Uplighting"),
        desc: bi(
          "Baños de color sobre paredes, techos y jardines que unifican la estética del salón con tu paleta.",
          "Color washes on walls, ceilings and gardens that unify the room's aesthetics with your palette."
        ),
        specs: {
          es: [
            "Proyectores LED RGBW con mezcla de miles de colores",
            "Dimerización 0–100 % sin parpadeo en video",
            "Montaje en piso, pared o estructura con cables de seguridad",
            "Tonos cálidos dorados ideales para bodas",
          ],
          en: [
            "RGBW LED fixtures with thousands of colors",
            "0–100 % flicker-free dimming on video",
            "Floor, wall or truss mounting with safety cables",
            "Warm golden tones ideal for weddings",
          ],
        },
      },
      {
        img: "/images/equipment/truss.jpg",
        name: bi("Trimalla y Estructuras Certificadas", "Truss and Certified Structures"),
        desc: bi(
          "Torres, arcos y marcos que vuelan audio e iluminación con seguridad certificada sobre tus invitados.",
          "Towers, arches and frames that fly audio and lighting with certified safety above your guests."
        ),
        specs: {
          es: [
            "Truss de aluminio de uso profesional",
            "Cálculo de cargas y anclajes por evento",
            "Vuelo de line array, luces y pantallas",
            "Personal certificado en montaje en altura",
          ],
          en: [
            "Professional-grade aluminum truss",
            "Load and anchoring calculation per event",
            "Flying line array, lighting and LED screens",
            "Certified staff for work at height",
          ],
        },
      },
    ],
    faqs: [
      {
        q: bi("¿Puedo tener un diseño de iluminación único para mi boda?", "Can I get a unique lighting design for my wedding?"),
        a: bi(
          "Sí, ese es nuestro sello. Trabajamos contigo y tu decorador: nos compartes paleta, referencias y momentos clave (entrada, vals, primer baile) y creamos un concepto de luz propio, con pruebas previas cuando el venue lo permite.",
          "Yes, that is our hallmark. We work with you and your decorator: you share palette, references and key moments (entrance, waltz, first dance) and we create a bespoke lighting concept, with rehearsals when the venue allows it."
        ),
      },
      {
        q: bi("¿La iluminación funciona en eventos de día?", "Does lighting work for daytime events?"),
        a: bi(
          "Sí. De día priorizamos texturas y detalles: lámparas de mimbre, luces Edison, cortinas de luces y tonos cálidos que complementan la luz natural. Los beams y shows cobran protagonismo cuando oscurece.",
          "Yes. During the day we prioritize textures and details: wicker lamps, Edison bulbs, curtain lights and warm tones that complement natural light. Beams and shows take center stage after dark."
        ),
      },
      {
        q: bi("¿Las estructuras son seguras para montar sobre invitados?", "Are the structures safe above guests?"),
        a: bi(
          "Absolutamente. Toda estructura es certificada: calculamos carga por punto, usamos anclajes y cables de seguridad, y el montaje en altura lo realiza personal entrenado. Ningún equipo se instala sin doble verificación.",
          "Absolutely. Every structure is certified: we calculate point loads, use anchors and safety cables, and work at height is performed by trained staff. No equipment is installed without double verification."
        ),
      },
      {
        q: bi("¿Con cuánta anticipación montan la iluminación?", "How early do you set up the lighting?"),
        a: bi(
          "Dependiendo de la complejidad, montamos entre 4 y 12 horas antes del evento, coordinando con el salón. Siempre dejamos todo probado y calibrado antes de que llegue el primer invitado.",
          "Depending on complexity, we set up between 4 and 12 hours before the event, coordinating with the venue. Everything is always tested and calibrated before the first guest arrives."
        ),
      },
    ],
  },
  {
    slug: "efectos",
    icon: "flame",
    name: bi("Efectos Especiales", "Special Effects"),
    image: "/images/equipment/sparkular.jpg",
    tagline: bi(
      "El momento WOW que nadie olvidará",
      "The WOW moment no one will forget"
    ),
    short: bi(
      "Sparkular, cryo jets, pistolas de CO₂, hazer y humo bajo: somos pioneros en conceptos innovadores de efectos.",
      "Sparkular, cryo jets, CO₂ guns, hazer and low fog: we pioneer innovative effect concepts."
    ),
    long: [
      bi(
        "Nuestra filosofía está basada en la calidad y en brindar la mejor experiencia en cada uno de nuestros servicios; por eso somos pioneros en la innovación de conceptos en materia de efectos especiales. Cada efecto se integra a una narrativa: la entrada de los novios, el cambio de argollas, el vals o el drop de la mejor canción de la noche.",
        "Our philosophy is based on quality and delivering the best experience in each of our services; that is why we are pioneers in innovating special effect concepts. Every effect is woven into a narrative: the couple's entrance, the ring exchange, the waltz or the drop of the night's best song."
      ),
      bi(
        "Contamos con máquinas de humo convencionales, hazer, máquinas de humo bajo, cryo jets, pistolas de CO₂ y sparkular (chispas frías). Todos los efectos operan con personal certificado y protocolos de seguridad: medimos distancias, ventilación y detectores del salón antes de cada activación.",
        "We have conventional fog machines, hazer, low fog machines, cryo jets, CO₂ guns and sparkular (cold sparks). All effects are operated by certified staff under safety protocols: we measure distances, ventilation and the venue's detectors before each activation."
      ),
      bi(
        "El resultado: fotografías y videos de nivel cinematográfico. El humo bajo convierte tu primer baile en una nube, las chispas frías enmarcan el baile del vals y los cryo jets encienden la pista con columnas de niebla de varios metros.",
        "The result: cinematic-grade photos and videos. Low fog turns your first dance into a cloud, cold sparks frame the waltz and cryo jets ignite the dance floor with meters-high fog columns."
      ),
    ],
    features: [
      bi("Sparkular: chispas frías seguras en interiores", "Sparkular: cold sparks safe indoors"),
      bi("Humo bajo para el primer baile (efecto nube)", "Low fog for the first dance (cloud effect)"),
      bi("Cryo jets y pistolas de CO₂ para la pista", "Cryo jets and CO₂ guns for the dance floor"),
      bi("Hazer que realza los haces de luz", "Hazer that enhances light beams"),
      bi("Operación con personal certificado", "Operation by certified staff"),
      bi("Sincronización con música y luces", "Synchronization with music and lights"),
    ],
    equipment: [
      {
        img: "/images/equipment/sparkular.jpg",
        name: bi("Sparkular · Chispas Frías", "Sparkular · Cold Sparks"),
        desc: bi(
          "Fuentes de chispas doradas sin pólvora: el efecto más solicitado para entradas, vals y primer baile.",
          "Gunpowder-free golden spark fountains: the most requested effect for entrances, waltz and first dance."
        ),
        specs: {
          es: [
            "Chispas de hasta 5 m de altura ajustables",
            "500 W por unidad con control DMX",
            "No genera calor ni llama: seguro en interiores",
            "Hasta 54 unidades enlazadas en serie",
          ],
          en: [
            "Adjustable sparks up to 5 m high",
            "500 W per unit with DMX control",
            "No heat or flame: safe indoors",
            "Up to 54 units linked in series",
          ],
        },
      },
      {
        img: "/images/equipment/co2-jet.jpg",
        name: bi("Cryo Jets y Pistolas de CO₂", "Cryo Jets and CO₂ Guns"),
        desc: bi(
          "Columnas de niebla blanca que estallan con la música: energía pura para el momento más alto de la fiesta.",
          "White fog columns that burst with the music: pure energy for the party's highest moment."
        ),
        specs: {
          es: [
            "Columnas de niebla de 6 – 8 m de altura",
            "Pistolas de CO₂ operadas a mano en la pista",
            "Efecto instantáneo sincronizado con el DJ",
            "Consumo controlado con sifones de respaldo",
          ],
          en: [
            "6 – 8 m high fog columns",
            "Hand-operated CO₂ guns on the dance floor",
            "Instant effect synced with the DJ",
            "Controlled consumption with backup siphons",
          ],
        },
      },
      {
        img: "/images/equipment/hazer.jpg",
        name: bi("Hazer, Humo Convencional y Humo Bajo", "Hazer, Conventional and Low Fog"),
        desc: bi(
          "La atmósfera que hace visible la luz: texturas suaves para el show y nubes densas para caminar entre ellas.",
          "The atmosphere that makes light visible: soft textures for the show and dense clouds to walk through."
        ),
        specs: {
          es: [
            "Hazer: neblina fina que realza haces sin molestar",
            "Humo bajo que se asienta a nivel del suelo",
            "Humo convencional para entradas y escenas",
            "Fluidos base agua, no tóxicos y sin olores",
          ],
          en: [
            "Hazer: fine mist that enhances beams without bothering",
            "Low fog that settles at floor level",
            "Conventional fog for entrances and scenes",
            "Water-based, non-toxic, odorless fluids",
          ],
        },
      },
    ],
    faqs: [
      {
        q: bi("¿Las chispas frías son seguras en salones cerrados?", "Are cold sparks safe indoors?"),
        a: bi(
          "Sí. El sparkular no genera llama ni calor: son chispas frías producidas por un compuesto metálico granulado, aprobadas para uso en interiores. Aun así, coordinamos con el salón, respetamos distancias de seguridad con los invitados y cortinas, y operamos siempre con personal certificado.",
          "Yes. Sparkulars produce no flame or heat: the sparks are cold, generated by a granulated metallic compound, approved for indoor use. Even so, we coordinate with the venue, respect safety distances from guests and drapes, and always operate with certified staff."
        ),
      },
      {
        q: bi("¿En qué momentos se activan los efectos?", "At which moments are the effects activated?"),
        a: bi(
          "Los coordinamos contigo y tu planner: entrada de los novios, bienvenida, cambio de argollas, vals, primer baile con humo bajo, y el drop de la fiesta con cryo jets o pistolas de CO₂. Cada activación se ensaya en el montaje para que sea perfecta en el momento real.",
          "We coordinate them with you and your planner: couple's entrance, welcome, ring exchange, waltz, first dance with low fog, and the party's drop with cryo jets or CO₂ guns. Every activation is rehearsed during setup so it is perfect in the real moment."
        ),
      },
      {
        q: bi("¿El humo activa los detectores del salón?", "Does fog trigger the venue's detectors?"),
        a: bi(
          "Puede hacerlo si el salón tiene detectores de humo sensibles o aspersores. Por eso, antes de contratar, verificamos el sistema contra incendios del venue y acordamos el tipo de efecto seguro: el hazer produce una neblina mucho más ligera y suele ser aceptado en todos los salones.",
          "It can, if the venue has sensitive smoke detectors or sprinklers. That is why, before contracting, we check the venue's fire system and agree on the safe effect type: the hazer produces a much lighter mist and is usually accepted at all venues."
        ),
      },
      {
        q: bi("¿Los efectos manchan o dejan residuo?", "Do the effects stain or leave residue?"),
        a: bi(
          "No. Los fluidos son base agua y las chispas frías no dejan ceniza activa. Al final del evento realizamos limpieza ligera de las zonas de activación y entregamos el salón como lo recibimos.",
          "No. Fluids are water-based and cold sparks leave no active ash. After the event we perform light cleaning of activation zones and hand back the venue as we received it."
        ),
      },
    ],
  },
  {
    slug: "pantallas",
    icon: "monitor",
    name: bi("Pantallas LED", "LED Screens"),
    image: "/images/equipment/led-wall.jpg",
    tagline: bi(
      "Gran impacto visual para eventos que se recuerdan",
      "Big visual impact for memorable events"
    ),
    short: bi(
      "Pantallas LED modulares de alta resolución para escenarios, transmisiones y presentación de contenido.",
      "High-resolution modular LED screens for stages, streams and content display."
    ),
    long: [
      bi(
        "Nuestras pantallas juegan un papel muy importante dentro de nuestros eventos: con ellas creamos escenarios de gran impacto visual que le dan un factor diferencial a cada celebración. Montamos desde pantallas central de escenario hasta arreglos en forma de L, pantallas laterales y pisos LED.",
        "Our screens play a very important role in our events: with them we create high-impact visual stages that give each celebration a differential factor. We mount central stage screens, L-shaped arrangements, side screens and LED floors."
      ),
      bi(
        "Usamos paneles LED de alquiler con pitch P3.9 para interiores, el punto óptimo entre resolución y brillo para salones: tus videos, fotos y animaciones se ven nítidos desde la primera fila hasta la última mesa. Para eventos corporativos sumamos proyectores láser y monitores de apoyo.",
        "We use rental LED panels with P3.9 pitch for indoors, the sweet spot between resolution and brightness for ballrooms: your videos, photos and animations look sharp from the first row to the last table. For corporate events we add laser projectors and support monitors."
      ),
      bi(
        "El servicio incluye la curaduría y edición de contenido: armamos la línea de tiempo visual del evento con tus fotos, videos preboda, logos corporativos y animaciones sincronizadas con el show de luces.",
        "The service includes content curation and editing: we build the visual timeline of the event with your photos, pre-wedding videos, corporate logos and animations synchronized with the light show."
      ),
    ],
    features: [
      bi("Configuraciones central, lateral, en L o piso LED", "Central, side, L-shaped or LED floor configs"),
      bi("Pitch P3.9: nítida incluso en primeros planos", "P3.9 pitch: sharp even in close-ups"),
      bi("Edición y curaduría de contenido incluida", "Included content editing and curation"),
      bi("Transmisión en vivo (livestream) opcional", "Optional live streaming"),
      bi("Ideal para bodas, quinceañeros y corporativos", "Ideal for weddings, quinceañeras and corporate"),
      bi("Montaje sobre tarima o colgada en truss", "Stage-mounted or truss-flown setup"),
    ],
    equipment: [
      {
        img: "/images/equipment/led-wall.jpg",
        name: bi("Pantalla LED P3.9 de Alquiler", "P3.9 Rental LED Screen"),
        desc: bi(
          "Gabinetes modulares que combinamos para armar el tamaño exacto que tu escenario necesita.",
          "Modular cabinets we combine to build the exact size your stage needs."
        ),
        specs: {
          es: [
            "Pitch 3,91 mm ≈ 65.536 píxeles por m²",
            "Gabinetes estándar de 500 × 500 mm",
            "Brillo alto y colores vivos para interiores",
            "Tamaños a la medida: de 2×3 m hasta 6×4 m",
          ],
          en: [
            "3.91 mm pitch ≈ 65,536 pixels per m²",
            "Standard 500 × 500 mm cabinets",
            "High brightness and vivid colors for indoors",
            "Custom sizes: from 2×3 m up to 6×4 m",
          ],
        },
      },
      {
        img: "/images/equipment/console.jpg",
        name: bi("Procesador de Video y Contenido", "Video Processor and Content"),
        desc: bi(
          "Conmutación en vivo entre fuentes: videos, cámara, gráficos y backgrounds animados.",
          "Live switching between sources: videos, camera, graphics and animated backgrounds."
        ),
        specs: {
          es: [
            "Procesador de video para conmutar fuentes en vivo",
            "Reproducción de MP4, loops y animaciones",
            "Entrada de cámara para proyectar en vivo",
            "Técnico operador durante todo el evento",
          ],
          en: [
            "Video processor to switch live sources",
            "Playback of MP4, loops and animations",
            "Camera input for live projection",
            "Operator technician throughout the event",
          ],
        },
      },
    ],
    faqs: [
      {
        q: bi("¿Qué tamaño de pantalla necesito?", "What screen size do I need?"),
        a: bi(
          "Como regla rápida: para salones de 100–200 invitados una central de 3×2 m es ideal; de 200 a 400 recomendamos 4×3 m o formato en L; y por encima de 400, combinamos central + laterales. En el cotizador te sugerimos la configuración según tu aforo.",
          "Quick rule: for rooms with 100–200 guests a 3×2 m central screen is ideal; for 200 to 400 we recommend 4×3 m or L-shape; above 400 we combine central + side screens. The quoter suggests the configuration based on your capacity."
        ),
      },
      {
        q: bi("¿Pueden proyectar en vivo la ceremonia o el vals?", "Can you live-project the ceremony or the waltz?"),
        a: bi(
          "Sí. Sumamos cámaras operadas por nuestro equipo para proyectar en vivo la ceremonia, el vals o la entrada a pantalla gigante, para que todos los invitados —aun los que están lejos del escenario— vivan cada detalle.",
          "Yes. We add cameras operated by our team to live-project the ceremony, waltz or entrance on the big screen, so every guest — even those far from the stage — lives every detail."
        ),
      },
      {
        q: bi("¿Quién prepara los videos y fotos que se proyectan?", "Who prepares the videos and photos to be displayed?"),
        a: bi(
          "Nosotros. Incluimos edición y curaduría: nos compartes tu material (fotos, videos preboda, logos) y armamos la línea de tiempo visual con transiciones, música y animaciones sincronizadas con el show.",
          "We do. Editing and curation are included: you share your material (photos, pre-wedding videos, logos) and we build the visual timeline with transitions, music and show-synchronized animations."
        ),
      },
      {
        q: bi("¿Puedo usar la pantalla para un evento corporativo?", "Can I use the screen for a corporate event?"),
        a: bi(
          "Por supuesto: transmisiones híbridas, presentaciones con speaker, proyección de pitch, karaokes corporativos y firma de convenios en vivo. Integramos laptops, PowerPoint/Keynote y señal de cámara.",
          "Of course: hybrid streams, speaker presentations, pitch projection, corporate karaoke and live agreement signing. We integrate laptops, PowerPoint/Keynote and camera feed."
        ),
      },
    ],
  },
  {
    slug: "tarimas",
    icon: "layers",
    name: bi("Tarimas & Pasarelas", "Stages & Runways"),
    image: "/images/equipment/truss.jpg",
    tagline: bi(
      "Escenarios y pasarelas construidos a la medida",
      "Stages and runways built to measure"
    ),
    short: bi(
      "Tarimas modulares, pasarelas y escenarios con estructuras certificadas para cualquier salón o jardín.",
      "Modular stages, runways and scenes with certified structures for any ballroom or garden."
    ),
    long: [
      bi(
        "La tarima es el corazón del escenario: sobre ella ocurren la ceremonia, el vals, el show y los discursos. Construimos tarimas modulares del tamaño y la altura exactos para tu espacio — desde plataformas bajas de 20 cm para bodas íntimas, hasta escenarios de 1,5 m para conciertos y pasarelas de quince años.",
        "The stage is the heart of the show: the ceremony, waltz, performance and speeches happen on it. We build modular stages in the exact size and height for your space — from low 20 cm platforms for intimate weddings to 1.5 m stages for concerts and quinceañera runways."
      ),
      bi(
        "Trabajamos sobre cualquier superficie: salones, jardines, terrazas e incluso piscinas cubiertas. La estructura es certificada con cálculo de carga, nivelación perfecta y recubrimientos en negro, blanco o alfombrado. Integramos el backdrop o telón de fondo con iluminación y pantallas si tu diseño lo requiere.",
        "We work on any surface: ballrooms, gardens, terraces and even covered pools. The structure is certified with load calculation, perfect leveling and black, white or carpeted finishes. We integrate the backdrop with lighting and screens if your design requires it."
      ),
      bi(
        "Todo se entrega probado: rampas de acceso, barandas cuando la altura lo exige, y montaje coordinado con el salón para que la tarima esté lista antes del primer ensayo del evento.",
        "Everything is delivered tested: access ramps, handrails when height requires them, and setup coordinated with the venue so the stage is ready before the event's first rehearsal."
      ),
    ],
    features: [
      bi("Tarimas modulares de 20 cm a 1,5 m de altura", "Modular stages from 20 cm to 1.5 m high"),
      bi("Pasarelas para quince años y desfiles", "Runways for quinceañeras and fashion shows"),
      bi("Montaje sobre cualquier superficie", "Setup on any surface"),
      bi("Recubrimiento negro, blanco o alfombra", "Black, white or carpet finish"),
      bi("Integración con backdrop, luces y pantallas", "Integration with backdrop, lights and screens"),
      bi("Estructura certificada con cálculo de carga", "Certified structure with load calculation"),
    ],
    equipment: [
      {
        img: "/images/equipment/truss.jpg",
        name: bi("Tarima Modular Certificada", "Certified Modular Stage"),
        desc: bi(
          "Plataformas de aluminio que se combinan para lograr la medida exacta del escenario o pasarela.",
          "Aluminum platforms combined to achieve the exact stage or runway size."
        ),
        specs: {
          es: [
            "Módulos de 1×1 m y 2×1 m combinables",
            "Alturas de 20, 40, 60 y 100 cm (hasta 1,5 m)",
            "Capacidad de carga para bandas y equipos completos",
            "Rampas y escaleras de acceso incluidas",
          ],
          en: [
            "1×1 m and 2×1 m combinable modules",
            "Heights of 20, 40, 60 and 100 cm (up to 1.5 m)",
            "Load capacity for full bands and gear",
            "Access ramps and stairs included",
          ],
        },
      },
      {
        img: "/images/equipment/par-led.jpg",
        name: bi("Backdrop y Respaldo Escénico", "Backdrop and Stage Backing"),
        desc: bi(
          "Telones, cortinas y paneles que cierran el escenario visualmente detrás de la tarima.",
          "Drapes, curtains and panels that visually close the stage behind the platform."
        ),
        specs: {
          es: [
            "Backdrop negro o blanco con pliegues escénicos",
            "Cortinas de luces cálidas detrás del escenario",
            "Integración con pantalla LED central",
            "Marcos de truss con uplighting",
          ],
          en: [
            "Black or white scenic backdrop with pleats",
            "Warm curtain lights behind the stage",
            "Integration with central LED screen",
            "Truss frames with uplighting",
          ],
        },
      },
    ],
    faqs: [
      {
        q: bi("¿Qué tamaño de tarima necesito?", "What stage size do I need?"),
        a: bi(
          "Para una boda de 150 invitados, una tarima de 6×3 m es cómoda para ceremonia y vals; los quince años suelen pedir pasarela adicional de 6 a 10 m; y una banda de 6 músicos necesita mínimo 5×3 m. En el cotizador calculamos la medida según tu evento.",
          "For a 150-guest wedding, a 6×3 m stage is comfortable for ceremony and waltz; quinceañeras usually add a 6 to 10 m runway; and a 6-member band needs at least 5×3 m. The quoter calculates the size for your event."
        ),
      },
      {
        q: bi("¿Pueden montar tarima en un jardín o sobre piscina?", "Can you set up a stage in a garden or over a pool?"),
        a: bi(
          "Sí. Montamos sobre césped, arena, baldosa o piscina cubierta con plataforma técnica: nivelamos con pérgolas y bases distribuidas para que la estructura quede firme y pareja sin dañar el piso del venue.",
          "Yes. We set up on grass, sand, tile or covered pools with a technical platform: we level with beams and distributed bases so the structure is firm and even without damaging the venue floor."
        ),
      },
      {
        q: bi("¿Cuánto tiempo toma el montaje?", "How long does setup take?"),
        a: bi(
          "Una tarima estándar de 6×3 m toma entre 2 y 4 horas con nuestro equipo; con pasarela y backdrop puede requerir 6 horas. Siempre coordinamos el horario con el salón y entregamos probada y limpia.",
          "A standard 6×3 m stage takes 2 to 4 hours with our crew; with runway and backdrop it may take 6 hours. We always coordinate timing with the venue and deliver it tested and clean."
        ),
      },
      {
        q: bi("¿La tarima resiste bandas en vivo con equipos pesados?", "Does the stage hold live bands with heavy gear?"),
        a: bi(
          "Sí. La estructura modular certificada soporta las cargas dinámicas de una banda completa con backline, bailarines y equipos. Para agrupaciones grandes hacemos cálculo de carga específico y refuerzos.",
          "Yes. The certified modular structure holds the dynamic loads of a full band with backline, dancers and gear. For large groups we perform a specific load calculation and add reinforcements."
        ),
      },
    ],
  },
  {
    slug: "dj",
    icon: "disc-3",
    name: bi("DJs Profesionales", "Professional DJs"),
    image: "/images/equipment/dj-booth.jpg",
    tagline: bi(
      "La pista de baile siempre llena, toda la noche",
      "A full dance floor all night long"
    ),
    short: bi(
      "DJs profesionales con cabina Pioneer, lectura en vivo de la pista y show sincronizado con luces y efectos.",
      "Professional DJs with Pioneer booths, live crowd reading and a show synced with lights and effects."
    ),
    long: [
      bi(
        "Nuestros DJs profesionales no solo ponen música: leen la pista, mezclan en vivo y construyen la curva de energía de la noche — desde el ambiente elegante de la cena, pasando por los ritmos que abren la pista, hasta el pico que hace que nadie quede sentado.",
        "Our professional DJs don't just play music: they read the crowd, mix live and build the night's energy curve — from the elegant dinner ambience, through the rhythms that open the dance floor, to the peak that leaves nobody seated."
      ),
      bi(
        "Operamos cabinas con equipos de la línea Pioneer DJ, controladoras de 4 canales y monitoreo en cabina, con respaldo doble de música y energía. La mesa de trabajo se coordina contigo antes del evento: primera canción, canciones prohibidas, momentos especiales y géneros favoritos de tus invitados.",
        "We operate booths with Pioneer DJ line equipment, 4-channel controllers and booth monitoring, with double music and power backup. The setlist is coordinated with you before the event: first song, do-not-play list, special moments and your guests' favorite genres."
      ),
      bi(
        "El show del DJ se integra con luces móviles, sparkular y pantallas: cuando llega la mejor canción de la noche, todo el sistema estalla sincronizado. También ofrecemos hora extra y seguimiento post-evento para que nada se quede pendiente.",
        "The DJ show integrates moving heads, sparkular and screens: when the night's best song arrives, the whole system bursts synchronized. We also offer extra hours and post-event follow-up so nothing is left pending."
      ),
    ],
    features: [
      bi("DJ profesional con experiencia en bodas y quinces", "Pro DJ experienced in weddings and quinceañeras"),
      bi("Cabina Pioneer con monitoreo propio", "Pioneer booth with its own monitoring"),
      bi("Reunión previa para definir la música del evento", "Pre-event meeting to define the music"),
      bi("Lista de canciones prohibidas y obligadas", "Do-not-play and must-play lists"),
      bi("Microfonía para discursos y momentos especiales", "Microphones for speeches and special moments"),
      bi("Hora extra disponible el mismo día", "Extra hour available same day"),
    ],
    equipment: [
      {
        img: "/images/equipment/dj-booth.jpg",
        name: bi("Cabina Profesional Pioneer DJ", "Professional Pioneer DJ Booth"),
        desc: bi(
          "Controladoras, reproductores y mezcladoras de la línea Pioneer DJ con respaldo doble de contenido.",
          "Pioneer DJ line controllers, players and mixers with double content backup."
        ),
        specs: {
          es: [
            "Controladora de 4 canales con pads de rendimiento",
            "Mezcladora dedicada y monitoreo en cabina",
            "Reproducción desde USB y laptop con respaldo",
            "Cofre/facade iluminado a juego con el show",
          ],
          en: [
            "4-channel controller with performance pads",
            "Dedicated mixer and booth monitoring",
            "Playback from USB and laptop with backup",
            "Lit booth facade matching the show",
          ],
        },
      },
      {
        img: "/images/equipment/moving-heads.jpg",
        name: bi("Show Sincronizado de Luces y FX", "Synchronized Lights and FX Show"),
        desc: bi(
          "El DJ controla la energía; el sistema la amplifica: luces, chispas y pantallas al ritmo de la pista.",
          "The DJ drives the energy; the system amplifies it: lights, sparks and screens at the beat of the floor."
        ),
        specs: {
          es: [
            "Luces móviles sincronizadas por el operador",
            "Activaciones de sparkular en los momentos clave",
            "Pantalla LED con visuales reactivas",
            "Hazer para haces llenos de textura",
          ],
          en: [
            "Moving heads synced by the operator",
            "Sparkular activations at key moments",
            "LED screen with reactive visuals",
            "Hazer for full textured beams",
          ],
        },
      },
    ],
    faqs: [
      {
        q: bi("¿Qué géneros de música tocan?", "What music genres do you play?"),
        a: bi(
          "Todo el espectro de una fiesta colombiana e internacional: vallenato, salsa, merengue, reggaetón, techno-merengue, música de los 80/90/2000, cross-over y tendencias globales. En la reunión previa definimos juntos la proporción de cada género según tus invitados.",
          "The full spectrum of a Colombian and international party: vallenato, salsa, merengue, reggaeton, techno-merengue, 80s/90s/2000s music, cross-over and global trends. In the pre-event meeting we define each genre's share together, based on your guests."
        ),
      },
      {
        q: bi("¿Podemos pedir canciones específicas o prohibir otras?", "Can we request specific songs or ban others?"),
        a: bi(
          "Sí. Armamos contigo la lista de canciones obligadas (entrada, vals, hora loca, serenata) y la lista de prohibidas. El DJ respeta ambas y, el día del evento, acepta peticiones razonables de los invitados filtradas con criterio profesional.",
          "Yes. We build with you the must-play list (entrance, waltz, hora loca, serenade) and the do-not-play list. The DJ respects both and, on the day, accepts reasonable guest requests filtered with professional judgment."
        ),
      },
      {
        q: bi("¿El DJ incluye microfonos para discursos?", "Does the DJ include microphones for speeches?"),
        a: bi(
          "Sí, incluimos micrófonos inalámbricos para los discursos, brindis y presentaciones, operados desde la cabina. Si tu evento necesita más micrófonos o un locutor, lo agregamos al paquete.",
          "Yes, we include wireless microphones for speeches, toasts and presentations, operated from the booth. If your event needs more microphones or a host, we add them to the package."
        ),
      },
      {
        q: bi("¿Qué pasa si la fiesta se extiende más de lo previsto?", "What if the party runs longer than planned?"),
        a: bi(
          "Ofrecemos hora extra que puedes contratar durante el mismo evento (según disponibilidad del salón). Si el corte es por el venue, el DJ hace el cierre con la canción acordada para despedir a los invitados con energía.",
          "We offer an extra hour you can hire during the event itself (subject to venue availability). If the cutoff is the venue's, the DJ performs the closing with the agreed song to send guests off with energy."
        ),
      },
    ],
  },
];

export const getService = (slug: string) => SERVICES.find((s) => s.slug === slug);
export const SERVICE_SLUGS = SERVICES.map((s) => s.slug);
