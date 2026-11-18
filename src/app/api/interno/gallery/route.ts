import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";
import {
  getAdminGallery,
  seedGalleryDatabaseIfEmpty,
  DEFAULT_GALLERY_ITEMS,
} from "@/lib/gallery-service";

export const dynamic = "force-dynamic";

async function ensureGalleryColumns() {
  const cols = [
    "venueEs",
    "venueEn",
    "year",
    "attendance",
    "sound",
    "lighting",
    "video",
    "fx",
    "rigging",
  ];
  for (const c of cols) {
    try {
      await (db as any).$executeRawUnsafe(`ALTER TABLE GalleryItem ADD COLUMN ${c} TEXT DEFAULT ''`);
    } catch {}
    try {
      await (db as any).$executeRawUnsafe(`ALTER TABLE \`GalleryItem\` ADD COLUMN \`${c}\` TEXT NULL`);
    } catch {}
  }
}

/** GET: Lista todas las fotos de la galería para administración */
export async function GET(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }

  try {
    await ensureGalleryColumns();
    const items = await getAdminGallery();
    return NextResponse.json(
      { items },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
          Pragma: "no-cache",
        },
      }
    );
  } catch (e: any) {
    console.error("GET /api/interno/gallery error:", e);
    return NextResponse.json({ error: "Error al obtener galería" }, { status: 500 });
  }
}

/** POST: Crear nueva foto o sembrar catálogo inicial */
export async function POST(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }

  try {
    await ensureGalleryColumns();
    const body = await req.json();

    // Acción especial: sembrar fotos iniciales en la base de datos
    if (body?.action === "seed") {
      await seedGalleryDatabaseIfEmpty();
      const items = await getAdminGallery();
      return NextResponse.json({ success: true, items });
    }

    // Acción especial: restaurar catálogo oficial 2026 completo
    if (body?.action === "reset_defaults") {
      await db.galleryItem.deleteMany({}).catch(() => {});
      for (const it of DEFAULT_GALLERY_ITEMS) {
        await db.galleryItem.create({
          data: {
            url: it.url,
            category: it.category,
            titleEs: it.titleEs,
            titleEn: it.titleEn,
            order: it.order,
            active: it.active,
            venueEs: it.venueEs || "",
            venueEn: it.venueEn || "",
            year: it.year || "2026",
            attendance: it.attendance || "",
            sound: it.sound || "",
            lighting: it.lighting || "",
            video: it.video || "",
            fx: it.fx || "",
            rigging: it.rigging || "",
          },
        }).catch(() => {});
      }
      const items = await getAdminGallery();
      return NextResponse.json({ success: true, items });
    }

    const url = typeof body?.url === "string" ? body.url.trim() : "";
    const titleEs = typeof body?.titleEs === "string" ? body.titleEs.trim() : "";
    const titleEn = typeof body?.titleEn === "string" ? body.titleEn.trim() : titleEs;
    const category = typeof body?.category === "string" ? body.category.trim() : "bodas";
    const order = typeof body?.order === "number" ? body.order : 0;
    const active = body?.active !== false;

    if (!url) {
      return NextResponse.json({ error: "La URL o archivo de la foto es obligatorio." }, { status: 400 });
    }
    if (!titleEs) {
      return NextResponse.json({ error: "El título de la foto es obligatorio." }, { status: 400 });
    }

    // Ficha técnica
    const venueEs = typeof body?.venueEs === "string" ? body.venueEs.trim() : "";
    const venueEn = typeof body?.venueEn === "string" ? body.venueEn.trim() : venueEs;
    const year = typeof body?.year === "string" ? body.year.trim() : "2026";
    const attendance = typeof body?.attendance === "string" ? body.attendance.trim() : "";
    const sound = typeof body?.sound === "string" ? body.sound.trim() : "";
    const lighting = typeof body?.lighting === "string" ? body.lighting.trim() : "";
    const video = typeof body?.video === "string" ? body.video.trim() : "";
    const fx = typeof body?.fx === "string" ? body.fx.trim() : "";
    const rigging = typeof body?.rigging === "string" ? body.rigging.trim() : "";

    let created;
    try {
      created = await db.galleryItem.create({
        data: {
          url,
          category,
          titleEs,
          titleEn,
          order,
          active,
          venueEs,
          venueEn,
          year,
          attendance,
          sound,
          lighting,
          video,
          fx,
          rigging,
        },
      });
    } catch (createErr: any) {
      console.warn("Error en create con ficha técnica, reintentando con campos básicos:", createErr?.message);
      created = await db.galleryItem.create({
        data: {
          url,
          category,
          titleEs,
          titleEn,
          order,
          active,
        },
      });
    }

    return NextResponse.json({ success: true, item: created });
  } catch (e: any) {
    console.error("POST /api/interno/gallery error:", e);
    return NextResponse.json({ error: e?.message || "Error al guardar foto en galería" }, { status: 500 });
  }
}

/** PUT: Actualizar una foto existente o toggle de visibilidad */
export async function PUT(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }

  try {
    await ensureGalleryColumns();
    const body = await req.json();
    const id = body?.id;

    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "ID de foto no especificado" }, { status: 400 });
    }

    const dataToUpdate: any = {};
    if (typeof body.url === "string") dataToUpdate.url = body.url.trim();
    if (typeof body.titleEs === "string") dataToUpdate.titleEs = body.titleEs.trim();
    if (typeof body.titleEn === "string") dataToUpdate.titleEn = body.titleEn.trim();
    if (typeof body.category === "string") dataToUpdate.category = body.category.trim();
    if (typeof body.order === "number") dataToUpdate.order = body.order;
    if (typeof body.active === "boolean") dataToUpdate.active = body.active;

    // Ficha técnica
    if (typeof body.venueEs === "string") dataToUpdate.venueEs = body.venueEs.trim();
    if (typeof body.venueEn === "string") dataToUpdate.venueEn = body.venueEn.trim();
    if (typeof body.year === "string") dataToUpdate.year = body.year.trim();
    if (typeof body.attendance === "string") dataToUpdate.attendance = body.attendance.trim();
    if (typeof body.sound === "string") dataToUpdate.sound = body.sound.trim();
    if (typeof body.lighting === "string") dataToUpdate.lighting = body.lighting.trim();
    if (typeof body.video === "string") dataToUpdate.video = body.video.trim();
    if (typeof body.fx === "string") dataToUpdate.fx = body.fx.trim();
    if (typeof body.rigging === "string") dataToUpdate.rigging = body.rigging.trim();

    const basicPayload: any = {
      url: dataToUpdate.url || "/images/gallery/portafolio_p1_0.jpg",
      category: dataToUpdate.category || "bodas",
      titleEs: dataToUpdate.titleEs || "Evento",
      titleEn: dataToUpdate.titleEn || "Event",
      order: dataToUpdate.order ?? 0,
      active: dataToUpdate.active ?? true,
    };

    let updated;
    try {
      updated = await db.galleryItem.update({
        where: { id },
        data: dataToUpdate,
      });
    } catch (updateErr: any) {
      console.warn("Error en update completo, reintentando upsert o campos básicos:", updateErr?.message);
      // Si el id no existía físicamente en BD (por ejemplo foto de seed), lo creamos
      const exists = await db.galleryItem.findUnique({ where: { id } }).catch(() => null);
      if (!exists) {
        try {
          updated = await db.galleryItem.create({
            data: {
              id,
              ...dataToUpdate,
              ...basicPayload,
            },
          });
        } catch {
          updated = await db.galleryItem.create({
            data: {
              id,
              ...basicPayload,
            },
          });
        }
      } else {
        // Actualizar solo campos base
        const basicData: any = {};
        if (dataToUpdate.url !== undefined) basicData.url = dataToUpdate.url;
        if (dataToUpdate.titleEs !== undefined) basicData.titleEs = dataToUpdate.titleEs;
        if (dataToUpdate.titleEn !== undefined) basicData.titleEn = dataToUpdate.titleEn;
        if (dataToUpdate.category !== undefined) basicData.category = dataToUpdate.category;
        if (dataToUpdate.order !== undefined) basicData.order = dataToUpdate.order;
        if (dataToUpdate.active !== undefined) basicData.active = dataToUpdate.active;
        updated = await db.galleryItem.update({
          where: { id },
          data: basicData,
        });
      }
    }

    return NextResponse.json({ success: true, item: updated });
  } catch (e: any) {
    console.error("PUT /api/interno/gallery error:", e);
    return NextResponse.json({ error: e?.message || "Error al actualizar la foto" }, { status: 500 });
  }
}

/** DELETE: Eliminar una foto de la galería */
export async function DELETE(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "ID no proporcionado" }, { status: 400 });
    }

    await db.galleryItem.delete({
      where: { id },
    });

    return NextResponse.json({ success: true, deletedId: id });
  } catch (e: any) {
    console.error("DELETE /api/interno/gallery error:", e);
    return NextResponse.json({ error: "Error al eliminar la foto" }, { status: 500 });
  }
}
