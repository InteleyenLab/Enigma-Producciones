// Login de la app interna. POST { user, password } → cookie de sesión firmada.
import { NextRequest, NextResponse } from "next/server";
import { verifyCredentials, createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/interno-auth";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const user = verifyCredentials(body?.user, body?.password);
    if (!user) {
      return NextResponse.json({ error: "Credenciales incorrectas" }, { status: 401 });
    }
    const res = NextResponse.json({ ok: true });
    res.cookies.set(SESSION_COOKIE, createSessionToken(), {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: SESSION_MAX_AGE,
    });
    return res;
  } catch (e) {
    console.error("POST /api/interno/login", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
