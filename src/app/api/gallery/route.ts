import { NextResponse } from "next/server";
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
