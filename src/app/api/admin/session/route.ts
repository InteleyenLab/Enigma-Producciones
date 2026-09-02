import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { isAdmin } from "@/lib/admin-auth";

// GET: verifica si hay sesión de administrador vigente.
// La usa la barra del modo edición para mostrar el estado de la sesión
// y evitar guardados que fallan en silencio cuando la cookie expira.
export async function GET(req: NextRequest) {
  return NextResponse.json(
    { authed: isAdmin(req) },
    { headers: { "Cache-Control": "no-store" } },
  );
}
