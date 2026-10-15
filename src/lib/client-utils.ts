// Utilidades para clientes del cotizador ENIGMA: formato de nombre Title Case y códigos CL-XXXX.

/**
 * Convierte un nombre a mayúsculas iniciales por ortografía (Title Case)
 * Ejemplo: "jesus del rio" -> "Jesus Del Rio"
 */
export function formatClientName(input: string): string {
  if (!input) return "";
  const trimmed = input.trim();
  if (!trimmed) return "";

  // Palabras cortas o conectores que se pueden capitalizar según requerimiento del usuario
  return trimmed
    .split(/\s+/)
    .map((word) => {
      if (!word) return "";
      const lower = word.toLowerCase();
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

/**
 * Genera el siguiente código de cliente consecutivo: CL-0001, CL-0002...
 */
export function generateClientCode(sequenceNumber: number): string {
  const num = Math.max(1, Math.round(sequenceNumber));
  return `CL-${String(num).padStart(4, "0")}`;
}
