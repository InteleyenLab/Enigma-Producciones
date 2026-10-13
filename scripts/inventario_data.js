// Datos del inventario ENIGMA Producciones (Ronda 7).
// Fuentes: inventario registrado en la base de datos (68 ítems, 13 categorías),
// especificaciones ya publicadas en la web (src/lib/services-data.ts) y
// investigación web de fichas técnicas de fabricante (octubre 2026).
// estado: "ok" = referencia verificada · "pend" = por confirmar con el cliente.

// Especificación estándar del truss F34 290 (reutilizada en los 4 tramos).
const TRUSS_SPEC =
  "Truss de aluminio de uso profesional: 290 × 290 mm, tubo principal de 50 mm (aleación 6082-T6), unión por espigas y conos; cálculo de cargas y anclajes por evento (spec. web)";

const CATS = [
  {
    key: "ilum-ambiental",
    code: "ILA",
    label: "Iluminación ambiental",
    note: "Uplighting y decoración luminosa del salón.",
    items: [
      {
        name: "Reflectores LED 3 W",
        ref: "Foco decorativo LED 3 W (varios fabricantes)",
        status: "pend",
        specs: [
          "LED de 3 W, tono cálido 2700–3000 K o RGB",
          "Uso decorativo en salones y jardineras",
          "Alimentación 110–220 V, encendido directo (sin DMX)",
        ],
      },
      {
        name: "Par LED plug & play",
        ref: "Par LED inalámbrico recargable (uplight)",
        status: "pend",
        specs: [
          "Proyector LED RGBW con mezcla de miles de colores (spec. publicada en web)",
          "Dimerización 0–100 % sin parpadeo en video",
          "Batería recargable y radio DMX (sin tendido de cables)",
          "Montaje en piso, pared o estructura con cables de seguridad",
        ],
      },
      {
        name: "Reflectores LED inalámbricos",
        ref: "Uplight inalámbrico con batería",
        status: "pend",
        specs: [
          "Formato par LED con batería integrada",
          "Control DMX inalámbrico o por app del fabricante",
          "Ideal para baños de color en paredes y techos",
        ],
      },
      {
        name: "Luces pinspot",
        ref: "Pinspot LED de mesa",
        status: "pend",
        specs: [
          "Haz estrecho para centros de mesa, tortas y detalles",
          "LED de baja potencia (3–15 W) con soporte ajustable",
        ],
      },
      {
        name: "Bombillo vintage",
        ref: "Bombillo decorativo Edison LED",
        status: "pend",
        specs: [
          "Rosca E27, tono ámbar 2200–2700 K",
          "Colgaduras y arreglos decorativos sobre salón",
        ],
      },
      {
        name: "Luces de feria",
        ref: "Cadena de luces tipo feria",
        status: "pend",
        specs: [
          "Bombillitas multicolor sobre cable doble",
          "Ambientación estilo feria/circo para zonas de comida o juegos",
        ],
      },
      {
        name: "Canastos",
        ref: "Lámpara de mimbre / canasta",
        status: "pend",
        specs: [
          "Canasto tejido con bombillo cálido interior",
          "Ambientes rústicos y románticos (mesas largas, picnics)",
        ],
      },
    ],
  },
  {
    key: "ilum-escenario",
    code: "ILE",
    label: "Iluminación de escenario",
    note: "Show de pista: cabezas móviles, estrobos y consola.",
    items: [
      {
        name: "Barras LED",
        ref: "Barra LED DMX multicelda",
        status: "pend",
        specs: [
          "Barra de LED RGB de 8 a 12 secciones direccionables",
          "Cegadoras y efectos de color para la pista",
          "Control DMX en cadena",
        ],
      },
      {
        name: "Luces robóticas",
        ref: "Cabeza móvil spot/beam (línea Chauvet)",
        status: "ok",
        specs: [
          "Línea Chauvet: desde 75 W LED (Intimidator 260X) hasta 300 W (spec. web)",
          "Beam ultraestrecho de 0,8° (serie Rogue) para haces largos",
          "Ruedas de colores y gobos con cambios en escena",
          "Control DMX programado por operador",
        ],
      },
      {
        name: "Optiled",
        ref: "Por confirmar (¿par LED de alta potencia / Opti LED?)",
        status: "pend",
        specs: ["Equipo registrado con este nombre en el cotizador", "Confirmar marca, potencia y óptica en bodega"],
      },
      {
        name: "Reflectores LED",
        ref: "Reflector LED de escenario (wash)",
        status: "pend",
        specs: ["Baño de color general para tarima y pista", "Confirmar potencia, óptica y control"],
      },
      {
        name: "Luces Mantis (250 W)",
        ref: "Por confirmar (efecto/cabeza móvil 250 W)",
        status: "pend",
        specs: ["Equipo de 250 W registrado como Mantis", "Confirmar marca, tipo (spot/beam/wash) y funciones"],
      },
      {
        name: "Luces caldero redondo",
        ref: "Caldero escénico redondo (tipo par 56)",
        status: "pend",
        specs: ["Canister redondo para uplight de piso", "Confirmar lámpara (LED o halógena) y color"],
      },
      {
        name: "Color estrai",
        ref: "Por confirmar",
        status: "pend",
        specs: ["Referencia registrada por el equipo", "Confirmar marca y función (¿cambia-color, wash, cegadora?)"],
      },
      {
        name: "Patt 575 W + RGB LEDs",
        ref: "Perfil teatral tipo PATT 575 W",
        status: "pend",
        specs: [
          "Perfil (spot teatral) con lámpara de 575 W",
          "Complementado con módulos LED RGB",
          "Uso: recortes de luz sobre tarima, votos y vals",
        ],
      },
      {
        name: "Estrobo STM12 (1200 W)",
        ref: "Estrobo de 1.200 W (referencia STM12)",
        status: "pend",
        specs: [
          "Lámpara de descarga 1.200 W, destellos 1–12 por segundo",
          "Control DMX (velocidad e intensidad)",
          "Confirmar marca exacta de la unidad",
        ],
      },
      {
        name: "Consola de luces Obsidian NX-P (ONYX)",
        ref: "Obsidian Control Systems NX-P",
        status: "ok",
        specs: [
          "Superficie de control (fader wing) para la plataforma ONYX",
          "10 faders motorizados de 60 mm, cada uno con 4 encoders asignables",
          "Expansión ideal para consola NX1 o sistemas ONYX en PC",
          "Programación de shows sincronizados con música y FX",
        ],
      },
    ],
  },
  {
    key: "sonido-profesional",
    code: "SPA",
    label: "Sonido profesional",
    note: "Sistemas principales: line array, columnas y subs.",
    items: [
      {
        name: "RCF EVOX 12",
        ref: "RCF EVOX 12 (sistema de columna activo)",
        status: "ok",
        specs: [
          "Subwoofer de 15 pulgadas + columna de 8 altavoces full-range",
          "1.400 W de potencia; 130 dB SPL máximo",
          "Respuesta de frecuencia 40 Hz – 20 kHz; cobertura 90° × 30°",
          "DSP integrado; ideal para 100–500 personas",
        ],
      },
      {
        name: "AudioCenter HDL 20-A (módulo line array activo)",
        ref: "HDL 20-A — verificar marca: el modelo HDL 20-A es de RCF",
        status: "pend",
        specs: [
          "Módulo line array activo de 2 vías: 2 × 10\" + driver de compresión",
          "1.400 W pico / 700 W RMS; 135 dB SPL máximo",
          "Respuesta 55 Hz – 20 kHz",
          "Confirmar si la unidad es RCF HDL 20-A o equivalente AudioCenter",
        ],
      },
      {
        name: "AudioCenter MA118 (bajo activo 18\", 2000 W)",
        ref: "AudioCenter MA118 (ficha oficial por confirmar)",
        status: "pend",
        specs: [
          "Subwoofer activo de 18 pulgadas",
          "Potencia registrada internamente: 2.000 W",
          "Confirmar SPL, respuesta en frecuencia y DSP con la ficha del fabricante",
        ],
      },
      {
        name: "AudioCenter S3218A (bajo activo 18\", 4000 W)",
        ref: "AudioCenter S3218A",
        status: "ok",
        specs: [
          "Subwoofer activo compacto de 2 × 18\" (bobina de 4\")",
          "Amplificación Clase D: 2.000 W RMS / 4.000 W pico",
          "DSP 48 kHz con presets de cruce 80/100/120 Hz",
          "Respuesta 26 Hz – 135 Hz (−10 dB); SPL máx. 134 dB cont. / 140 dB pico",
          "Gabinete de contrachapado; entradas/salidas XLR",
        ],
      },
      {
        name: "Kit micrófonos batería Shure PGADrumKit7",
        ref: "Shure PGADRUMKIT7",
        status: "ok",
        specs: [
          "Kit completo de 7 micrófonos: 1 × PGA52 (bombo), 1 × PGA57 (caja), 3 × PGA56 (toms), 2 × PGA81 (overheads/congas)",
          "Incluye 3 cables XLR-XLR de 7,6 m y estuche de transporte",
          "Diseñado para batería completa en vivo y percusión",
        ],
      },
      {
        name: "Bajos AudioCenter (potencia por confirmar)",
        ref: "AudioCenter (modelo por confirmar)",
        status: "pend",
        specs: ["Subwoofers AudioCenter adicionales al S3218A", "Confirmar modelo, potencia y cantidad en bodega"],
      },
    ],
  },
  {
    key: "sonido-ambiental",
    code: "SAM",
    label: "Sonido ambiental",
    note: "Configuraciones de servicio para momentos del evento.",
    items: [
      { name: "Playlist", ref: "Servicio de reproducción", status: "ok", specs: ["Reproducción de la playlist del cliente por el sistema del salón", "Ideal para recepción y transiciones"] },
      { name: "Sonido para dúo", ref: "Configuración 2 canales", status: "ok", specs: ["2 canales de micrófono + reproducción de pistas", "Mezcla y monitoreo básico en sitio"] },
      { name: "Sonido para trío", ref: "Configuración 3 canales", status: "ok", specs: ["3 canales de micrófono/instrumentos + reproducción", "Operación dedicada durante la presentación"] },
      { name: "Sonido para solista", ref: "Configuración 1 canal", status: "ok", specs: ["1 canal de voz + pista de acompañamiento", "Efecto de voz y monitoreo para el artista"] },
      { name: "Son cubano", ref: "Configuración para grupo de son", status: "ok", specs: ["Microfonía instrumental y de voces para grupo en vivo", "Refuerzo equilibrado para percusión y vientos"] },
      { name: "Sonido ceremonia", ref: "Mini sistema discreto", status: "ok", specs: ["Parlante compacto + micrófono inalámbrico de solapa o mano", "Votos, lecturas y entradas sin invadir el espacio"] },
      { name: "Sonido coctel", ref: "Sistema ambiental de media potencia", status: "ok", specs: ["Música de fondo con volumen conversacional", "Cobertura puntual de terraza o salón de coctel"] },
      { name: "Sonido para cena", ref: "Sistema ambiental controlado", status: "ok", specs: ["Volumen regulado durante la cena", "Permite discursos y anuncios sin cambiar de equipo"] },
    ],
  },
  {
    key: "dj-booth",
    code: "DJB",
    label: "DJ Booth",
    note: "Cabina y mobiliario del DJ.",
    items: [
      { name: "Mesa DJ capitoneada blanca", ref: "Mesa capitoné blanco", status: "pend", specs: ["Cabina tapizada en estilo capitoné, color blanco", "Confirmar medidas exactas (largo × alto × profundidad)"] },
      { name: "Mesa DJ capitoneada negra", ref: "Mesa capitoné negro", status: "pend", specs: ["Cabina capitoné color negro", "Confirmar medidas exactas"] },
      { name: "Mesa DJ capitoneada nut", ref: "Mesa capitoné color nut (nuez)", status: "pend", specs: ["Cabina capitoné en tono nuez/madera", "Confirmar medidas exactas"] },
      { name: "DJ Booth Pantalla LED", ref: "Cabina con fachada LED", status: "ok", specs: ["Fachada de cabina en pantalla LED (pixeles RGB)", "Sincronizada con el show de luces y video (spec. web: cofre/facade iluminado a juego con el show)"] },
    ],
  },
  {
    key: "estructuras",
    code: "EST",
    label: "Estructuras",
    note: "Truss y torres para volar audio y luces.",
    items: [
      { name: "Estructura boonie", ref: "Por confirmar (torre/bastidor de soporte)", status: "pend", specs: ["Estructura de aluminio para soporte de audio o iluminación", "Confirmar medidas, carga admisible y configuración"] },
      { name: "Truss 29×29 cm — 0.50 m", ref: "Truss cuadrado tipo F34, 290 × 290 mm, tramo 0,5 m", status: "ok", specs: [TRUSS_SPEC, "Tramo recto de 0,5 m"] },
      { name: "Truss 29×29 cm — 1 m", ref: "Truss cuadrado tipo F34, 290 × 290 mm, tramo 1 m", status: "ok", specs: [TRUSS_SPEC, "Tramo recto de 1 m"] },
      { name: "Truss 29×29 cm — 2 m", ref: "Truss cuadrado tipo F34, 290 × 290 mm, tramo 2 m", status: "ok", specs: [TRUSS_SPEC, "Tramo recto de 2 m"] },
      { name: "Truss 29×29 cm — 3 m", ref: "Truss cuadrado tipo F34, 290 × 290 mm, tramo 3 m", status: "ok", specs: [TRUSS_SPEC, "Tramo recto de 3 m"] },
    ],
  },
  {
    key: "efectos",
    code: "EFE",
    label: "Efectos especiales",
    note: "Chispas frías, CO₂ y atmósferas.",
    items: [
      { name: "Volcán de chispas frías", ref: "Máquina de chispas en cascada (volcán)", status: "ok", specs: ["Chispas doradas sin pólvora, hasta 5 m de altura ajustables (spec. web)", "Control DMX; seguro en interiores (sin calor ni llama)"] },
      { name: "Pistola CO2", ref: "Pistola de CO₂ manual", status: "ok", specs: ["Chorros de niebla blanca de 6–8 m operados a mano en la pista (spec. web)", "Efecto instantáneo sincronizado con el DJ; sifones de respaldo"] },
      { name: "Humo convencional", ref: "Máquina de humo DMX", status: "ok", specs: ["Llenado general del salón para entradas y escenas (spec. web)", "Fluidos base agua, no tóxicos y sin olores"] },
      { name: "Humo bajo", ref: "Máquina de humo bajo (low fog)", status: "ok", specs: ["Nube densa que se asienta a nivel del suelo (spec. web)", "Primeros bailes, vals y caminatas"] },
      { name: "Criojets", ref: "Jets de CO₂ montados", status: "ok", specs: ["Columnas de niebla de 6–8 m de altura (spec. web)", "Montaje en pares para golpes de efecto en momentos clave"] },
      { name: "Sparkulars", ref: "Sparkular (chispas frías)", status: "ok", specs: ["500 W por unidad con control DMX (spec. web)", "Hasta 54 unidades enlazadas en serie; no genera calor ni llama"] },
    ],
  },
  {
    key: "pantallas-led",
    code: "PAN",
    label: "Pantallas LED",
    note: "Video para escenario yDJ booth.",
    items: [
      { name: "Pantalla LED (medida por evento)", ref: "LED de alquiler pitch 3,91 mm", status: "ok", specs: ["Pitch 3,91 mm ≈ 65.536 píxeles por m² (spec. web)", "Gabinetes estándar de 500 × 500 mm (también 250 × 250 en módulos)", "Tamaños a la medida: de 2×3 m hasta 6×4 m", "Brillo alto y colores vivos para interiores"] },
      { name: "Procesador de video BX100 (marca por confirmar)", ref: "BX100 — por confirmar (¿NovaStar/Colorlight?)", status: "pend", specs: ["Procesador de video para conmutar fuentes en vivo (spec. web)", "Reproducción de MP4, loops y animaciones; entrada de cámara", "Confirmar marca/modelo: el estándar del mercado es NovaStar (VX/MCTRL) o Colorlight"] },
    ],
  },
  {
    key: "tarimas",
    code: "TAR",
    label: "Tarimas y plataformas",
    note: "Escenografía modular certificada.",
    items: [
      { name: "Tarima (medida por evento)", ref: "Plataforma modular de aluminio", status: "ok", specs: ["Módulos de 1×1 m y 2×1 m combinables (spec. web)", "Alturas de 20, 40, 60 y 100 cm (hasta 1,5 m)", "Capacidad de carga para bandas y equipos completos", "Rampas y escaleras de acceso incluidas"] },
      { name: "Tijera 60 cm", ref: "Tijera regulable 60 cm", status: "pend", specs: ["Base de acero para tarima a 60 cm de altura", "Confirmar capacidad de carga por unidad"] },
      { name: "Tijera 100 cm", ref: "Tijera regulable 100 cm", status: "pend", specs: ["Base de acero para tarima a 100 cm de altura", "Confirmar capacidad de carga por unidad"] },
      { name: "Tablero 120×120 cm", ref: "Tablero de plataforma 120 × 120 cm", status: "pend", specs: ["Tablero antiderrapante para superficie de tarima", "Confirmar material (madera fenólica/plywood) y grosor"] },
      { name: "Escalera", ref: "Escalera de acceso a tarima", status: "pend", specs: ["Escalera de acceso con pasamanos", "Confirmar altura y material"] },
    ],
  },
  {
    key: "backdrop",
    code: "BAC",
    label: "Backdrop y cortinas",
    note: "Respaldo escénico del escenario.",
    items: [
      { name: "Backdrop", ref: "Backdrop escénico con pliegues", status: "ok", specs: ["Backdrop negro o blanco con pliegues escénicos (spec. web)", "Integra pantalla LED central y marcos de truss con uplighting"] },
      { name: "Cortina negra", ref: "Cortina negra forrada", status: "pend", specs: ["Fondo escénico negro sobre pipeline", "Confirmar medidas y cantidad de paños"] },
      { name: "Cortina LED", ref: "Cortina de luces LED (star cloth)", status: "ok", specs: ["Cortinas de luces cálidas detrás del escenario (spec. web)", "Efecto cielo estrellado sincronizable con el show"] },
    ],
  },
  {
    key: "pistas",
    code: "PIS",
    label: "Pistas de baile y pasarela",
    note: "Pisos para pista y caminados.",
    items: [
      { name: "Módulo pista vidrio 100×100", ref: "Módulo de pista en vidrio/acrílico 100 × 100 cm", status: "pend", specs: ["Piso de vidrio/acrílico con iluminación inferior opcional", "Confirmar carga admisible y acabado"] },
      { name: "Módulo pista MDF personalizada", ref: "Módulo MDF 100 × 100 cm", status: "pend", specs: ["Acabado personalizado (vinilo/impresión) según paleta del evento", "Confirmar grosores y sistema de nivelación"] },
      { name: "Pasarela o pista", ref: "Pasarela configurada por evento", status: "ok", specs: ["Pasarela de caminado construida con la plataforma modular", "Medidas y altura según el salón"] },
    ],
  },
  {
    key: "energia",
    code: "ENE",
    label: "Energía",
    note: "Distribución y respaldo eléctrico.",
    items: [
      { name: "Distribuidor de corriente", ref: "Distribuidor eléctrico de producción", status: "pend", specs: ["Distribución protegida de 110/220 V para sonido, luces y video", "Confirmar entradas, salidas y protección (breakers)"] },
      { name: "Planta / generador 10 kVA", ref: "Planta diésel 10 kVA", status: "pend", specs: ["Respaldo eléctrico para carga básica (sonido + uplighting)", "Confirmar marca, tanque y autonomía"] },
      { name: "Planta / generador 40 kVA", ref: "Planta diésel 40 kVA", status: "pend", specs: ["Respaldo para producción completa del evento", "Confirmar marca, fase (trifásica) y autonomía"] },
      { name: "Planta / generador mayor a 40 kVA", ref: "Por confirmar (según requerimiento)", status: "pend", specs: ["Cotización de plantas mayores a 40 kVA por evento", "Confirmar unidades disponibles o aliados"] },
    ],
  },
  {
    key: "monitoreo",
    code: "MON",
    label: "Monitoreo e in-ear",
    note: "Retorno de escenario para bandas y artistas.",
    items: [
      { name: "Monitor Yorkville (referencia por confirmar)", ref: "Yorkville 15\" activo (¿Elite EF15P / EL15P?)", status: "pend", specs: ["Monitor de piso activo de 15 pulgadas", "Familia Elite de referencia: EF15P 1.200 W pico / 133 dB; EL15P 2.500 W pico / 139 dB", "Confirmar modelo exacto en bodega"] },
      { name: "LD Systems MON 15 A G3", ref: "LD Systems MON 15 A G3", status: "ok", specs: ["Monitor coaxial activo de 15\" con driver de titanio de 1\"", "Amplificador Clase D: 300 W RMS / 1.200 W pico", "129 dB SPL máximo; diseño coaxial de fase coherente"] },
      { name: "In-Ear Sennheiser G4", ref: "Sennheiser ew IEM G4", status: "ok", specs: ["Sistema in-ear estéreo inalámbrico ew IEM G4", "1.680 frecuencias sintonizables por banda (pasos de 25 kHz)", "Bandas: A1 470–516 / A 516–558 / G 566–608 / B 626–668 / C 734–776 MHz según unidad", "Alcance hasta 100 m en línea de vista"] },
      { name: "In-Ear Sennheiser P2", ref: "Por confirmar («P2» podría ser Behringer Powerplay P2)", status: "pend", specs: ["La referencia «P2» coincide con el amplificador personal Behringer Powerplay P2 (cableado)", "Si la unidad es Sennheiser inalámbrica, confirmar modelo y banda"] },
      { name: "Planta de bajo Fender (referencia por confirmar)", ref: "Fender (¿Bassman?) por confirmar", status: "pend", specs: ["Amplificador/planta de bajo para bandas en vivo", "Línea de referencia Fender Bassman: 500–800 W híbrido", "Confirmar modelo exacto y potencia"] },
    ],
  },
];

module.exports = { CATS, TRUSS_SPEC };
