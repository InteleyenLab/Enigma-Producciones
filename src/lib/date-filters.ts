// Motor de segmentación y filtrado cronológico por Año, Mes, Semana y Día.
// Utilizado en Clientes, Cotizaciones y Panel Estadístico de Dirección.

export interface ChronologicalFilter {
  year: string; // "all" | "2026" | "2025" | ...
  month: string; // "all" | "0".."11"
  week: string; // "all" | "1" | "2" | "3" | "4" | "5"
  day: string; // "" | "YYYY-MM-DD"
}

export const DEFAULT_CHRONO_FILTER: ChronologicalFilter = {
  year: "all",
  month: "all",
  week: "all",
  day: "",
};

export const MONTHS_ES = [
  { value: "0", label: "Enero" },
  { value: "1", label: "Febrero" },
  { value: "2", label: "Marzo" },
  { value: "3", label: "Abril" },
  { value: "4", label: "Mayo" },
  { value: "5", label: "Junio" },
  { value: "6", label: "Julio" },
  { value: "7", label: "Agosto" },
  { value: "8", label: "Septiembre" },
  { value: "9", label: "Octubre" },
  { value: "10", label: "Noviembre" },
  { value: "11", label: "Diciembre" },
];

export const WEEKS_OF_MONTH = [
  { value: "1", label: "Semana 1 (Días 1–7)" },
  { value: "2", label: "Semana 2 (Días 8–14)" },
  { value: "3", label: "Semana 3 (Días 15–21)" },
  { value: "4", label: "Semana 4 (Días 22–28)" },
  { value: "5", label: "Semana 5 (Días 29–31)" },
];

/** Calcula a qué semana del mes (1..5) pertenece una fecha */
export function getWeekOfMonth(date: Date): number {
  const dayOfMonth = date.getDate();
  return Math.min(5, Math.ceil(dayOfMonth / 7));
}

/** Evalúa si una fecha ISO/Date cumple con el filtro de Año, Mes, Semana y Día */
export function matchesChronologicalFilter(
  dateInput: string | Date | null | undefined,
  filter: ChronologicalFilter
): boolean {
  if (
    filter.year === "all" &&
    filter.month === "all" &&
    filter.week === "all" &&
    !filter.day
  ) {
    return true;
  }

  if (!dateInput) return false;
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (isNaN(d.getTime())) return false;

  // Si hay un día exacto seleccionado (YYYY-MM-DD), comparar fecha exacta
  if (filter.day) {
    const [y, m, dayNum] = filter.day.split("-").map(Number);
    if (
      d.getFullYear() !== y ||
      d.getMonth() + 1 !== m ||
      d.getDate() !== dayNum
    ) {
      return false;
    }
    return true;
  }

  if (filter.year !== "all" && String(d.getFullYear()) !== filter.year) {
    return false;
  }

  if (filter.month !== "all" && String(d.getMonth()) !== filter.month) {
    return false;
  }

  if (filter.week !== "all" && String(getWeekOfMonth(d)) !== filter.week) {
    return false;
  }

  return true;
}

/** Extrae la lista de años disponibles en un conjunto de fechas, incluyendo siempre 2026 y 2025 */
export function extractAvailableYears(dates: Array<string | Date | null | undefined>): string[] {
  const years = new Set<string>(["2026", "2025"]);
  for (const raw of dates) {
    if (!raw) continue;
    const d = typeof raw === "string" ? new Date(raw) : raw;
    if (!isNaN(d.getTime())) {
      years.add(String(d.getFullYear()));
    }
  }
  return Array.from(years).sort((a, b) => Number(b) - Number(a));
}
