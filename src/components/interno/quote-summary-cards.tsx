"use client";

import Link from "next/link";
import {
  User,
  Calendar,
  MapPin,
  ExternalLink,
  MessageCircle,
} from "lucide-react";
import { withInternalSession } from "@/lib/interno-client";

interface QuoteSummaryCardsProps {
  quote: {
    clientCode: string;
    clientName: string;
    clientPhone?: string | null;
    clientEmail?: string | null;
    eventType?: string | null;
    eventDate: string;
    venue: string;
    issueDate: string;
    dueDate?: string | null;
  };
  sessionToken?: string | null;
}

export function QuoteSummaryCards({ quote, sessionToken }: QuoteSummaryCardsProps) {
  const cleanPhone = (quote.clientPhone || "").replace(/[^\d+]/g, "");
  const waLink = cleanPhone
    ? `https://wa.me/${cleanPhone.replace("+", "")}?text=${encodeURIComponent(
        `Hola ${quote.clientName}, te escribimos de ENIGMA Producciones respecto a tu propuesta para el evento en Cartagena.`
      )}`
    : null;

  return (
    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* ─── Tarjeta 1: Información del Cliente ─── */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-5 shadow-2xs">
        <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-[var(--text-muted)]" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Información del Cliente
            </h2>
          </div>
          {quote.clientCode && (
            <span className="font-mono text-xs font-semibold text-[var(--text-main)] bg-[var(--surface-bg)] border border-[var(--border-subtle)] px-2 py-0.5 rounded-md">
              {quote.clientCode}
            </span>
          )}
        </div>

        <div className="space-y-3">
          <div>
            <span className="text-[11px] font-medium text-[var(--text-muted)]">Nombre completo</span>
            <p className="text-base font-bold text-[var(--text-main)] leading-snug">
              {quote.clientName}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            {/* Teléfono y WhatsApp */}
            <div>
              <span className="text-[11px] font-medium text-[var(--text-muted)]">Teléfono / WhatsApp</span>
              {quote.clientPhone ? (
                <div className="mt-0.5 flex items-center gap-2">
                  <a
                    href={`tel:${cleanPhone}`}
                    className="text-xs font-medium text-[var(--text-main)] hover:underline"
                  >
                    {quote.clientPhone}
                  </a>
                  {waLink && (
                    <a
                      href={waLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 hover:text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-800/40 transition"
                      title="Chatear por WhatsApp"
                    >
                      <MessageCircle className="h-3 w-3" />
                      <span>Chat</span>
                    </a>
                  )}
                </div>
              ) : (
                <p className="text-xs text-[var(--text-muted)] italic">No registrado</p>
              )}
            </div>

            {/* Correo Electrónico */}
            <div>
              <span className="text-[11px] font-medium text-[var(--text-muted)]">Correo Electrónico</span>
              {quote.clientEmail ? (
                <a
                  href={`mailto:${quote.clientEmail}`}
                  className="mt-0.5 block truncate text-xs font-medium text-[var(--text-main)] hover:underline"
                  title={quote.clientEmail}
                >
                  {quote.clientEmail}
                </a>
              ) : (
                <p className="text-xs text-[var(--text-muted)] italic">No registrado</p>
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <Link
              href={withInternalSession(`/interno/dashboard?tab=cotizaciones`, sessionToken)}
              className="text-[11px] text-[var(--primary,#2563eb)] hover:underline inline-flex items-center gap-1 font-medium"
            >
              <span>Ver historial de propuestas</span>
              <ExternalLink className="h-3 w-3" />
            </Link>
            <span className="text-[11px] text-[var(--text-muted)]">
              Directorio ENIGMA
            </span>
          </div>
        </div>
      </div>

      {/* ─── Tarjeta 2: Fechas & Locación ─── */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-5 shadow-2xs">
        <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[var(--text-muted)]" />
            <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
              Evento & Calendario
            </h2>
          </div>
          {quote.eventType && (
            <span className="text-xs font-semibold text-[var(--text-main)] bg-[var(--surface-bg)] border border-[var(--border-subtle)] px-2.5 py-0.5 rounded-md">
              {quote.eventType}
            </span>
          )}
        </div>

        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <span className="text-[11px] font-medium text-[var(--text-muted)]">Fecha del evento</span>
              <p className="text-sm font-bold text-[var(--text-main)] leading-snug mt-0.5">
                {quote.eventDate || "Por definir"}
              </p>
            </div>

            <div>
              <span className="text-[11px] font-medium text-[var(--text-muted)]">Lugar / Locación</span>
              <p className="text-sm font-semibold text-[var(--text-main)] leading-snug mt-0.5 truncate" title={quote.venue}>
                {quote.venue || "Cartagena de Indias"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div>
              <span className="text-[11px] font-medium text-[var(--text-muted)]">Expedición (Bogotá)</span>
              <p className="text-xs text-[var(--text-main)] font-mono mt-0.5">
                {quote.issueDate || "—"}
              </p>
            </div>

            <div>
              <span className="text-[11px] font-medium text-[var(--text-muted)]">Vencimiento oferta</span>
              <p className="text-xs text-[var(--text-main)] font-mono mt-0.5">
                {quote.dueDate || "15 días hábiles"}
              </p>
            </div>
          </div>

          <div className="pt-2 border-t border-[var(--border-subtle)] flex items-center justify-between text-xs">
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
              <MapPin className="h-3 w-3 text-[var(--text-muted)]" />
              <span>Cartagena de Indias, Colombia</span>
            </div>
            <span className="text-[11px] text-[var(--text-muted)]">
              Producción Oficial
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
