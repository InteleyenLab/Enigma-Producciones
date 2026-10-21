// API del CRM Profesional (Inspiración EspoCRM):
// Gestiona movimiento entre etapas del pipeline, bitácora de interacciones y recordatorios comerciales.
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";
import { getUserProfileByUsername } from "@/lib/interno-users";
import {
  loadCrmRecordsMap,
  saveCrmRecordsMap,
  getDefaultCrmRecord,
  type CrmStageKey,
  type CrmInteraction,
  type CrmReminder,
} from "@/lib/crm-service";
import { bogotaNowLong } from "@/lib/quote";
import { recordNewQuoteVersion } from "@/lib/quote-versions";

export const dynamic = "force-dynamic";

const VALID_STAGES = new Set<CrmStageKey>([
  "prospecto",
  "borrador",
  "enviada",
  "aprobada",
  "rechazada",
]);

export async function GET(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const map = await loadCrmRecordsMap();
  return NextResponse.json({ ok: true, records: map });
}

export async function POST(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }

  try {
    const profile = await getUserProfileByUsername(username);
    const body = await req.json();
    const action = body?.action;
    const map = await loadCrmRecordsMap();

    // 1. Mover una cotización o cliente de etapa en el Pipeline
    if (action === "move_stage") {
      const itemType = body?.itemType; // "quote" | "client"
      const targetStage = body?.stage as CrmStageKey;
      if (!VALID_STAGES.has(targetStage)) {
        return NextResponse.json({ error: "Etapa inválida" }, { status: 400 });
      }

      if (itemType === "quote" && body?.quoteId) {
        const quoteStatus = targetStage === "prospecto" ? "borrador" : targetStage;
        const existingQuote = await db.quote.findUnique({ where: { id: String(body.quoteId) } });
        if (!existingQuote) {
          return NextResponse.json({ error: "Cotización no encontrada" }, { status: 404 });
        }
        const updatedQuote = await db.quote.update({
          where: { id: existingQuote.id },
          data: { status: quoteStatus },
        });

        await recordNewQuoteVersion({
          quoteId: existingQuote.id,
          previousQuote: existingQuote,
          updatedQuote,
          authorUsername: profile.user.username,
          authorName: profile.user.displayName,
          authorRole: profile.role.name,
          actionType: "estado",
        });

        // También registrar en la bitácora del cliente si existe
        const client = await db.client.findFirst({
          where: { OR: [{ code: existingQuote.clientCode }, { name: existingQuote.clientName }] },
        });
        if (client) {
          const rec = map[client.id] || getDefaultCrmRecord(client);
          rec.stage = targetStage;
          rec.interactions = [
            {
              id: `int_${Date.now()}`,
              type: "etapa",
              summary: `Cotización #${existingQuote.number} movida a etapa «${targetStage.toUpperCase()}»`,
              authorName: profile.user.displayName,
              createdAtIso: new Date().toISOString(),
              createdAtLabel: bogotaNowLong(),
            },
            ...(rec.interactions || []),
          ];
          rec.updatedAtIso = new Date().toISOString();
          map[client.id] = rec;
          await saveCrmRecordsMap(map);
        }

        return NextResponse.json({ ok: true, quote: updatedQuote, records: map });
      }

      if (body?.clientId) {
        const clientId = String(body.clientId);
        const client = await db.client.findUnique({ where: { id: clientId } });
        if (!client) {
          return NextResponse.json({ error: "Cliente no encontrado" }, { status: 404 });
        }
        const rec = map[clientId] || getDefaultCrmRecord(client);
        const prevStage = rec.stage;
        rec.stage = targetStage;
        if (prevStage !== targetStage) {
          rec.interactions = [
            {
              id: `int_${Date.now()}`,
              type: "etapa",
              summary: `Etapa de negociación cambiada: ${prevStage.toUpperCase()} → ${targetStage.toUpperCase()}`,
              authorName: profile.user.displayName,
              createdAtIso: new Date().toISOString(),
              createdAtLabel: bogotaNowLong(),
            },
            ...(rec.interactions || []),
          ];
        }
        rec.updatedAtIso = new Date().toISOString();
        map[clientId] = rec;
        await saveCrmRecordsMap(map);
        return NextResponse.json({ ok: true, record: rec, records: map });
      }
    }

    // 2. Registrar interacción con el cliente (Llamada, WhatsApp, Reunión, Nota)
    if (action === "add_interaction") {
      const clientId = String(body?.clientId || "");
      const summary = String(body?.summary || "").trim();
      const type = (body?.type || "nota") as CrmInteraction["type"];
      if (!clientId || !summary) {
        return NextResponse.json(
          { error: "Cliente y detalle de interacción son obligatorios." },
          { status: 400 }
        );
      }

      const client = await db.client.findUnique({ where: { id: clientId } });
      const rec =
        map[clientId] ||
        getDefaultCrmRecord({ id: clientId, code: client?.code || "CL-0000" });

      const newInteraction: CrmInteraction = {
        id: `int_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        type,
        summary: summary.slice(0, 1000),
        authorName: profile.user.displayName,
        createdAtIso: new Date().toISOString(),
        createdAtLabel: bogotaNowLong(),
      };

      rec.interactions = [newInteraction, ...(rec.interactions || [])];
      rec.updatedAtIso = new Date().toISOString();
      map[clientId] = rec;
      await saveCrmRecordsMap(map);
      return NextResponse.json({ ok: true, record: rec, records: map });
    }

    // 3. Crear un recordatorio comercial de seguimiento
    if (action === "add_reminder") {
      const clientId = String(body?.clientId || "");
      const title = String(body?.title || "").trim();
      const dueDateIso = String(body?.dueDateIso || "").trim();
      const dueTime = String(body?.dueTime || "09:00").trim();
      if (!clientId || !title || !dueDateIso) {
        return NextResponse.json(
          { error: "Título y fecha del recordatorio son obligatorios." },
          { status: 400 }
        );
      }

      const client = await db.client.findUnique({ where: { id: clientId } });
      const rec =
        map[clientId] ||
        getDefaultCrmRecord({ id: clientId, code: client?.code || "CL-0000" });

      const reminder: CrmReminder = {
        id: `rem_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        clientId,
        clientName: client?.name || String(body?.clientName || "Cliente"),
        title: title.slice(0, 240),
        dueDateIso,
        dueTime,
        completed: false,
        assignedTo: profile.user.displayName,
        createdAtIso: new Date().toISOString(),
      };

      rec.reminders = [reminder, ...(rec.reminders || [])];
      rec.updatedAtIso = new Date().toISOString();
      map[clientId] = rec;
      await saveCrmRecordsMap(map);
      return NextResponse.json({ ok: true, record: rec, records: map });
    }

    // 4. Completar / alternar estado de un recordatorio
    if (action === "toggle_reminder") {
      const clientId = String(body?.clientId || "");
      const reminderId = String(body?.reminderId || "");
      const rec = map[clientId];
      if (!rec) {
        return NextResponse.json({ error: "Registro no encontrado" }, { status: 404 });
      }
      rec.reminders = (rec.reminders || []).map((r) =>
        r.id === reminderId ? { ...r, completed: !r.completed } : r
      );
      rec.updatedAtIso = new Date().toISOString();
      map[clientId] = rec;
      await saveCrmRecordsMap(map);
      return NextResponse.json({ ok: true, record: rec, records: map });
    }

    // 5. Actualizar notas o valor estimado del cliente en el CRM
    if (action === "update_client_crm") {
      const clientId = String(body?.clientId || "");
      if (!clientId) {
        return NextResponse.json({ error: "ID de cliente requerido" }, { status: 400 });
      }
      const client = await db.client.findUnique({ where: { id: clientId } });
      const rec =
        map[clientId] ||
        getDefaultCrmRecord({ id: clientId, code: client?.code || "CL-0000" });

      if (typeof body.notes === "string") rec.notes = body.notes.slice(0, 3000);
      if (body.estimatedValueCop !== undefined) {
        rec.estimatedValueCop = Math.max(0, Number(body.estimatedValueCop) || 0);
      }
      if (body.stage && VALID_STAGES.has(body.stage)) {
        rec.stage = body.stage;
      }
      rec.updatedAtIso = new Date().toISOString();
      map[clientId] = rec;
      await saveCrmRecordsMap(map);
      return NextResponse.json({ ok: true, record: rec, records: map });
    }

    return NextResponse.json({ error: "Acción inválida" }, { status: 400 });
  } catch (e) {
    console.error("POST /api/interno/crm", e);
    return NextResponse.json({ error: "Error procesando operación CRM" }, { status: 500 });
  }
}
