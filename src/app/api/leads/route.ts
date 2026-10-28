import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

// Rate limiting en memoria por IP (máx 5 leads cada 10 minutos por IP)
const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const ipSubmissions = new Map<string, { count: number; expiresAt: number; lastSubmissionHash?: string }>();

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) return forwarded.split(",")[0].trim();
  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();
  return "local";
}

function checkRateLimit(ip: string, submissionHash: string): { allowed: boolean; retryAfter?: number } {
  const now = Date.now();
  const record = ipSubmissions.get(ip);

  // Limpiar registros expirados
  if (record && record.expiresAt < now) {
    ipSubmissions.delete(ip);
  }

  const current = ipSubmissions.get(ip);
  if (!current) {
    ipSubmissions.set(ip, {
      count: 1,
      expiresAt: now + RATE_LIMIT_WINDOW_MS,
      lastSubmissionHash: submissionHash,
    });
    return { allowed: true };
  }

  // Prevenir duplicado idéntico exacto en menos de 30 segundos
  if (current.lastSubmissionHash === submissionHash && current.expiresAt - now > RATE_LIMIT_WINDOW_MS - 30000) {
    return { allowed: false, retryAfter: 30 };
  }

  if (current.count >= MAX_REQUESTS_PER_WINDOW) {
    const retryAfter = Math.ceil((current.expiresAt - now) / 1000);
    return { allowed: false, retryAfter };
  }

  current.count += 1;
  current.lastSubmissionHash = submissionHash;
  return { allowed: true };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_DIGITS_REGEX = /\d/g;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json({ error: "bad_request" }, { status: 400 });
    }

    // 1. Detección de Bot mediante Honeypot
    // Si algún bot llena estos campos trampa ocultos, respondemos 200 ficticio sin persistir
    const honeypot = body?.fax || body?.website || body?.company_name_confirm || body?._hp;
    if (honeypot) {
      return NextResponse.json({ ok: true, lead: { id: "ok" } });
    }

    // 2. Control de Rate Limiting por IP
    const ip = getClientIp(req);
    const rawName = String(body.name || "").trim();
    const rawPhone = String(body.phone || "").trim();
    const rawEmail = body.email ? String(body.email).trim() : "";
    const rawMessage = body.message ? String(body.message).trim() : "";

    const submissionHash = `${ip}_${rawName}_${rawPhone}`;
    const rateCheck = checkRateLimit(ip, submissionHash);
    if (!rateCheck.allowed) {
      return NextResponse.json(
        {
          error: "Demasiadas solicitudes enviadas. Por favor espera unos minutos antes de volver a intentar.",
          retryAfter: rateCheck.retryAfter,
        },
        { status: 429 }
      );
    }

    // 3. Validación y Sanitización de Campos
    if (!rawName || rawName.length < 2) {
      return NextResponse.json({ error: "El nombre es obligatorio (mínimo 2 caracteres)." }, { status: 400 });
    }
    if (rawName.includes("http://") || rawName.includes("https://")) {
      return NextResponse.json({ error: "El nombre no puede contener enlaces." }, { status: 400 });
    }

    const digits = rawPhone.match(PHONE_DIGITS_REGEX) || [];
    if (digits.length < 7) {
      return NextResponse.json({ error: "El número telefónico debe contener al menos 7 dígitos válidos." }, { status: 400 });
    }

    if (rawEmail && (!EMAIL_REGEX.test(rawEmail) || rawEmail.length > 120)) {
      return NextResponse.json({ error: "El formato de correo electrónico no es válido." }, { status: 400 });
    }

    const lead = await db.lead.create({
      data: {
        name: rawName.slice(0, 120),
        phone: rawPhone.slice(0, 40),
        email: rawEmail ? rawEmail.slice(0, 120) : null,
        eventType: body.eventType ? String(body.eventType).slice(0, 40) : "otros",
        guests: body.guests ? Math.max(1, Number(body.guests) || 1) : null,
        eventDate: body.eventDate ? String(body.eventDate).slice(0, 80) : null,
        services: body.services ? String(body.services).slice(0, 1000) : "[]",
        package: body.package ? String(body.package).slice(0, 60) : null,
        message: rawMessage ? rawMessage.slice(0, 2000) : null,
        source: body.source === "contacto" ? "contacto" : "cotizador",
      },
    });

    return NextResponse.json({ ok: true, lead });
  } catch (e) {
    console.error("POST /api/leads", e);
    return NextResponse.json({ error: "server_error" }, { status: 500 });
  }
}
