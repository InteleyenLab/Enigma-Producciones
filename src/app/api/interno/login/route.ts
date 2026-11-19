// Login de la app interna. POST { user, password } → cookie de sesión firmada.
// Autenticación estrictamente por Usuario y Contraseña.
// Rate limit en memoria por IP: 5 fallos → bloqueo 10 min.
import { NextRequest, NextResponse } from "next/server";
import {
  verifyCredentialsAsync,
  createSessionToken,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
} from "@/lib/interno-auth";

const MAX_FAILS = 5;
const LOCK_MS = 10 * 60 * 1000; // 10 minutos
const attempts = new Map<string, { fails: number; lockedUntil: number }>();

// Limpieza periódica para evitar fugas de memoria en el mapa de IPs (SEC-03)
if (typeof setInterval !== "undefined") {
  const cleanupTimer = setInterval(() => {
    const now = Date.now();
    for (const [ip, a] of attempts.entries()) {
      if (a.lockedUntil > 0 && a.lockedUntil <= now) {
        attempts.delete(ip);
      }
    }
  }, 10 * 60 * 1000);
  cleanupTimer.unref?.();
}

function clientIp(req: NextRequest): string {
  return (
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    req.headers.get("x-real-ip") ||
    "local"
  );
}

function isLocked(ip: string): number {
  const a = attempts.get(ip);
  if (!a) return 0;
  const now = Date.now();
  if (a.lockedUntil > now) return Math.ceil((a.lockedUntil - now) / 1000);
  if (a.lockedUntil && a.lockedUntil <= now) attempts.delete(ip);
  return 0;
}

function registerFail(ip: string) {
  const a = attempts.get(ip) ?? { fails: 0, lockedUntil: 0 };
  a.fails += 1;
  if (a.fails >= MAX_FAILS) {
    a.lockedUntil = Date.now() + LOCK_MS;
    a.fails = 0;
  }
  attempts.set(ip, a);
}

export async function POST(req: NextRequest) {
  try {
    const ip = clientIp(req);
    const lockedFor = isLocked(ip);

    // Bloqueo temprano por IP sin procesar credenciales ni consumir CPU
    if (lockedFor > 0) {
      return NextResponse.json(
        { error: `Demasiados intentos. Espera ${Math.ceil(lockedFor / 60)} min.` },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const authResult = await verifyCredentialsAsync(body?.user, body?.password);

    if (!authResult) {
      registerFail(ip);
      return NextResponse.json({ error: "Usuario o contraseña incorrectos" }, { status: 401 });
    }

    attempts.delete(ip);
    const token = createSessionToken(authResult.username);
    const res = NextResponse.json({
      ok: true,
      user: authResult.username,
      displayName: authResult.displayName,
      roleId: authResult.roleId,
      token,
    });

    const proto = req.headers.get("x-forwarded-proto") || "";
    const isHttps =
      proto === "https" || req.url.startsWith("https") || process.env.NODE_ENV === "production";

    res.cookies.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: isHttps,
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });
    return res;
  } catch (e) {
    console.error("POST /api/interno/login", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
