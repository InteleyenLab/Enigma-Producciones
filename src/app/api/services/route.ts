import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const services = await db.service.findMany({
      where: { active: true },
      orderBy: { order: "asc" },
    });
    return NextResponse.json({ services });
  } catch (e) {
    console.error("GET /api/services", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { nameEs, nameEn, descEs, descEn, icon, features, slug } = body ?? {};
    if (!nameEs || !nameEn || !descEs || !descEn) {
      return NextResponse.json({ error: "missing_fields" }, { status: 400 });
    }
    const count = await db.service.count();
    const service = await db.service.create({
      data: {
        slug: slug || `servicio-${Date.now()}`,
        nameEs,
        nameEn,
        descEs,
        descEn,
        icon: icon || "sparkles",
        features: JSON.stringify(Array.isArray(features) ? features : []),
        order: body.order ?? count + 1,
      },
    });
    return NextResponse.json({ service });
  } catch (e) {
    console.error("POST /api/services", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
