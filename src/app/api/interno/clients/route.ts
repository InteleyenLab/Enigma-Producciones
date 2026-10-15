import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";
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
  if (!(await apiSession(req))) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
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

    return NextResponse.json({ client: created }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message || "Error al guardar cliente" }, { status: 500 });
  }
}
