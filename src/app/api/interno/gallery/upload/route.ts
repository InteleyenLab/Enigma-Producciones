import { NextRequest, NextResponse } from "next/server";
import { apiSession } from "@/lib/interno-auth";
import { db } from "@/lib/db";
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

    // Nombre de archivo seguro y único
    const timestamp = Date.now();
    const randomHex = crypto.randomBytes(4).toString("hex");
    const fileName = `enigma-gallery-${timestamp}-${randomHex}.webp`;

    // Procesar con sharp en memoria: redimensionar si supera 1600px y convertir a WebP calidad 82
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const webpBuffer = await sharp(buffer)
      .rotate() // Respeta orientación EXIF
      .resize({
        width: 1600,
        height: 1600,
        fit: "inside",
        withoutEnlargement: true,
      })
      .webp({ quality: 82, effort: 4 })
      .toBuffer();

    // Asegurar soporte LONGTEXT en MySQL para imágenes base64 en AppSetting
    try {
      await (db as any).$executeRawUnsafe(`ALTER TABLE AppSetting MODIFY COLUMN value LONGTEXT`);
    } catch {}
    try {
      await (db as any).$executeRawUnsafe(`ALTER TABLE \`AppSetting\` MODIFY COLUMN \`value\` LONGTEXT`);
    } catch {}

    // Guardar copia en disco local (útil en desarrollo y caché local)
    try {
      const targetDir = path.resolve(process.cwd(), "public/images/gallery");
      await fs.mkdir(targetDir, { recursive: true });
      await fs.writeFile(path.join(targetDir, fileName), webpBuffer);
    } catch {}

    // Persistir imagen en base de datos para sobrevivir despliegues standalone
    const base64Data = webpBuffer.toString("base64");
    await db.appSetting.upsert({
      where: { key: `gallery_img_${fileName}` },
      update: { value: base64Data },
      create: { key: `gallery_img_${fileName}`, value: base64Data },
    });

    const publicUrl = `/api/gallery/image/${fileName}`;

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
