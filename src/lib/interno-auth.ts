// Autenticación de la app interna de cotizaciones.
// Credenciales PRIVADAS leídas de variables de entorno (.env, nunca públicas).
// Sesión: cookie httpOnly con token firmado (HMAC-SHA256) y expiración.

import crypto from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE_NAME = "enigma_interno_session";
const SESSION_MS = 7 * 24 * 60 * 60 * 1000; // 7 días

function credentials() {
  // SIN fallbacks hardcodeados: en producción las credenciales viven SOLO en
  // variables de entorno del servidor (Hostinger: panel de variables de entorno).
  const user = process.env.APP_USER;
  const password = process.env.APP_PASSWORD;
  const secret = process.env.APP_SECRET;
  if (!user || !password || !secret) {
    throw new Error(
      "Faltan variables de entorno del login privado: define APP_USER, APP_PASSWORD y APP_SECRET en el servidor."
    );
  }
  return { user, password, secret };
}

function sign(secret: string, payload: string) {
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

/** Verifica credenciales con comparación en tiempo constante. Devuelve el usuario si son válidas. */
export function verifyCredentials(user: unknown, password: unknown): string | null {
  const { user: U, password: P } = credentials();
  const u = typeof user === "string" ? user : "";
  const p = typeof password === "string" ? password : "";
  const okUser = u.length === U.length && crypto.timingSafeEqual(Buffer.from(u), Buffer.from(U));
  const okPass = p.length === P.length && crypto.timingSafeEqual(Buffer.from(p), Buffer.from(P));
  if (okUser && okPass) return U;
  return null;
}

/** Crea el token de sesión firmado. */
export function createSessionToken(): string {
  const { user, secret } = credentials();
  const expires = Date.now() + SESSION_MS;
  const payload = `${user}.${expires}`;
  const mac = sign(secret, payload);
  return `${expires}.${mac}`;
}

/** Verifica el token de sesión. Devuelve el usuario si es válido. */
export function verifySessionToken(token: string | undefined | null): string | null {
  if (!token) return null;
  const [expiresRaw, mac] = token.split(".");
  const expires = Number(expiresRaw);
  if (!expiresRaw || !mac || !Number.isFinite(expires)) return null;
  if (Date.now() > expires) return null;
  const { user, secret } = credentials();
  const expected = sign(secret, `${user}.${expires}`);
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  return user;
}

export const SESSION_COOKIE = COOKIE_NAME;
export const SESSION_MAX_AGE = SESSION_MS / 1000;

/** Para server components: exige sesión o redirige al login. Devuelve el usuario. */
export async function requireSession(): Promise<string> {
  const store = await cookies();
  const user = verifySessionToken(store.get(COOKIE_NAME)?.value);
  if (!user) redirect("/interno");
  return user;
}

/** Para API routes: devuelve el usuario o null (→ 401). */
export async function apiSession(): Promise<string | null> {
  const store = await cookies();
  return verifySessionToken(store.get(COOKIE_NAME)?.value);
}
