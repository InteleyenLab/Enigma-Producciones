import { NextResponse } from "next/server";
import { getPublicGallery } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await getPublicGallery();
    return NextResponse.json({ items });
  } catch (e) {
    console.error("GET /api/gallery error:", e);
    return NextResponse.json({ items: [] }, { status: 500 });
  }
}
