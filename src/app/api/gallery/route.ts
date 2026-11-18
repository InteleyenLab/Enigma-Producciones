import { NextResponse } from "next/server";
import { getPublicGallery } from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const items = await getPublicGallery();
    return NextResponse.json(
      { items },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
          Pragma: "no-cache",
        },
      }
    );
  } catch (e) {
    console.error("GET /api/gallery error:", e);
    return NextResponse.json({ items: [] }, { status: 500 });
  }
}
