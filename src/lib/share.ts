// Versión interactiva en línea de una cotización (/cotizacion/<token>).
// · El token aleatorio permite al cliente abrir SU cotización sin iniciar sesión.
// · El PDF impreso enlaza a esta página con «mostrar más...»: al hacer clic el
//   cliente ve la descripción completa y (más adelante) los links de los equipos.
import { randomBytes } from "crypto";
import { db } from "@/lib/db";
import { quoteNumberLabel } from "@/lib/quote";

/** Devuelve el token de la cotización; si aún no tiene uno, lo genera y lo guarda. */
export async function ensureShareToken(quote: { id: string; shareToken?: string | null }): Promise<string> {
  if (quote.shareToken) return quote.shareToken;
  // 12 bytes → 16 caracteres URL-safe (~76 bits): imposible de adivinar.
  for (let attempt = 0; attempt < 5; attempt++) {
    const token = randomBytes(12).toString("base64url");
    try {
      await db.quote.update({ where: { id: quote.id }, data: { shareToken: token } });
      return token;
    } catch {
      // colisión de unique (prácticamente imposible) → reintenta con otro token
    }
  }
  // Fallback extremo: el id cuid también es un identificador opaco.
  return quote.id;
}

/** Nombre del archivo PDF: «Carlos Puello · Cotización #1586». */
export function pdfFileName(clientName: string, number: number): string {
  const clean = (clientName || "Cliente")
    .replace(/[\\/:*?"<>|]/g, " ") // caracteres inválidos en Windows/macOS
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[. ]+$/, "") // Windows no admite nombres que terminan en punto/espacio
    .slice(0, 80);
  return `${clean} · Cotización ${quoteNumberLabel(number)}`;
}

/** Origen absoluto (https://host) de la app, para construir enlaces públicos.
 *  Prioriza NEXT_PUBLIC_APP_URL: detrás de proxies/sandboxes las cabeceras
 *  exponen el host INTERNO (p.ej. *.vpc.fcapp.run) y producirían enlaces que
 *  no abren desde fuera. Sin env var, deduce de las cabeceras (descartando
 *  hosts internos) y como último recurso cae a http://localhost:3000. */
export async function originFromHeaders(): Promise<string> {
  const env = process.env.NEXT_PUBLIC_APP_URL?.trim();
  if (env) return env.replace(/\/+$/, "");
  try {
    const { headers } = await import("next/headers");
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host") ?? "";
    const interno = !host || /^(localhost|127\.|0\.0\.0\.0|10\.|172\.|192\.168\.)/.test(host) || /[.-]vpc[.-]/.test(host);
    if (!interno) {
      const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
      return `${proto}://${host}`;
    }
  } catch {
    /* fuera de un request (p.ej. script de consola) */
  }
  return "http://localhost:3000";
}
