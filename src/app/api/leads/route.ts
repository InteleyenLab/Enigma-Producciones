import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET() {
  try {
    const leads = await db.lead.findMany({
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ leads });
  } catch (e) {
    console.error("GET /api/leads", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, phone } = body ?? {};
    if (!name || !phone) {
      return NextResponse.json({ error: "missing_fields" }, { status: 400 });
    }
    const lead = await db.lead.create({
      data: {
        name: String(name).slice(0, 120),
        phone: String(phone).slice(0, 40),
        email: body.email ? String(body.email).slice(0, 120) : null,
        eventType: body.eventType ? String(body.eventType).slice(0, 40) : "otros",
        guests: body.guests ? Number(body.guests) : null,
        eventDate: body.eventDate ? String(body.eventDate).slice(0, 80) : null,
        services: body.services ? String(body.services).slice(0, 500) : "[]",
        package: body.package ? String(body.package).slice(0, 40) : null,
        message: body.message ? String(body.message).slice(0, 1000) : null,
        source: body.source === "contacto" ? "contacto" : "cotizador",
      },
    });
    return NextResponse.json({ lead });
  } catch (e) {
    console.error("POST /api/leads", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
