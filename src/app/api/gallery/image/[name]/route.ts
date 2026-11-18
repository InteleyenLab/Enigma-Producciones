import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import path from "node:path";
import fs from "node:fs/promises";

export const dynamic = "force-dynamic";

const CONTENT_TYPES: Record<string, string> = {
  ".webp": "image/webp",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".avif": "image/avif",
};

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ name: string }> }
) {
  try {
    const { name } = await context.params;
    const safeName = path.basename(name || "");
    const ext = path.extname(safeName).toLowerCase();

    if (!safeName || !CONTENT_TYPES[ext]) {
      return NextResponse.json({ error: "Nombre de imagen no válido" }, { status: 400 });
    }

    const contentType = CONTENT_TYPES[ext] || "image/webp";
    const diskPath = path.resolve(process.cwd(), "public/images/gallery", safeName);

    // Intento 1: Disco local
    try {
      const diskBuffer = await fs.readFile(diskPath);
      return new NextResponse(diskBuffer, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "public, max-age=31536000, immutable",
        },
      });
    } catch {
      // No encontrado en disco, continuar a base de datos
    }

    // Intento 2: Base de datos AppSetting
    try {
      const record = await db.appSetting.findUnique({
        where: { key: `gallery_img_${safeName}` },
      });

      if (record?.value) {
        const dbBuffer = Buffer.from(record.value, "base64");

        // Cachear en disco silenciosamente para acelerar futuras lecturas
        try {
          await fs.mkdir(path.dirname(diskPath), { recursive: true });
          await fs.writeFile(diskPath, dbBuffer);
        } catch {}

        return new NextResponse(dbBuffer, {
          status: 200,
          headers: {
            "Content-Type": contentType,
            "Cache-Control": "public, max-age=31536000, immutable",
          },
        });
      }
    } catch (e) {
      console.error("[api/gallery/image] Error leyendo de BD:", e);
    }

    // Fallback seguro: servir imagen por defecto para evitar icono de imagen rota
    try {
      const fallbackPath = path.resolve(process.cwd(), "public/images/gallery/portafolio_p1_0.jpg");
      const fallbackBuffer = await fs.readFile(fallbackPath);
      return new NextResponse(fallbackBuffer, {
        status: 200,
        headers: {
          "Content-Type": "image/jpeg",
          "Cache-Control": "no-store",
        },
      });
    } catch {
      return NextResponse.json({ error: "Imagen no encontrada" }, { status: 404 });
    }
  } catch (err) {
    console.error("[api/gallery/image] Error general:", err);
    return NextResponse.json({ error: "Error interno al servir imagen" }, { status: 500 });
  }
}
