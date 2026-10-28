import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";
import { resolveUserWithRole } from "@/lib/interno-users";
import { formatClientName, generateClientCode } from "@/lib/client-utils";

export async function GET(req: NextRequest) {
  if (!(await apiSession(req))) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") || "").trim();

  try {
    if (!q) {
      const clients = await db.client.findMany({
        orderBy: { updatedAt: "desc" },
        take: 20,
      });
      return NextResponse.json({ clients });
    }

    const clients = await db.client.findMany({
      where: {
        OR: [
          { name: { contains: q } },
          { code: { contains: q } },
          { phone: { contains: q } },
          { email: { contains: q } },
        ],
      },
      orderBy: { updatedAt: "desc" },
      take: 10,
    });

    return NextResponse.json({ clients });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Error al buscar clientes" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }

  const { role } = await resolveUserWithRole(username);
  if (!role.permissions.canManageCrm && !role.permissions.canCreateQuotes) {
    return NextResponse.json(
      { error: "No tienes permiso para registrar clientes en el directorio." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const rawName = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const email = String(body.email || "").trim();
    let code = String(body.code || "").trim();

    if (!rawName) {
      return NextResponse.json({ error: "El nombre del cliente es obligatorio" }, { status: 400 });
    }

    const name = formatClientName(rawName);

    // Si ya existe por nombre o código, actualizar
    let existing = await db.client.findFirst({
      where: {
        OR: [
          ...(code ? [{ code }] : []),
          { name },
        ],
      },
    });

    if (existing) {
      const updated = await db.client.update({
        where: { id: existing.id },
        data: {
          name,
          phone: phone || existing.phone,
          email: email || existing.email,
        },
      });
      return NextResponse.json({ client: updated });
    }

    // Generar nuevo código consecutivo si no viene
    if (!code) {
      const count = await db.client.count();
      code = generateClientCode(count + 1);
    }

    const created = await db.client.create({
      data: {
        code,
        name,
        phone,
        email,
      },
    });

    return NextResponse.json({ ok: true, client: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Error al guardar cliente" }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }

  const { role } = await resolveUserWithRole(username);
  if (!role.permissions.canManageCrm && !role.permissions.canCreateQuotes) {
    return NextResponse.json(
      { error: "No tienes permiso para modificar clientes." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const id = String(body.id || "").trim();
    const rawName = String(body.name || "").trim();
    const phone = String(body.phone || "").trim();
    const email = String(body.email || "").trim();
    const code = String(body.code || "").trim();

    if (!id) {
      return NextResponse.json({ error: "El ID del cliente es obligatorio" }, { status: 400 });
    }
    if (!rawName) {
      return NextResponse.json({ error: "El nombre del cliente no puede estar vacío" }, { status: 400 });
    }

    const name = formatClientName(rawName);

    const updated = await db.client.update({
      where: { id },
      data: {
        name,
        phone,
        email,
        ...(code ? { code } : {}),
      },
    });

    // Opcional: Si el código o nombre cambió, actualizar las cotizaciones asociadas
    if (code || name) {
      await db.quote.updateMany({
        where: { clientCode: updated.code },
        data: {
          clientName: name,
          ...(phone ? { clientPhone: phone } : {}),
          ...(email ? { clientEmail: email } : {}),
        },
      }).catch(() => {});
    }

    return NextResponse.json({ ok: true, client: updated });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Error al actualizar cliente" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }

  const { role } = await resolveUserWithRole(username);
  if (!role.permissions.canManageCrm && !role.permissions.canDeleteQuotes) {
    return NextResponse.json(
      { error: "No tienes permiso para eliminar clientes del directorio." },
      { status: 403 }
    );
  }

  try {
    let id = "";
    try {
      const { searchParams } = new URL(req.url);
      id = (searchParams.get("id") || "").trim();
    } catch {}

    if (!id) {
      try {
        const body = await req.json().catch(() => ({}));
        id = (body?.id || "").trim();
      } catch {}
    }

    if (!id) {
      return NextResponse.json({ error: "ID de cliente no proporcionado" }, { status: 400 });
    }

    // Desasociar o mantener seguro el historial de cotizaciones
    await db.client.delete({
      where: { id },
    });

    return NextResponse.json({ ok: true, message: "Cliente eliminado correctamente" });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Error al eliminar cliente" }, { status: 500 });
  }
}
