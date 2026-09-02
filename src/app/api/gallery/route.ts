import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const items = await db.galleryItem.findMany({
      where: { active: true },
      orderBy: { order: "asc" },
    });
    return NextResponse.json({ items });
  } catch (e) {
    console.error("GET /api/gallery", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { url, category, titleEs, titleEn } = body ?? {};
    if (!url || !category || !titleEs || !titleEn) {
      return NextResponse.json({ error: "missing_fields" }, { status: 400 });
    }
    const count = await db.galleryItem.count();
    const item = await db.galleryItem.create({
      data: {
        url,
        category,
        titleEs,
        titleEn,
        order: body.order ?? count + 1,
      },
    });
    return NextResponse.json({ item });
  } catch (e) {
    console.error("POST /api/gallery", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
