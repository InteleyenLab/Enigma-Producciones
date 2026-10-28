// Autenticación de la app interna de cotizaciones.
// Credenciales PRIVADAS validadas contra el directorio de usuarios internos y variables de entorno.
// Sesión: cookie httpOnly con token firmado (HMAC-SHA256), soporte para múltiples usuarios/roles y expiración.

import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { authenticateInternalUser } from "@/lib/interno-users";

const COOKIE_NAME = "enigma_interno_session";
const SESSION_MS = 7 * 24 * 60 * 60 * 1000; // 7 días

function credentials() {
  const user = (process.env.APP_USER || "enigma").trim().toLowerCase();
  const password = (process.env.APP_PASSWORD || "EnigmaCotizas2026").trim();
  const secret = process.env.APP_SECRET || "enigma_production_session_secret_key_2026_super_safe";
  return { user, password, secret };
}

function sign(secret: string, payload: string) {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

/** Verifica credenciales síncronas del Superadministrador de manera estricta y en tiempo constante. */
export function verifyCredentials(user: unknown, password: unknown): string | null {
  const { user: expectedUser, password: expectedPass } = credentials();
  const u = typeof user === "string" ? user.trim().toLowerCase() : "";
  const p = typeof password === "string" ? password.trim() : "";
  if (!u || !p) return null;

  // Comparación en tiempo constante para mitigar ataques de temporización
  const uBuf = Buffer.from(u);
  const expUBuf = Buffer.from(expectedUser);
  const pBuf = Buffer.from(p);
  const expPBuf = Buffer.from(expectedPass);

  const userMatches = uBuf.length === expUBuf.length && crypto.timingSafeEqual(uBuf, expUBuf);
  const passMatches = pBuf.length === expPBuf.length && crypto.timingSafeEqual(pBuf, expPBuf);

  if (userMatches && passMatches) {
    return expectedUser;
  }

  return null;
}

/** Verifica credenciales contra la base de datos de usuarios y roles internos (y fallback estricto Superadmin). */
export async function verifyCredentialsAsync(
  user: unknown,
  password: unknown
): Promise<{ username: string; displayName: string; roleId: string } | null> {
  // 1. Validar primero contra el directorio interno de usuarios (con scrypt + salt aleatorio)
  const dbAuth = await authenticateInternalUser(user, password).catch(() => null);
  if (dbAuth) {
    return {
      username: dbAuth.user.username,
      displayName: dbAuth.user.displayName,
      roleId: dbAuth.role.id,
    };
  }

  // 2. Validación estricta en tiempo constante contra Superadministrador
  const fallback = verifyCredentials(user, password);
  if (fallback) {
    return {
      username: fallback,
      displayName: "Carlos Antonio Puello Castellón",
      roleId: "SUPERADMIN",
    };
  }

  return null;
}

/** Crea el token de sesión firmado incluyendo el username autenticado. */
export function createSessionToken(username = "enigma"): string {
  const { secret } = credentials();
  const cleanUser = (username || "enigma").trim().toLowerCase();
  const userB64 = Buffer.from(cleanUser, "utf8").toString("base64url");
  const expires = Date.now() + SESSION_MS;
  const payload = `${userB64}.${expires}`;
  const mac = sign(secret, payload);
  return `${userB64}.${expires}.${mac}`;
}

/** Verifica el token de sesión. Devuelve el username si es válido (compatible con tokens v1 y v2). */
export function verifySessionToken(token: string | undefined | null): string | null {
  if (!token) return null;
  const decoded = decodeURIComponent(token);
  const parts = decoded.split(".");
  const { user: defaultUser, secret } = credentials();

  // Formato v2: userB64.expires.mac
  if (parts.length === 3) {
    const [userB64, expiresRaw, mac] = parts;
    const expires = Number(expiresRaw);
    if (!userB64 || !expiresRaw || !mac || !Number.isFinite(expires)) return null;
    if (Date.now() > expires) return null;
    const expected = sign(secret, `${userB64}.${expires}`);
    const a = Buffer.from(mac);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    try {
      return Buffer.from(userB64, "base64url").toString("utf8") || defaultUser;
    } catch {
      return defaultUser;
    }
  }

  // Formato v1 (retrocompatible): expires.mac
  if (parts.length === 2) {
    const [expiresRaw, mac] = parts;
    const expires = Number(expiresRaw);
    if (!expiresRaw || !mac || !Number.isFinite(expires)) return null;
    if (Date.now() > expires) return null;
    const expected = sign(secret, `${defaultUser}.${expires}`);
    const a = Buffer.from(mac);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    return defaultUser;
  }

  return null;
}

export const SESSION_COOKIE = COOKIE_NAME;
export const SESSION_MAX_AGE = SESSION_MS / 1000;

/** Para server components: exige sesión o redirige al login. Devuelve el username. */
export async function requireSession(tokenCandidate?: string | null): Promise<string> {
  const store = await cookies();
  const token =
    tokenCandidate ||
    store.get(COOKIE_NAME)?.value ||
    store.get("enigma_token")?.value;
  const user = verifySessionToken(token);
  if (!user) redirect("/interno");
  return user;
}

/** Para API routes: devuelve el username o null (→ 401). */
export async function apiSession(req?: any): Promise<string | null> {
  if (req) {
    try {
      const auth = req.headers?.get?.("authorization");
      if (auth?.startsWith("Bearer ")) {
        const u = verifySessionToken(auth.slice(7));
        if (u) return u;
      }
      const xToken = req.headers?.get?.("x-session-token");
      if (xToken) {
        const u = verifySessionToken(xToken);
        if (u) return u;
      }
      if (req.nextUrl?.searchParams?.get("s")) {
        const u = verifySessionToken(req.nextUrl.searchParams.get("s"));
        if (u) return u;
      } else if (req.url) {
        const urlObj = new URL(req.url, "http://localhost");
        const s = urlObj.searchParams.get("s");
        if (s) {
          const u = verifySessionToken(s);
          if (u) return u;
        }
      }
      const rc1 = req.cookies?.get?.(COOKIE_NAME)?.value;
      if (rc1) {
        const u = verifySessionToken(rc1);
        if (u) return u;
      }
      const rc2 = req.cookies?.get?.("enigma_token")?.value;
      if (rc2) {
        const u = verifySessionToken(rc2);
        if (u) return u;
      }
    } catch {}
  }

  try {
    const store = await cookies();
    const token = store.get(COOKIE_NAME)?.value || store.get("enigma_token")?.value;
    return verifySessionToken(token);
  } catch {
    return null;
  }
}
