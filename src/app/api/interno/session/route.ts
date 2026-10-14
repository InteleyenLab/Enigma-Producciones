import { NextResponse } from "next/server";
import { apiSession } from "@/lib/interno-auth";

export const dynamic = "force-dynamic";

/** GET: indica si hay sesión activa del cotizador privado (sin exponer datos). */
export async function GET() {
  const user = await apiSession();
  return NextResponse.json({ authenticated: Boolean(user) });
}
