import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";
import { resolveUserWithRole } from "@/lib/interno-users";
import { sanitizeQuoteDescription } from "@/lib/inventory-service";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user = await apiSession(req);
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { role } = await resolveUserWithRole(user);
  if (!role.permissions.canManageDatabase && !role.permissions.canAccessConfig) {
    return NextResponse.json(
      { error: "No tienes permisos para acceder al respaldo de la base de datos." },
      { status: 403 }
    );
  }

  try {
    const [quotes, clients, inventory, allSettingsRows] = await Promise.all([
      db.quote.findMany({ orderBy: [{ number: "desc" }] }),
      db.client.findMany({ orderBy: [{ updatedAt: "desc" }] }),
      db.inventoryItem.findMany({
        orderBy: [{ category: "asc" }, { order: "asc" }],
      }),
      db.appSetting.findMany(),
    ]);

    const settingsMap: Record<string, string> = {};
    for (const row of allSettingsRows) {
      settingsMap[row.key] = row.value;
    }

    return NextResponse.json({
      ok: true,
      quotes,
      clients,
      inventory,
      settings: settingsMap,
    });
  } catch (e) {
    console.error("GET /api/interno/cloud-sync", e);
    return NextResponse.json(
      { error: "Error leyendo base de datos" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  const user = await apiSession(req);
  if (!user) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  const { role } = await resolveUserWithRole(user);
  if (!role.permissions.canManageDatabase && !role.permissions.canAccessConfig) {
    return NextResponse.json(
      { error: "No tienes permisos para restaurar o sincronizar la base de datos." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json().catch(() => ({}));
    let restoredQuotes = 0;
    let restoredClients = 0;
    let restoredSettings = 0;

    // 1. Restaurar / sincronizar clientes desde Firestore hacia SQLite
    if (Array.isArray(body.clients)) {
      for (const c of body.clients) {
        if (!c?.id || !c?.code || !c?.name) continue;
        const existing = await db.client.findFirst({
          where: { OR: [{ id: String(c.id) }, { code: String(c.code) }] },
        });
        if (!existing) {
          await db.client.create({
            data: {
              id: String(c.id),
              code: String(c.code),
              name: String(c.name),
              phone: String(c.phone || ""),
              email: String(c.email || ""),
            },
          });
          restoredClients++;
        } else {
          await db.client.update({
            where: { id: existing.id },
            data: {
              name: String(c.name),
              phone: String(c.phone ?? existing.phone),
              email: String(c.email ?? existing.email),
            },
          });
        }
      }
    }

    // 2. Restaurar / sincronizar cotizaciones desde Firestore hacia SQLite (limpiando stock de descripciones)
    if (Array.isArray(body.quotes)) {
      for (const q of body.quotes) {
        if (!q?.id || !q?.number || !q?.clientName) continue;
        const num = Number(q.number);
        if (!Number.isFinite(num)) continue;

        const cleanItemsStr = (raw: unknown) => {
          try {
            const arr = typeof raw === "string" ? JSON.parse(raw) : raw;
            if (!Array.isArray(arr)) return "[]";
            return JSON.stringify(
              arr.map((it) => ({
                ...it,
                description: sanitizeQuoteDescription(it?.description),
              }))
            );
          } catch {
            return "[]";
          }
        };

        const existing = await db.quote.findFirst({
          where: { OR: [{ id: String(q.id) }, { number: num }] },
        });

        if (!existing) {
          await db.quote.create({
            data: {
              id: String(q.id),
              number: num,
              clientCode: String(q.clientCode || ""),
              clientName: String(q.clientName),
              clientPhone: q.clientPhone ? String(q.clientPhone) : null,
              clientEmail: q.clientEmail ? String(q.clientEmail) : null,
              eventType: q.eventType ? String(q.eventType) : "Otros",
              eventDate: String(q.eventDate || "Por definir"),
              venue: String(q.venue || "Cartagena"),
              issueDate: String(
                q.issueDate || new Date().toLocaleDateString("es-CO")
              ),
              dueDate: q.dueDate ? String(q.dueDate) : null,
              items: cleanItemsStr(q.items),
              extras: cleanItemsStr(q.extras),
              terms: q.terms ? String(q.terms) : null,
              notes: q.notes ? String(q.notes) : null,
              status: String(q.status || "borrador"),
              shareToken: q.shareToken
                ? String(q.shareToken)
                : String(q.token || q.id),
            },
          });
          restoredQuotes++;
        }
      }
    }

    // 3. Restaurar / sincronizar AppSettings si no existen localmente
    if (body.settings && typeof body.settings === "object") {
      for (const [key, val] of Object.entries(body.settings)) {
        if (typeof val === "string" && val.length > 0) {
          // No sobrescribir el flag de seed 2026 ni los usuarios locales si ya existen
          const existing = await db.appSetting.findUnique({ where: { key } });
          if (!existing) {
            await db.appSetting.create({
              data: { key, value: val },
            });
            restoredSettings++;
          }
        }
      }
    }

    return NextResponse.json({
      ok: true,
      restored: {
        quotes: restoredQuotes,
        clients: restoredClients,
        settings: restoredSettings,
      },
    });
  } catch (e) {
    console.error("POST /api/interno/cloud-sync", e);
    return NextResponse.json(
      { error: "Error sincronizando desde Firestore" },
      { status: 500 }
    );
  }
}
