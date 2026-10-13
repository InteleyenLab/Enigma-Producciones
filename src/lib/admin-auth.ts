import { createHmac } from "crypto";
import type { NextRequest } from "next/server";

// Autenticación compartida del panel admin.
// El login emite una cookie httpOnly derivada de la contraseña; las rutas
// de escritura la verifican con isAdmin().

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "enigma2026";

export function adminToken(): string {
  return createHmac("sha256", "enigma-admin-v1").update(ADMIN_PASSWORD).digest("hex").slice(0, 32);
}

export const ADMIN_COOKIE = "enigma_admin";

export function isAdmin(req: NextRequest): boolean {
  return req.cookies.get(ADMIN_COOKIE)?.value === adminToken();
}
