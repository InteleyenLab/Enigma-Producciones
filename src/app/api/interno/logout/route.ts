// Cierre de sesión de la app interna.
import { NextResponse } from "next/server";
import { SESSION_COOKIE } from "@/lib/interno-auth";

export async function POST(req: Request) {
  const proto = req.headers.get("x-forwarded-proto") || "";
  const isHttps = proto === "https" || req.url.startsWith("https") || process.env.NODE_ENV === "production";

  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", {
    httpOnly: true,
    sameSite: isHttps ? "none" : "lax",
    secure: isHttps,
    path: "/",
    maxAge: 0,
  });
  res.cookies.set("enigma_token", "", {
    path: "/",
    maxAge: 0,
  });
  return res;
}
