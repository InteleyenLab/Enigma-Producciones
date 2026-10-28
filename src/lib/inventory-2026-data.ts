// Catálogo Maestro Oficial: ENIGMA_Inventario_2026 (219 referencias INV-001 a INV-219)
// Estructura:
// - itemCode: ID oficial (INV-001..INV-219)
// - categoryKey: clave interna de categoría
// - categoryLabel: nombre de categoría nativo
// - name: Nombre del equipo (ÚNICO dato transferible al cotizador)
// - originalName: Nombre original (2025) — exclusivo de inventario
// - stock: Cantidad / Stock — exclusivo de inventario
// - equipmentStatus: Estado del equipo (Disponible | Pendiente | Sin stock | Consumible | Por comprar) — exclusivo de inventario
// - unitPrice: Precio sugerido en COP — exclusivo de inventario
// - inWeb: ¿En web? (Sí | No)
// - notes: Notas / especificaciones internas — exclusivo de inventario

export type EquipmentStatus =
  | "Disponible"
  | "Pendiente"
  | "Sin stock"
  | "Consumible"
  | "Por comprar"
  | "En mantenimiento"
  | "Fuera de servicio";

export const EQUIPMENT_STATUSES: EquipmentStatus[] = [
  "Disponible",
  "Pendiente",
  "Sin stock",
  "Consumible",
  "Por comprar",
  "En mantenimiento",
  "Fuera de servicio",
];

export interface MasterInventoryItem2026 {
  itemCode: string;
  categoryKey: string;
  categoryLabel: string;
  name: string;
  originalName: string;
  stock: number;
  equipmentStatus: EquipmentStatus;
  unitPrice: number;
  inWeb: boolean;
  notes: string;
}

export interface InventoryItemMetadata {
  itemCode: string;
  originalName: string;
  stock: number;
  equipmentStatus: EquipmentStatus;
  inWeb: boolean;
  notes: string;
}

export const CATEGORY_LABEL_TO_KEY: Record<string, string> = {
  "Sonido profesional": "sonido-profesional",
  "Cables": "cables",
  "Monitoreo e in-ear": "monitoreo",
  "Iluminación de escenario": "ilum-escenario",
  "Iluminación ambiental": "ilum-ambiental",
  "Pantallas LED": "pantallas-led",
  "Efectos especiales": "efectos",
  "DJ Booth": "dj-booth",
  "Pistas de baile": "pistas",
  "Pistas de baile y pasarela": "pistas",
  "Tarimas y plataformas": "tarimas",
  "Estructuras": "estructuras",
  "Backdrop y cortinas": "backdrop",
  "Energía": "energia",
  "Repuestos": "repuestos",
  "Otros": "otros",
};

export function resolveCategoryKey(labelOrKey: string): string {
  const trimmed = (labelOrKey || "").trim();
  if (CATEGORY_LABEL_TO_KEY[trimmed]) return CATEGORY_LABEL_TO_KEY[trimmed];
  const lower = trimmed.toLowerCase();
  for (const [label, key] of Object.entries(CATEGORY_LABEL_TO_KEY)) {
    if (label.toLowerCase() === lower || key === lower) return key;
  }
  return (
    lower
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "otros"
  );
}

// Datos crudos del archivo ENIGMA_Inventario_2026:
// [itemCode, categoryLabel, name, originalName, stock, equipmentStatus, unitPrice, inWeb, notes]
const RAW_2026_ITEMS: [
  string,
  string,
  string,
  string,
  number,
  EquipmentStatus,
  number,
  string,
  string
][] = [
  ["INV-001", "Sonido profesional", "Bajo Doble AudioCenter K-LA218 4000W", "bajo doble audiocenter", 4, "Disponible", 0, "Sí", ""],
  ["INV-002", "Sonido profesional", "Bajo Sencillo AudioCenter MA118 2000W", "bajo sencillo audiocenter", 2, "Disponible", 0, "Sí", ""],
  ["INV-003", "Sonido profesional", "Bajo Sencillo DB Technologies", "Bajo sencillo DB technologies", 1, "Disponible", 0, "Sí", "DONDE PAPA DE CARLOS"],
  ["INV-004", "Sonido profesional", "Bumper Para RCF Aéreos", "boomper para RCF aereos", 2, "Disponible", 0, "No", ""],
  ["INV-005", "Sonido profesional", "Bumper Para RCF Fijos", "boomper para RCF fijos", 0, "Disponible", 0, "No", ""],
  ["INV-006", "Sonido profesional", "Cabinas RCF HDL20A 1400W", "cabinas rcf", 8, "Disponible", 0, "Sí", ""],
  ["INV-007", "Sonido profesional", "Cabinas RCF EVOX 12 1400W", "cabinas rcf evox 12", 4, "Disponible", 0, "Sí", ""],
  ["INV-008", "Sonido profesional", "Cabinas Soundking ARTHOS 1200W", "cabinas soundking completas con palitos artos", 6, "Disponible", 0, "No", ""],
  ["INV-009", "Cables", "Cable Cannon/XLR Largos", "Cable canon XLR largos", 152, "Pendiente", 0, "Sí", ""],
  ["INV-010", "Cables", "Cable Cannon/XLR Cortos", "Cable canon XLR cortos", 0, "Pendiente", 0, "No", ""],
  ["INV-011", "Cables", "Cable De Línea", "cable linea", 13, "Pendiente", 0, "No", ""],
  ["INV-012", "Cables", "Cables De Señal Largos", "cables de señal largos", 0, "Pendiente", 0, "No", ""],
  ["INV-013", "Cables", "Cables Plus Cannon Hembra", "cables plus canon hembra", 0, "Pendiente", 0, "No", ""],
  ["INV-014", "Cables", "Cables Plus Cannon Macho", "cables plus canon macho", 3, "Disponible", 0, "No", ""],
  ["INV-015", "Sonido profesional", "Caja Directa Whirlwind", "Caja directa whirlwind", 11, "Disponible", 0, "No", ""],
  ["INV-016", "Sonido profesional", "Consola Digital Midas M32", "consola digital Midas 32 canales", 2, "Disponible", 0, "Sí", ""],
  ["INV-017", "Sonido profesional", "Consola Digital Midas MR18", "Consola MR18", 2, "Disponible", 0, "Sí", ""],
  ["INV-018", "Sonido profesional", "Kit De Micrófonos De Batería AKG", "kit de bateria AKG", 1, "Disponible", 0, "Sí", ""],
  ["INV-019", "Sonido profesional", "Kit De Micrófonos De Batería Shure", "kit de bateria SHURE", 1, "Disponible", 0, "Sí", ""],
  ["INV-020", "Sonido profesional", "Micrófono Shure SM57 Dinámico", "mic 57", 3, "Disponible", 0, "Sí", ""],
  ["INV-021", "Sonido profesional", "Micrófono Shure Beta 57A", "mic 57 Beta", 13, "Disponible", 0, "Sí", "DAÑADOS PARA REPARAR"],
  ["INV-022", "Sonido profesional", "Micrófono Shure Beta 58A", "mic 58 Beta", 7, "Disponible", 0, "Sí", "DAÑADOS PARA REPARAR"],
  ["INV-023", "Sonido profesional", "Micrófono Shure SM58", "mic 58 Sm", 5, "Disponible", 0, "Sí", ""],
  ["INV-024", "Sonido profesional", "Micrófono sE Electronics V7 X (Tipo 57)", "MIC V7X SE (57)", 6, "Disponible", 0, "Sí", ""],
  ["INV-025", "Sonido profesional", "Micrófono sE Electronics V7 (Tipo 58)", "MIC V7 SE (58)", 4, "Disponible", 0, "Sí", ""],
  ["INV-026", "Sonido profesional", "Micrófono De Bombo sE BL8", "Mic del bombo SE BL8", 1, "Disponible", 0, "Sí", ""],
  ["INV-027", "Sonido profesional", "Micrófono Inalámbrico Shure BLX4R", "mic inalambrico shure blx4r", 6, "Disponible", 0, "Sí", ""],
  ["INV-028", "Sonido profesional", "Micrófono Inalámbrico Shure SLX4", "mic inalambrico slx4", 1, "Disponible", 0, "Sí", ""],
  ["INV-029", "Monitoreo e in-ear", "In-Ear Inalámbrico Anleon S2", "in ears inalambrico anleon s2r", 2, "Disponible", 0, "Sí", ""],
  ["INV-030", "Monitoreo e in-ear", "In-Ear Inalámbrico Sennheiser G4 Twin", "in ears inalambrico sennheiser g4 twin", 4, "Disponible", 0, "Sí", ""],
  ["INV-031", "Monitoreo e in-ear", "Monitor Beta 3 400W", "Monitor beta 3", 2, "Disponible", 0, "Sí", "UNO EN LA CALLE"],
  ["INV-032", "Monitoreo e in-ear", "Monitor Yorkville NX750 750W", "Monitor Yorkville", 2, "Disponible", 0, "Sí", ""],
  ["INV-033", "Monitoreo e in-ear", "Monitor LD Systems 12AG3 300W", 'MONITOR LD 12"', 2, "Disponible", 0, "Sí", ""],
  ["INV-034", "Monitoreo e in-ear", "In-Ear P2 Behringer", "p2", 15, "Disponible", 0, "Sí", "marca/referencia por confirmar"],
  ["INV-035", "Monitoreo e in-ear", "Planta De Bajo Fender Rumble 200", "planta de bajo fender rumble 200", 1, "Disponible", 0, "Sí", ""],
  ["INV-036", "Monitoreo e in-ear", "Planta De Bajo Fender Rumble 800", "planta de bajo fender rumble 800 con cabezote", 1, "Sin stock", 0, "Sí", ""],
  ["INV-037", "Iluminación de escenario", "Barras LED Led King PL-32S", "barras led", 24, "Sin stock", 0, "Sí", ""],
  ["INV-038", "Otros", "Cables Señal Luces Largos Y Cortos", "cables señal luces largos y cortos bastante", 0, "Pendiente", 0, "No", ""],
  ["INV-039", "Otros", "Cables Y De Luces", "cables Y de luces", 0, "Pendiente", 0, "No", ""],
  ["INV-040", "Iluminación de escenario", "Consola De Luces ADJ MyDMX 3.0 Con PC", "consola con pc adj", 1, "Disponible", 0, "No", ""],
  ["INV-041", "Iluminación de escenario", "Consola De Luces Martin Professional (M-Series)", "consola luces martin", 1, "Disponible", 0, "No", ""],
  ["INV-042", "Iluminación de escenario", "Ala De Control DMX Obsidian NX P (Fader Wing)", "", 1, "Disponible", 0, "No", ""],
  ["INV-043", "Iluminación de escenario", "Nodo Ethernet A DMX Obsidian Netron EP4 (4 Universos)", "", 1, "Disponible", 0, "No", ""],
  ["INV-044", "Iluminación de escenario", "Dimmer Para Luces Chauvet DJ DMX-4 (4 Canales)", "dimmer luces chauvet", 1, "Disponible", 0, "No", ""],
  ["INV-045", "Iluminación de escenario", "Dimmer Para Luces Chauvet DJ Pro-D6 (6 Canales / 12 Salidas)", "", 1, "Disponible", 0, "No", ""],
  ["INV-046", "Iluminación de escenario", "Luces Aggressor HEX LED ADJ (Chapa Burro Rítmica)", "Luces aggressor hex led adj (chapa burro ritmica)", 1, "Disponible", 0, "Sí", ""],
  ["INV-047", "Iluminación de escenario", "Luces Robóticas Beam 10R", "luces roboticas beam 10r", 3, "Disponible", 0, "Sí", "UNA DAÑADA"],
  ["INV-048", "Iluminación de escenario", "Luces Robóticas Beam 7R", "luces roboticas beam 7 r", 9, "Disponible", 0, "Sí", "seis buenas y dos dañadas"],
  ["INV-049", "Iluminación de escenario", "Luces Robóticas Beam ALED 480 SW", "luces roboticas beam Aled 480 sw", 12, "Disponible", 0, "Sí", ""],
  ["INV-050", "Iluminación de escenario", "Luces Robóticas Chauvet Intimidator Spot 375", "Luces roboticas chauvet intimidator Spot 375", 4, "Disponible", 0, "Sí", ""],
  ["INV-051", "Iluminación de escenario", "Luces Robóticas Chauvet Trio", "luces roboticas chauvet trio", 4, "Disponible", 0, "Sí", ""],
  ["INV-052", "Iluminación de escenario", "Optiled LC001-H", "Optiled LC001-H", 4, "Disponible", 0, "Sí", ""],
  ["INV-053", "Iluminación de escenario", "Optiled PL4x50W", "Optiled PL4x50W nuevos", 10, "Disponible", 0, "Sí", ""],
  ["INV-054", "Iluminación de escenario", "Par LED Big Dipper LP 009", "Par led big dipper LP 009", 0, "Pendiente", 0, "No", "ARCHIVADOS NO SE SABE CUANTOS HAY"],
  ["INV-055", "Iluminación de escenario", "Par LED Big Dipper LPC 006 (Par LED Neón)", "Par led big dipper LPC 006 (par led neon)", 0, "Pendiente", 0, "No", "ARCHIVADOS NO SE SABE CUANTOS HAY"],
  ["INV-056", "Iluminación de escenario", "Par LED Nuevos PL-W012 Riukoe", "par led nuevos PL - W012 Riukoe", 104, "Disponible", 0, "Sí", ""],
  ["INV-057", "Iluminación de escenario", "Parled LP 005", "Parled LP 005", 0, "Pendiente", 0, "No", "ARCHIVADOS NO SE SABE CUANTOS HAY"],
  ["INV-058", "Repuestos", "Ruedas De Repuesto Luces Parled", "ruedas repuesto luces parled", 0, "Pendiente", 0, "No", "SI HAY PERO NO SE SABE CUANTAS"],
  ["INV-059", "Otros", "Señales Inalámbricas Para Luces", "señales inalambricas luces", 11, "Disponible", 0, "No", ""],
  ["INV-060", "Iluminación de escenario", "Luces Móviles ALED 300W", "", 6, "Disponible", 0, "Sí", ""],
  ["INV-061", "Iluminación de escenario", "Luces Estrober STM12", "", 10, "Disponible", 0, "Sí", ""],
  ["INV-062", "Iluminación ambiental", "Bola De Espejo", "Bola de espejo", 15, "Disponible", 0, "Sí", ""],
  ["INV-063", "Otros", "Cable Negro Para Canastos", "cable negro para canastos", 0, "Sin stock", 0, "No", ""],
  ["INV-064", "Iluminación ambiental", "Canastos Campanas Grandes", "canastos campanas grandes", 12, "Disponible", 0, "Sí", ""],
  ["INV-065", "Iluminación ambiental", "Canastos Grandes 120 cm Trompos", "Canastos grandes 120 cm trompos", 8, "Disponible", 0, "Sí", ""],
  ["INV-066", "Iluminación ambiental", "Canastos Largos", "canastos larguitos", 12, "Disponible", 0, "Sí", ""],
  ["INV-067", "Iluminación ambiental", "Canastos Nuevos Con Pelo Y Sin Pelo", "Canastos nuevos con pelo y sin pelo", 30, "Disponible", 0, "Sí", ""],
  ["INV-068", "Iluminación ambiental", "Canastos Pequeños 50 cm Campana", "canastos pequeños 50 cm campana que no pesan", 12, "Disponible", 0, "Sí", ""],
  ["INV-069", "Iluminación ambiental", "Cortinas De Luces De Navidad", "Cortinas de luces navidad", 18, "Disponible", 0, "Sí", ""],
  ["INV-070", "Iluminación ambiental", "Faroles", "Faroles", 32, "Disponible", 0, "Sí", ""],
  ["INV-071", "Iluminación ambiental", "Focos Edison Largos Grandes", "focos edinson largos grandes", 26, "Disponible", 0, "No", ""],
  ["INV-072", "Iluminación ambiental", "Focos Edison Largos Grandotes", "focos edinson largos grandotes", 6, "Disponible", 0, "No", ""],
  ["INV-073", "Iluminación ambiental", "Focos Edison Largos Medianos", "focos edinson largos medianos", 6, "Disponible", 0, "No", ""],
  ["INV-074", "Iluminación ambiental", "Focos Edison Largos Pequeños", "focos edinson largos pequeños", 60, "Disponible", 0, "No", ""],
  ["INV-075", "Iluminación ambiental", "Focos Edison Redondos Grandes", "focos edinson redondos grandes", 18, "Disponible", 0, "No", ""],
  ["INV-076", "Iluminación ambiental", "Focos Edison Redondos Medianos", "focos edinson redondos medianos", 99, "Disponible", 0, "No", ""],
  ["INV-077", "Iluminación ambiental", "Focos Edison Redondos Pequeños", "", 17, "Disponible", 0, "No", ""],
  ["INV-078", "Repuestos", "Focos Para Luces De Feria", "focos luces ferias", 0, "Consumible", 0, "No", ""],
  ["INV-079", "Iluminación ambiental", "Tiras De Focos Edison", "luces edinson tiras (pendiente metraje)", 27, "Disponible", 0, "No", "pendiente metraje"],
  ["INV-080", "Iluminación ambiental", "Luces De Feria 15 Mts", "luces ferias de 15 mtrs completas con focos", 40, "Disponible", 0, "Sí", ""],
  ["INV-081", "Iluminación ambiental", "Luces De Feria 7 Mts", "luces ferias de 7 mtrs sin foco", 0, "Sin stock", 0, "Sí", ""],
  ["INV-082", "Iluminación ambiental", "Luces De Navidad Rollos 100 Mts", "luces navidad rollos 100 mts", 18, "Disponible", 0, "Sí", "6 DAÑADOS AICIONALES"],
  ["INV-083", "Iluminación ambiental", "Luces De Navidad Chorritos", "luces navidad chorritos", 316, "Disponible", 0, "No", ""],
  ["INV-084", "Iluminación ambiental", "Luces Retro Mantis", "Luces Retro", 10, "Disponible", 0, "No", ""],
  ["INV-085", "Iluminación ambiental", "Luces Retro Pat (Tambores)", "", 12, "Disponible", 0, "Sí", ""],
  ["INV-086", "Iluminación ambiental", "Par LED Inalámbricos Well Par", "Par led inalambricos", 47, "Disponible", 0, "Sí", ""],
  ["INV-087", "Iluminación ambiental", "Par LED Inalámbricos Core V6", "", 40, "Disponible", 0, "Sí", ""],
  ["INV-088", "Iluminación ambiental", "Pin Spots Blancas", "Pin spot Blancas", 12, "Disponible", 0, "Sí", ""],
  ["INV-089", "Iluminación ambiental", "Pin Spots Negras", "Pin spot Negras", 35, "Disponible", 0, "Sí", ""],
  ["INV-090", "Iluminación ambiental", "Pin Spot Barra", "", 4, "Disponible", 0, "Sí", ""],
  ["INV-091", "Iluminación ambiental", "Zócalos Para Luces Edison", "socalos para luces edinson", 19, "Disponible", 0, "No", ""],
  ["INV-092", "Iluminación ambiental", "Cargador Tipo C Para Pin Spot", "CARGADOR TIPO C PARA PIN SPOT", 18, "Disponible", 0, "No", ""],
  ["INV-093", "Otros", "Bumper De Pantalla", "boomper de pantalla", 9, "Disponible", 0, "No", ""],
  ["INV-094", "Cables", "Cable De Poder Para Pantalla", "cable de poder pantalla", 65, "Disponible", 0, "No", ""],
  ["INV-095", "Cables", "Cables Bajante De Pantalla", "cables bajante de pantalla", 4, "Disponible", 0, "No", ""],
  ["INV-096", "Cables", "Cables Bajante De Pantalla con chupa", "cables bajante de pantalla sin clabijas", 2, "Disponible", 0, "No", ""],
  ["INV-097", "Cables", "Cables De Señal Pantalla 10 Mts", "", 5, "Disponible", 0, "No", ""],
  ["INV-098", "Cables", "Cables De Señal Pantalla 3 Mts", "cables de señal pantalla 3 mts", 23, "Disponible", 0, "No", ""],
  ["INV-099", "Cables", "Cables De Señal Pantalla 0,50 Mts", "cables de señal pantalla pequeño", 60, "Disponible", 0, "No", ""],
  ["INV-100", "Repuestos", "Fuentes De Pantalla (Repuesto)", "fuentes de pantalla repuesto", 0, "Consumible", 0, "No", ""],
  ["INV-101", "Repuestos", "Mallas De Pantalla", "mallas d epantalla", 0, "Consumible", 0, "No", ""],
  ["INV-102", "Repuestos", "Matriz De Pantalla", "matriz pantalla", 0, "Consumible", 0, "No", ""],
  ["INV-103", "Pantallas LED", "Pantalla LED Por Metros", "Pantalla led por metros", 14, "Disponible", 0, "Sí", "definir precio por metro cuadrado"],
  ["INV-104", "Pantallas LED", "Procesadores De Pantalla", "procesadores de pantalla", 3, "Disponible", 0, "No", "marca/referencia por confirmar"],
  ["INV-105", "Otros", "Spancer De Pantalla Largos", "spancer de pantalla largos", 8, "Disponible", 0, "No", "por confirmar (¿spanset?)"],
  ["INV-106", "Otros", "Spancer De Pantalla Pequeños", "spancer de pantalla pequeños", 12, "Disponible", 0, "No", "por confirmar (¿spanset?)"],
  ["INV-107", "Efectos especiales", "Burbujas De Cristal", "burbujas", 0, "Sin stock", 0, "Sí", ""],
  ["INV-108", "Cables", "Cables Para Volcanes", "cables volcanes bases", 0, "Pendiente", 0, "No", ""],
  ["INV-109", "Otros", "Bases Para Volcanes", "", 0, "Pendiente", 0, "No", ""],
  ["INV-110", "Efectos especiales", "Cámara De Humo Hazer", "camara de humo Hazer", 1, "Disponible", 0, "Sí", ""],
  ["INV-111", "Efectos especiales", "Cámara De Humo Pro Light F1500", "camara de humo normal grande", 1, "Disponible", 0, "Sí", ""],
  ["INV-112", "Efectos especiales", "Cámara De Humo Pro Light F900L", "camara de humo normal pequeña", 1, "Disponible", 0, "Sí", ""],
  ["INV-113", "Efectos especiales", "Cámara De Humo Vertical (Nueva)", "camara de humo vertical nuevas", 2, "Disponible", 0, "Sí", ""],
  ["INV-114", "Efectos especiales", "Láser 5W Grande RGB", "laser 5w grande RGB", 1, "Disponible", 0, "Sí", ""],
  ["INV-115", "Efectos especiales", "Láseres Pequeños RGB", "laser pequeños", 2, "Disponible", 0, "No", ""],
  ["INV-116", "Efectos especiales", "Máquina De Humo Bajo", "maquina de humo bajo", 1, "Disponible", 0, "Sí", ""],
  ["INV-117", "Efectos especiales", "Pistola CO2", "Pistola Co2", 3, "Disponible", 0, "Sí", ""],
  ["INV-118", "Efectos especiales", "Ventury", "Ventury", 1, "Disponible", 0, "Sí", "por confirmar"],
  ["INV-119", "Efectos especiales", "Volcanes (Chispas Frías)", "volcanes", 0, "Por comprar", 0, "No", ""],
  ["INV-120", "Sonido profesional", "Consola Análoga 8 Canales Pro DJ", "Consola analoga 8 canales Pro Dj", 1, "Disponible", 0, "No", ""],
  ["INV-121", "Sonido profesional", "Consola Análoga 2 Canales Pro DJ", "Consola analoga 2 canales Pro Dj", 1, "Disponible", 0, "No", ""],
  ["INV-122", "Sonido profesional", "Controlador DJ", "Controlador dj", 1, "Disponible", 0, "No", "marca/referencia por confirmar"],
  ["INV-123", "DJ Booth", "Mesa DJ Negra Capitoneada", "mesa de dj negra capitoneada", 1, "Disponible", 0, "No", ""],
  ["INV-124", "DJ Booth", "Mesa DJ Con Tela Multicolor", "mesa de madera con tela negra", 1, "Disponible", 0, "No", ""],
  ["INV-125", "DJ Booth", "Mesa DJ Con Patas Negras", "", 1, "Disponible", 0, "No", ""],
  ["INV-126", "Pistas de baile", "Pista De Vidrio", "pista de vidrio", 20, "Disponible", 0, "Sí", ""],
  ["INV-127", "Pistas de baile", "Pista Tablero MDF", "tableros de pista", 21, "Disponible", 0, "Sí", ""],
  ["INV-128", "Tarimas y plataformas", "Escalera De Tarima", "escalera tarima", 1, "Disponible", 0, "No", ""],
  ["INV-129", "Otros", "Escaleras", "escaleras", 3, "Disponible", 0, "No", ""],
  ["INV-130", "Tarimas y plataformas", "Tableros De Tarima", "tableros de tarima", 30, "Disponible", 0, "Sí", ""],
  ["INV-131", "Otros", "Tijeras Altas", "Tijeras altas", 8, "Disponible", 0, "No", ""],
  ["INV-132", "Otros", "Tijeras Bajitas", "tijeras bajitas", 6, "Disponible", 0, "No", ""],
  ["INV-133", "Estructuras", "Aguas De Techo", "Agua o esquinero", 8, "Disponible", 0, "No", ""],
  ["INV-134", "Otros", "Andamios", "andamios", 3, "Disponible", 0, "No", ""],
  ["INV-135", "Otros", "Arnés De Seguridad", "arnet de seguridad", 4, "Disponible", 0, "No", ""],
  ["INV-136", "Otros", "Aviones", "aviones", 16, "Disponible", 0, "No", ""],
  ["INV-137", "Otros", "Bases Negras", "bases negra", 16, "Disponible", 0, "No", "uso por confirmar (parales / trípodes)"],
  ["INV-138", "Otros", "Caballetes", "Caballetes", 4, "Disponible", 0, "No", ""],
  ["INV-139", "Otros", "Carpa Negra", "carpa negra completa", 1, "Pendiente", 0, "No", ""],
  ["INV-140", "Otros", "Clamp Para Colgar Luces", "Clan para agarrar luces", 0, "Pendiente", 0, "No", ""],
  ["INV-141", "Otros", "Contrapesos Metálicos", "contra pesos metalicos", 9, "Pendiente", 0, "No", ""],
  ["INV-142", "Estructuras", "Cubos De Ruedas", "cubos de ruedas", 16, "Disponible", 0, "No", "por confirmar"],
  ["INV-143", "Estructuras", "Cubos Fijos", "cubos fijos", 14, "Disponible", 0, "No", "por confirmar"],
  ["INV-144", "Estructuras", "Escalera Para Luces", "Escalera para luces", 2, "Disponible", 0, "No", ""],
  ["INV-145", "Estructuras", "Guayas De 100 Mts", "guayas de 100 mtrs (rollos de 100 mts)", 0, "Pendiente", 0, "No", "TOCA CONTARLAS"],
  ["INV-146", "Estructuras", "Guayas De 30 Mts", "guayas de 30 mtrs", 0, "Pendiente", 0, "No", "TOCA CONTARLAS"],
  ["INV-147", "Estructuras", "Lona Transparente Carpa 6x6", "lona transparente carpa 6 x 6", 1, "Disponible", 0, "No", ""],
  ["INV-148", "Estructuras", "Lona Transparente Carpa 9x6", "lona transparente carpa 9 x 6", 3, "Disponible", 0, "No", ""],
  ["INV-149", "Estructuras", "Parales Grandes Con Uñas", "Parales grandes con uñas", 55, "Disponible", 0, "No", ""],
  ["INV-150", "Estructuras", "Parales Pequeños Con Uñas", "Parales pequeños con uñas", 6, "Disponible", 0, "No", ""],
  ["INV-151", "Estructuras", "Uñas Sueltas (Accesorio)", "uñas sueltas", 7, "Disponible", 0, "No", ""],
  ["INV-152", "Otros", "Eslingas Con Rache", "slingas nuevas completas con rache y slinga", 23, "Disponible", 0, "No", ""],
  ["INV-153", "Sonido profesional", "Trípode De Cabina", "Tripode de cabina", 2, "Disponible", 0, "No", ""],
  ["INV-154", "Estructuras", "Truss 0.5 Mts", "truss de 0.5 mts", 14, "Disponible", 0, "Sí", ""],
  ["INV-155", "Estructuras", "Truss 1 Mtr", "truss de 1 mtrs", 14, "Disponible", 0, "Sí", ""],
  ["INV-156", "Estructuras", "Truss 2 Mts", "truss de 2 mtrs", 43, "Disponible", 0, "Sí", ""],
  ["INV-157", "Estructuras", "Truss 3 Mts", "truss de 3 mtrs", 39, "Disponible", 0, "Sí", "6 DAÑADOS"],
  ["INV-158", "Estructuras", "Tubos De 1 Mtr Para Luces", "tubos de 1 mtrs para luces ( los grises o tripode)", 6, "Disponible", 0, "No", ""],
  ["INV-159", "Estructuras", "Tubos De 1,50 Para Luces", "tubos de luces", 6, "Disponible", 0, "No", ""],
  ["INV-160", "Estructuras", "Tubos De Trimalla 1 Mtr", "tubos de trimalla de 1 mtrs con tornillos", 0, "Pendiente", 0, "No", ""],
  ["INV-161", "Backdrop y cortinas", "Tela Negra 7x7 Detrás De Escenario", "tela negra de 7x7 de atrás escenario", 2, "Disponible", 0, "No", ""],
  ["INV-162", "Backdrop y cortinas", "Tela Negra Luces Escenario 6x5", "tela negra luces escenario 6x5", 1, "Disponible", 0, "No", ""],
  ["INV-163", "Backdrop y cortinas", "Tela Negra Luces Escenario 6x8", "", 1, "Disponible", 0, "No", ""],
  ["INV-164", "Backdrop y cortinas", "Tela Para Tarima", "tela tarima", 0, "Pendiente", 0, "No", ""],
  ["INV-165", "Backdrop y cortinas", "Telas Blancas Truss", "telas blanca truss", 0, "Pendiente", 0, "No", ""],
  ["INV-166", "Backdrop y cortinas", "Telas Negras Tarima", "telas negras tarima", 0, "Pendiente", 0, "No", ""],
  ["INV-167", "Backdrop y cortinas", "Telas Negras Truss", "telas negras trus", 0, "Pendiente", 0, "No", ""],
  ["INV-168", "Energía", "Boa (Acometida) 3x10 — 30 Metros", "Boa o cometida 3x6 de 30 metros", 1, "Disponible", 0, "No", ""],
  ["INV-169", "Energía", "Boa (Acometida) 4x10 — 40 Metros", "Boa o cometida 4x6 de 40 metros", 1, "Disponible", 0, "No", ""],
  ["INV-170", "Energía", "Boa (Acometida) 4x10 — 10 Metros", "", 1, "Disponible", 0, "No", ""],
  ["INV-171", "Cables", "Cable Eléctrico 2x1", "cable 2 x 1", 0, "Pendiente", 0, "No", ""],
  ["INV-172", "Cables", "Cables Eléctricos Cortos", "cables electricos y cortos", 0, "Pendiente", 0, "No", ""],
  ["INV-173", "Cables", "Cables Y", "cables Y", 3, "Pendiente", 0, "No", ""],
  ["INV-174", "Energía", "Clavijas Con Zócalo Para Canastos Nuevos", "clavijas con socalo canastos nuevos", 0, "Pendiente", 0, "No", ""],
  ["INV-175", "Energía", "Clavijas De Corriente (Enchufes)", "clavijas de corriente ( enchufe)", 0, "Pendiente", 0, "No", ""],
  ["INV-176", "Energía", "Distro De Corriente", "Distro de corriente", 1, "Disponible", 0, "Sí", ""],
  ["INV-177", "Cables", "Bocadillos Pequeños", "expliter", 3, "Disponible", 0, "No", ""],
  ["INV-178", "Cables", "Bocadillos Grandes", "", 2, "Disponible", 0, "No", ""],
  ["INV-179", "Cables", "Expliter Para Luces Chauvet", "expliter luces chauvet", 2, "Disponible", 0, "No", ""],
  ["INV-180", "Cables", "Extensiones 4 Puestos", "extensiones 4 puesto", 65, "Pendiente", 0, "No", ""],
  ["INV-181", "Cables", "Puentes De Corriente Para Luces", "puentes de corriente luces", 12, "Disponible", 0, "No", ""],
  ["INV-182", "Cables", "Cables Para Bocadillos", "Puentes de corriente 4x10 distro", 4, "Disponible", 0, "No", ""],
  ["INV-183", "Energía", "UPS Powest", "Ups powest", 1, "Disponible", 0, "Sí", ""],
  ["INV-184", "Energía", "UPS Star Tec", "Ups star tec", 1, "Disponible", 0, "Sí", ""],
  ["INV-185", "Otros", "Abanicos Grandes Kalley", "Abanicos grandes Kalley", 8, "Disponible", 0, "Sí", ""],
  ["INV-186", "Otros", "Abanicos Pequeños", "Abanicos pequeños", 9, "Disponible", 0, "Sí", ""],
  ["INV-187", "Otros", "Alambre Quemado", "Alambre quemado", 0, "Consumible", 0, "No", "consumible"],
  ["INV-188", "Otros", "Alfileres", "alfiler", 0, "Consumible", 0, "No", "consumible"],
  ["INV-189", "Otros", "Banner Para Pista", "banner pista", 0, "Consumible", 0, "No", "consumible"],
  ["INV-190", "Otros", "Bolsas Negras", "bolsas negras", 0, "Consumible", 0, "No", "consumible"],
  ["INV-191", "Otros", "Bolsas Transparentes", "bolsas transparente", 0, "Consumible", 0, "No", "consumible"],
  ["INV-192", "Otros", "Cava Para Hielo", "caba para hielo", 3, "Consumible", 0, "No", ""],
  ["INV-193", "Otros", "Charola Blanca (Charolina)", "charolina blanca", 0, "Consumible", 0, "No", "consumible"],
  ["INV-194", "Otros", "Choriceras Negras", "choriceras negras", 30, "Pendiente", 0, "No", "consumible"],
  ["INV-195", "Otros", "Cinta De Papel", "cinta de papel", 0, "Consumible", 0, "No", "consumible"],
  ["INV-196", "Otros", "Cinta Gris", "cinta gris", 0, "Consumible", 0, "No", "consumible"],
  ["INV-197", "Otros", "Corta Frío", "corta frio", 0, "Consumible", 0, "No", "consumible"],
  ["INV-198", "Otros", "Flancher", "flancher", 12, "Disponible", 0, "Sí", ""],
  ["INV-199", "Otros", "Grapadora", "Grapadora", 1, "Consumible", 0, "No", "herramienta"],
  ["INV-200", "Otros", "Termocalentador Para Pista De Baile", "termo calentor para pista de baile", 1, "Disponible", 0, "No", ""],
  ["INV-201", "Otros", "Ginax", "ginax", 2, "Disponible", 0, "No", ""],
  ["INV-202", "Otros", "Hamburguesas Dobles", "hamburguesas sencillas", 36, "Disponible", 0, "No", "por confirmar"],
  ["INV-203", "Otros", "Hamburguesas De Pines Con Acoples", "", 19, "Disponible", 0, "No", ""],
  ["INV-204", "Otros", "Hilo Nylon", "Hilo nylon", 0, "Consumible", 0, "No", "consumible"],
  ["INV-205", "Otros", "Martillos", "Martillos", 1, "Disponible", 0, "No", "herramienta"],
  ["INV-206", "Otros", "Medusas Para Sonido", "Medusa nuevas", 6, "Disponible", 0, "No", "por confirmar"],
  ["INV-207", "Otros", "Monas", "Monas", 3, "Disponible", 0, "No", "por confirmar"],
  ["INV-208", "Otros", "Moquete 1,50 x 7 Mts", "", 4, "Disponible", 0, "No", ""],
  ["INV-209", "Otros", "Moras 1", "moras 1", 12, "Disponible", 0, "No", "por confirmar"],
  ["INV-210", "Otros", "Moras 2", "moras 2", 26, "Disponible", 0, "No", "por confirmar"],
  ["INV-211", "Otros", "Moras 4", "moras 4", 18, "Disponible", 0, "No", "por confirmar"],
  ["INV-212", "Otros", "Piañas Inalámbricas", "Piañas inalambricas", 0, "Pendiente", 0, "No", "por confirmar"],
  ["INV-213", "Otros", "Pintura Negra Para Pista", "pintura negra para pista", 0, "Consumible", 0, "No", "consumible"],
  ["INV-214", "Otros", "Pitas Negras", "pitas negras", 0, "Pendiente", 0, "No", "consumible"],
  ["INV-215", "Otros", "Plásticos", "plasticos", 0, "Consumible", 0, "No", "consumible"],
  ["INV-216", "Otros", "Router", "router", 2, "Disponible", 0, "No", "red / control"],
  ["INV-217", "Otros", "Señoritas (Diferenciales)", "señotiras", 12, "Disponible", 0, "No", "por confirmar"],
  ["INV-218", "Otros", "Radios De Comunicación", "", 6, "Disponible", 0, "No", ""],
  ["INV-219", "Otros", "Cascos De Seguridad", "", 15, "Disponible", 0, "No", ""],
];

export const MASTER_INVENTORY_2026: MasterInventoryItem2026[] = RAW_2026_ITEMS.map(
  ([itemCode, categoryLabel, name, originalName, stock, equipmentStatus, unitPrice, inWeb, notes]) => ({
    itemCode,
    categoryKey: resolveCategoryKey(categoryLabel),
    categoryLabel,
    name,
    originalName,
    stock,
    equipmentStatus,
    unitPrice,
    inWeb: inWeb === "Sí",
    notes,
  })
);
