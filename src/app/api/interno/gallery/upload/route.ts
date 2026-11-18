import { NextRequest, NextResponse } from "next/server";
import { apiSession } from "@/lib/interno-auth";
import path from "node:path";
import fs from "node:fs/promises";
import crypto from "node:crypto";
import sharp from "sharp";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: "No se proporcionó ningún archivo de imagen válido." },
        { status: 400 }
      );
    }

    // Validar tipo MIME
    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp", "image/avif"];
    if (!allowedTypes.includes(file.type.toLowerCase())) {
      return NextResponse.json(
        { error: "Formato no permitido. Solo se aceptan imágenes JPG, PNG, WebP o AVIF." },
        { status: 400 }
      );
    }

    // Tamaño máximo: 15 MB
    const MAX_SIZE = 15 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      return NextResponse.json(
        { error: "La imagen excede el límite máximo permitido de 15 MB." },
        { status: 400 }
      );
    }

    // Directorio de almacenamiento en public/images/gallery
    const targetDir = path.resolve(process.cwd(), "public/images/gallery");
    await fs.mkdir(targetDir, { recursive: true });

    // Nombre de archivo seguro y único
    const timestamp = Date.now();
    const randomHex = crypto.randomBytes(4).toString("hex");
    const fileName = `enigma-gallery-${timestamp}-${randomHex}.webp`;
    const targetPath = path.join(targetDir, fileName);

    // Procesar con sharp: redimensionar si supera 1920px de ancho y convertir a WebP calidad 85
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    await sharp(buffer)
      .rotate() // Respeta orientación EXIF
      .resize({
        width: 1920,
        height: 1920,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 85, effort: 4 })
      .toFile(targetPath);

    const publicUrl = `/images/gallery/${fileName}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
      fileName,
    });
  } catch (err: any) {
    console.error("Error al procesar subida de imagen:", err);
    return NextResponse.json(
      { error: "Error interno al procesar y guardar la imagen." },
      { status: 500 }
    );
  }
}
