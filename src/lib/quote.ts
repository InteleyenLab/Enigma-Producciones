// Tipos, cálculos y datos fijos de la app interna de cotizaciones ENIGMA.

export interface QuoteItem {
  category: string; // categoría agrupadora (opcional; se fusiona en el PDF)
  description: string;
  qty: number;
  unitPrice: number;
}

export interface QuoteData {
  number: number;
  clientName: string;
  clientPhone: string;
  eventType: string;
  eventDate: string;
  venue: string;
  serviceName: string;
  items: QuoteItem[];
  extras: QuoteItem[];
  terms: string;
  notes: string;
  status: QuoteStatus;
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

/** Parsea los ítems guardados como JSON en la BD. */
export function parseItems(json: string): QuoteItem[] {
  try {
    const arr = JSON.parse(json);
    if (!Array.isArray(arr)) return [];
    return arr
      .filter((x) => x && typeof x === "object")
      .map((x) => ({
        category: typeof x.category === "string" ? x.category : "",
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

export function quoteTotals(items: QuoteItem[]) {
  const subtotal = items.reduce((acc, it) => acc + rowSubtotal(it), 0);
  const iva = Math.round(subtotal * 0.19);
  return { subtotal, iva, total: subtotal + iva };
}

/** Formato de pesos colombianos sin decimales: 2.100.000 */
export function cop(n: number): string {
  return new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 }).format(Math.round(n));
}

/** Fecha larga en español para el encabezado del PDF: "Cartagena, 13 de agosto de 2026". */
export function todayLong(): string {
  return new Intl.DateTimeFormat("es-CO", { day: "numeric", month: "long", year: "numeric" }).format(new Date());
}

/** Términos y condiciones estándar de ENIGMA (editable por cotización). */
export const DEFAULT_TERMS = [
  "La propuesta se hará efectiva al cancelar el 30% inicial del valor total. El otro 70% se recibirá 7 días antes del evento.",
  "Esta propuesta tiene validez de 15 días a partir de la fecha.",
  "La cena de staff deberá ser suministrada por el contratante.",
  "La propuesta cubre 8 horas de servicio.",
  "Se requiere de un día previo de Montaje.",
].join("\n");

/** Pie de firma del PDF (ADN ENIGMA — datos del gerente). */
export const SIGNATURE = {
  name: "Carlos Antonio Puello Castellón",
  role: "Gerente Enigma Producciones",
  email: "Enigmaproduccionescartagena@hotmail.com",
  phones: "3205351642-6565010-6530298",
  city: "Cartagena – Colombia",
  website: "www.enigmaproducciones.com",
};

/** Sugerencias de categorías frecuentes (para el editor). */
export const CATEGORY_SUGGESTIONS = [
  "Sonido DJ",
  "Sonido para cena",
  "Dj Booth",
  "Ambientación led",
  "Iluminación escenario",
  "Estructura",
  "Efectos",
  "Transporte",
  "Logística",
  "Energía",
  "Dj",
];

export const EVENT_TYPES = ["Bodas", "XV Años", "Grados", "Corporativos", "Otros"];
