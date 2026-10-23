// Tipos, cálculos y datos de la app interna de cotizaciones ENIGMA.
// v1.0 optimizada: ítems con categoría + inventario, fechas Bogotá, numeración #1586.

export interface QuoteItem {
  categoryKey: string; // clave de la categoría de inventario
  itemName: string; // nombre del ítem (del inventario o libre)
  description: string; // descripción en la propuesta
  qty: number;
  unitPrice: number;
}

export type QuoteStatus = "borrador" | "enviada" | "aprobada" | "rechazada";

export const QUOTE_STATUSES: { value: QuoteStatus; label: string; color: string }[] = [
  { value: "borrador", label: "Borrador", color: "bg-zinc-500/15 text-zinc-300 border-zinc-400/30" },
  { value: "enviada", label: "Enviada", color: "bg-amber-500/15 text-amber-300 border-amber-400/30" },
  { value: "aprobada", label: "Aprobada", color: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30" },
  { value: "rechazada", label: "Rechazada", color: "bg-red-500/15 text-red-300 border-red-400/30" },
];

export function statusMeta(s: string) {
  return QUOTE_STATUSES.find((x) => x.value === s) ?? QUOTE_STATUSES[0];
}

/** Primer número consecutivo de cotización (configurado por el usuario). */
export const QUOTE_NUMBER_START = 1586;

export const DEFAULT_TERMS_TEXT = [
  "La propuesta se hará efectiva al cancelar el 30% inicial del valor total. El otro 70% se recibirá 7 días antes del evento.",
  "Esta propuesta tiene validez de 15 días a partir de su fecha de expedición.",
  "La cena de staff deberá ser suministrada por el contratante.",
  "La propuesta cubre 8 horas de servicio.",
  "Se requiere de un día previo de montaje.",
].join("\n");

export interface ClientRolePermissions {
  canAccessConfig: boolean;
  canManageUsersAndRoles: boolean;
  canManageDatabase: boolean;
  canViewStock: boolean;
  canEditInventory: boolean;
  canViewAllQuotes: boolean;
  canCreateQuotes: boolean;
  canDeleteQuotes: boolean;
  canManageCrm: boolean;
}

export const PERMISSION_DEFINITIONS: {
  key: keyof ClientRolePermissions;
  label: string;
  desc: string;
}[] = [
  {
    key: "canCreateQuotes",
    label: "Crear y editar cotizaciones",
    desc: "Elaboración de propuestas técnicas y generación de versiones.",
  },
  {
    key: "canViewAllQuotes",
    label: "Ver todas las cotizaciones y clientes",
    desc: "Permite ver todo el historial o solo las cotizaciones propias.",
  },
  {
    key: "canManageCrm",
    label: "Gestionar Pipeline CRM e interacciones",
    desc: "Mover clientes de fase comercial, registrar llamadas y seguimientos.",
  },
  {
    key: "canViewStock",
    label: "Ver stock interno y precios en Inventario",
    desc: "Consulta de cantidades reales disponibles y costos de equipos.",
  },
  {
    key: "canEditInventory",
    label: "Modificar Inventario 2026 y catálogo",
    desc: "Añadir equipos, categorías y alternar visibilidad de catálogo.",
  },
  {
    key: "canDeleteQuotes",
    label: "Eliminar cotizaciones",
    desc: "Permiso para eliminar cotizaciones del historial permanente.",
  },
  {
    key: "canAccessConfig",
    label: "Acceso a Configuración Global",
    desc: "Parámetros comerciales, términos fiscales e identidad empresarial.",
  },
  {
    key: "canManageUsersAndRoles",
    label: "Crear y administrar Usuarios y Credenciales",
    desc: "Gestión de cuentas de acceso, cargos y asignación de permisos.",
  },
];

/** Etiqueta del número: #1586 */
export function quoteNumberLabel(n: number): string {
  return `#${String(n).padStart(4, "0")}`;
}

/** Parsea los ítems guardados como JSON en la BD. */
export function parseItems(json: string): QuoteItem[] {
  try {
    const arr = JSON.parse(json);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((x) => x && typeof x === "object")
      .map((x) => ({
        categoryKey: typeof x.categoryKey === "string" ? x.categoryKey : typeof x.category === "string" ? x.category : "",
        itemName: typeof x.itemName === "string" ? x.itemName : "",
        description: typeof x.description === "string" ? x.description : "",
        qty: Number(x.qty) > 0 ? Number(x.qty) : 1,
        unitPrice: Number(x.unitPrice) >= 0 ? Number(x.unitPrice) : 0,
      }));
  } catch {
    return [];
  }
}

export function rowSubtotal(item: QuoteItem): number {
  return Math.round(item.qty * item.unitPrice);
}

/** Totales con IVA discriminado (tarifa configurable, defecto 19%). */
export function quoteTotals(items: QuoteItem[], ivaRate = 19) {
  const rate = Math.max(0, ivaRate) / 100;
  const subtotal = items.reduce((acc, it) => acc + rowSubtotal(it), 0);
  const iva = Math.round(subtotal * rate);
  return { subtotal, iva, total: subtotal + iva };
}

export function extraRowCalculations(item: QuoteItem, ivaRate = 19) {
  const unitPrice = item.unitPrice;
  const ivaUnit = Math.round(unitPrice * (ivaRate / 100));
  const totalUnit = unitPrice + ivaUnit;
  const rowTotal = Math.round(item.qty * totalUnit);
  const rowIva = Math.round(item.qty * ivaUnit);
  const rowSubtotalVal = Math.round(item.qty * unitPrice);
  return { unitPrice, ivaUnit, totalUnit, rowTotal, rowIva, rowSubtotalVal };
}

export function extrasTotals(items: QuoteItem[], ivaRate = 19) {
  return items.reduce(
    (acc, it) => {
      const calc = extraRowCalculations(it, ivaRate);
      return {
        subtotal: acc.subtotal + calc.rowSubtotalVal,
        iva: acc.iva + calc.rowIva,
        total: acc.total + calc.rowTotal,
      };
    },
    { subtotal: 0, iva: 0, total: 0 }
  );
}

/** Formato de pesos colombianos sin decimales: 2.100.000 */
export function cop(n: number): string {
  return new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 }).format(Math.round(n));
}

/** Parsea cualquier string numérico a número entero limpio */
export function parseCopInput(v: string | number): number {
  if (typeof v === "number") return Math.round(v);
  const digits = String(v || "").replace(/[^\d]/g, "");
  const n = parseInt(digits, 10);
  return Number.isFinite(n) ? n : 0;
}

/** Formatea mientras escribe con separador de miles: 1500000 -> "1.500.000" */
export function formatCopInput(v: string | number): string {
  if (v === "" || v === null || v === undefined) return "";
  const num = typeof v === "number" ? Math.round(v) : parseCopInput(v);
  if (num === 0) return "";
  return new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 }).format(num);
}

// ─── Fechas en hora de Colombia (America/Bogota) ────────────────────────────

/** Fecha larga con hora en vivo: "9 de octubre de 2026, 3:45 p. m." */
export function bogotaNowLong(): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  }).format(new Date());
}

/** Fecha larga sin hora: "19 de diciembre de 2026" (para expiración). */
export function bogotaDateLong(d: Date = new Date()): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(d);
}

/** Fecha corta: "19 dic 2026" (para listas). */
export function bogotaDateShort(d: Date = new Date()): string {
  return new Intl.DateTimeFormat("es-CO", {
    timeZone: "America/Bogota",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

/** Fecha de expiración: hoy + N días (solo fecha). */
export function expiryFromDays(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + Math.max(0, Math.round(days)));
  return bogotaDateLong(d);
}

/** "Cartagena, 9 de octubre de 2026" para el PDF. */
export function issueCityLine(city = "Cartagena"): string {
  return `${city}, ${bogotaDateLong()}`;
}

// ─── Categorías del inventario (desplegables en cascada) ────────────────────

export const INVENTORY_CATEGORIES: { key: string; label: string }[] = [
  { key: "sonido-profesional", label: "Sonido profesional" },
  { key: "monitoreo", label: "Monitoreo e in-ear" },
  { key: "ilum-escenario", label: "Iluminación de escenario" },
  { key: "ilum-ambiental", label: "Iluminación ambiental" },
  { key: "pantallas-led", label: "Pantallas LED" },
  { key: "efectos", label: "Efectos especiales" },
  { key: "dj-booth", label: "DJ Booth" },
  { key: "pistas", label: "Pistas de baile" },
  { key: "tarimas", label: "Tarimas y plataformas" },
  { key: "estructuras", label: "Estructuras" },
  { key: "backdrop", label: "Backdrop y cortinas" },
  { key: "energia", label: "Energía" },
  { key: "cables", label: "Cables" },
  { key: "repuestos", label: "Repuestos" },
  { key: "otros", label: "Otros" },
];

export function categoryLabel(key: string, customCategories?: { key: string; label: string }[]): string {
  const found =
    INVENTORY_CATEGORIES.find((c) => c.key === key) ||
    customCategories?.find((c) => c.key === key);
  return found?.label ?? key;
}

/** Entrada de inventario que recibe el módulo de inventario o el editor (desde la BD). */
export interface InventoryEntry {
  id: string;
  category: string;
  name: string;
  description: string;
  unitPrice: number;
  unit: string;
  active: boolean;
  order: number;
  // Campos exclusivos del módulo de Inventario (NUNCA se transfieren al cotizador):
  itemCode?: string;
  originalName?: string;
  stock?: number;
  equipmentStatus?: "Disponible" | "Pendiente" | "Sin stock" | "Consumible" | "Por comprar" | string;
  inWeb?: boolean;
  notes?: string;
}

/** Configuración del cotizador que recibe el editor / PDF. */
export interface CotizadorSettings {
  ivaRate: number;
  validityDays: number;
  termsDefault: string;
  company: {
    name: string;
    manager: string;
    role: string;
    phone: string;
    email: string;
    web: string;
    city: string;
  };
}

export const EVENT_TYPES = ["Bodas", "XV Años", "Grados", "Corporativos", "Otros"];
