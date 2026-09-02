// Utilidades del modo edición en vivo: fusión de overrides sobre el
// diccionario i18n y aritmética de color para personalizar el diseño.

type Plain = Record<string, unknown>;

/** Convierte claves punteadas ("faq.items.0.q") en un objeto anidado. */
export function buildNested(flat: Record<string, { es: string; en: string }>) {
  const root: Plain = { es: {}, en: {} };
  for (const [key, val] of Object.entries(flat)) {
    const parts = key.split(".").filter(Boolean);
    if (parts.length === 0) continue;
    for (const lang of ["es", "en"] as const) {
      let node = root[lang] as Plain;
      parts.forEach((p, i) => {
        if (i === parts.length - 1) {
          node[p] = val[lang];
        } else if (!(node[p] instanceof Object) || Array.isArray(node[p])) {
          node[p] = {};
        }
        node = node[p] as Plain;
      });
    }
  }
  return root as { es: Plain; en: Plain };
}

/**
 * Fusión profunda: los overrides ganan; los arrays del diccionario se
 * fusionan por índice con los objetos numéricos del override (permite
 * editar un solo elemento de una lista, p. ej. faq.items.0.q).
 */
export function deepMergeDict<T>(base: T, ov: unknown): T {
  if (ov === undefined || ov === null) return base;
  if (Array.isArray(base)) {
    if (Array.isArray(ov)) return ov as unknown as T; // reemplazo total del array
    if (typeof ov === "object") {
      const out: unknown[] = [...base];
      const o = ov as Plain;
      const maxIdx = Object.keys(o).reduce((m, k) => Math.max(m, Number(k) + 1 || 0), 0);
      for (let i = 0; i < Math.max(base.length, maxIdx); i++) {
        if (o[String(i)] !== undefined) {
          out[i] =
            base[i] instanceof Object && o[String(i)] instanceof Object
              ? deepMergeDict(base[i], o[String(i)])
              : o[String(i)];
        } else if (out[i] === undefined && base[i] === undefined) {
          out[i] = undefined;
        }
      }
      // recorta índices sin valor al final
      while (out.length && out[out.length - 1] === undefined) out.pop();
      return out as unknown as T;
    }
    return base;
  }
  if (base instanceof Object && typeof ov === "object" && !Array.isArray(ov)) {
    const out: Plain = { ...(base as Plain) };
    for (const [k, v] of Object.entries(ov as Plain)) {
      out[k] = (base as Plain)[k] !== undefined ? deepMergeDict((base as Plain)[k], v) : v;
    }
    return out as unknown as T;
  }
  return ov as T;
}

/** Lee una ruta punteada de un objeto ("a.b.0.c"). */
export function getDictPath(obj: unknown, path: string): string {
  const parts = path.split(".").filter(Boolean);
  let cur: unknown = obj;
  for (const p of parts) {
    if (cur === null || cur === undefined) return "";
    cur = (cur as Plain)[p];
  }
  return typeof cur === "string" ? cur : "";
}

/**
 * Aplana el diccionario a claves punteadas con solo strings.
 * Los arrays se indexan ("faq.items.0.q"); los objetos anidan.
 * Usado por el gestor de textos del editor para listar TODO lo editable.
 */
export function flattenDict(obj: unknown, prefix = "", out: Record<string, string> = {}): Record<string, string> {
  if (obj === null || obj === undefined) return out;
  if (Array.isArray(obj)) {
    obj.forEach((v, i) => flattenDict(v, prefix ? `${prefix}.${i}` : String(i), out));
    return out;
  }
  if (typeof obj === "object") {
    for (const [k, v] of Object.entries(obj as Plain)) {
      flattenDict(v, prefix ? `${prefix}.${k}` : k, out);
    }
    return out;
  }
  out[prefix] = String(obj);
  return out;
}

/* ---------------- Color helpers ---------------- */

function hexToRgb(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgbToHex(r: number, g: number, b: number): string {
  const c = (v: number) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0");
  return `#${c(r)}${c(g)}${c(b)}`;
}

/** Mezcla a hacia b; t = 0 devuelve a, t = 1 devuelve b. */
export function mixHex(a: string, b: string, t: number): string | null {
  const A = hexToRgb(a);
  const B = hexToRgb(b);
  if (!A || !B) return null;
  return rgbToHex(
    A[0] + (B[0] - A[0]) * t,
    A[1] + (B[1] - A[1]) * t,
    A[2] + (B[2] - A[2]) * t,
  );
}

/** Valida y normaliza un color hexadecimal (#rrggbb). */
export function normalizeHex(hex: string): string | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  return m ? `#${m[1].toLowerCase()}` : null;
}
