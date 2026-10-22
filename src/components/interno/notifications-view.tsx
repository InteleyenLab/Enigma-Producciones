"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Bell,
  Clock,
  CheckCircle2,
  ArrowRight,
  CheckCheck,
  CalendarClock,
} from "lucide-react";
import { withInternalSession } from "@/lib/interno-client";
import { quoteNumberLabel } from "@/lib/quote";
import { formatClientName } from "@/lib/client-utils";
import type { CrmReminder } from "@/lib/crm-service";

interface NotificationItem {
  id: string;
  type: "urgente" | "aprobada" | "cliente" | "sistema";
  title: string;
  description: string;
  date: string;
  href: string;
  actionText: string;
}

export function NotificationsView({
  quotes,
  clients,
  crmReminders = [],
  activeInventoryCount = 0,
  sessionToken,
}: {
  quotes: Array<{
    id: string;
    number: number;
    clientName: string;
    dueDate?: string | null;
    status: string;
    createdAt: string;
  }>;
  clients: Array<{
    id: string;
    code: string;
    name: string;
  }>;
  crmReminders?: CrmReminder[];
  activeInventoryCount?: number;
  sessionToken?: string;
}) {
  const [filter, setFilter] = useState<
    "todas" | "urgente" | "cotizaciones" | "sistema"
  >("todas");
  const [readIds, setReadIds] = useState<Set<string>>(new Set());

  const notifications: NotificationItem[] = useMemo(() => {
    const list: NotificationItem[] = [];
    const now = new Date();

    // 1. Recordatorios comerciales agendados en el CRM
    for (const rem of crmReminders) {
      list.push({
        id: `crm-rem-${rem.id}`,
        type: "urgente",
        title: `Recordatorio CRM · ${formatClientName(rem.clientName)}: ${rem.title}`,
        description: `Seguimiento comercial programado para el ${rem.dueDateIso}${
          rem.dueTime ? ` a las ${rem.dueTime}` : ""
        }.`,
        date: `${rem.dueDateIso} ${rem.dueTime || ""}`.trim(),
        href: "/interno/crm",
        actionText: "Abrir Pipeline CRM",
      });
    }

    // 2. Cotizaciones próximas a vencer (urgentes)
    quotes.forEach((q) => {
      if (q.status === "enviada" || q.status === "borrador") {
        if (q.dueDate) {
          const due = new Date(q.dueDate);
          const diffDays = Math.ceil(
            (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
          );
          if (diffDays <= 7 && diffDays >= 0) {
            list.push({
              id: `due-${q.id}`,
              type: "urgente",
              title: `Cotización ${quoteNumberLabel(q.number)} próxima a vencer`,
              description: `A la propuesta de ${formatClientName(
                q.clientName
              )} le quedan ${diffDays} días de vigencia comercial.`,
              date: "Vence pronto",
              href: `/interno/cotizaciones/${q.id}`,
              actionText: "Ver cotización",
            });
          }
        }
      }
    });

    // 3. Cotizaciones aprobadas (éxitos recientes)
    quotes
      .filter((q) => q.status === "aprobada")
      .slice(0, 5)
      .forEach((q) => {
        list.push({
          id: `appr-${q.id}`,
          type: "aprobada",
          title: `Evento aprobado: ${formatClientName(q.clientName)}`,
          description: `Cotización ${quoteNumberLabel(
            q.number
          )} confirmada por el cliente. Revisa la lista técnica de equipos para reserva.`,
          date: "Confirmado",
          href: `/interno/cotizaciones/${q.id}`,
          actionText: "Planificar producción",
        });
      });

    // 4. Estado del activador de flujo del Inventario 2026
    list.push({
      id: "inv-flow-status",
      type: "sistema",
      title: `Controlador de Flujo Inventario 2026: ${activeInventoryCount} equipos activos en Cotizador`,
      description:
        activeInventoryCount === 0
          ? "Por seguridad inicial, los 219 equipos de ENIGMA_Inventario_2026 están desactivados en el cotizador. Activa con el switch los que desees habilitar."
          : `Actualmente tienes ${activeInventoryCount} referencias habilitadas con el switch para aparecer en el Cotizador.`,
      date: "Inventario 2026",
      href: "/interno/inventario",
      actionText: "Gestionar switches de inventario",
    });

    // 5. Clientes recientes
    if (clients.length > 0) {
      list.push({
        id: "clients-registered",
        type: "cliente",
        title: `${clients.length} clientes en el directorio activo`,
        description:
          "Base de prospectos y clientes recurrentes listos para segmentar por Año, Mes, Semana y Día.",
        date: "Directorio",
        href: "/interno/dashboard?tab=clientes",
        actionText: "Ver clientes",
      });
    }

    return list;
  }, [quotes, clients, crmReminders, activeInventoryCount]);

  const filtered = useMemo(() => {
    if (filter === "todas") return notifications;
    if (filter === "urgente")
      return notifications.filter((n) => n.type === "urgente");
    if (filter === "cotizaciones")
      return notifications.filter(
        (n) => n.type === "aprobada" || n.type === "urgente"
      );
    if (filter === "sistema")
      return notifications.filter(
        (n) => n.type === "sistema" || n.type === "cliente"
      );
    return notifications;
  }, [notifications, filter]);

  const markAllRead = () => {
    setReadIds(new Set(notifications.map((n) => n.id)));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 shadow-2xs">
        <div className="flex flex-wrap items-center gap-2">
          {(
            [
              { id: "todas", label: "Todas" },
              { id: "urgente", label: "Recordatorios CRM & Urgentes" },
              { id: "cotizaciones", label: "Cotizaciones" },
              { id: "sistema", label: "Sistema e Inventario 2026" },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setFilter(t.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-bold transition cursor-pointer ${
                filter === t.id
                  ? "bg-[var(--primary,#1d4ed8)] text-white shadow-xs"
                  : "bg-[var(--surface-bg)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-main)]"
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={markAllRead}
          className="flex items-center gap-1.5 text-xs font-bold text-[var(--primary,#1d4ed8)] hover:underline cursor-pointer shrink-0"
        >
          <CheckCheck className="h-4 w-4" />
          <span>Marcar todas como leídas</span>
        </button>
      </div>

      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--card)] p-12 text-center text-xs text-[var(--text-muted)]">
            No hay notificaciones en este filtro en este momento.
          </div>
        ) : (
          filtered.map((item) => {
            const isRead = readIds.has(item.id);
            return (
              <div
                key={item.id}
                className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border p-4 transition shadow-2xs ${
                  isRead
                    ? "border-[var(--border-subtle)] bg-[var(--card)] opacity-70"
                    : "border-blue-500/30 bg-[var(--card)] hover:border-blue-500/60"
                }`}
              >
                <div className="flex items-start gap-3.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      item.type === "urgente"
                        ? "bg-amber-500/12 text-amber-700 dark:text-amber-300 border border-amber-500/30"
                        : item.type === "aprobada"
                        ? "bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                        : "bg-blue-500/12 text-[var(--primary,#1d4ed8)] border border-blue-500/30"
                    }`}
                  >
                    {item.id.startsWith("crm-rem-") ? (
                      <CalendarClock className="h-5 w-5" />
                    ) : item.type === "urgente" ? (
                      <Clock className="h-5 w-5" />
                    ) : item.type === "aprobada" ? (
                      <CheckCircle2 className="h-5 w-5" />
                    ) : (
                      <Bell className="h-5 w-5" />
                    )}
                  </div>

                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-bold text-xs text-[var(--text-main)]">
                        {item.title}
                      </h3>
                      <span className="rounded-full bg-[var(--surface-bg)] border border-[var(--border-subtle)] px-2 py-0.5 text-[10px] font-bold text-[var(--text-muted)]">
                        {item.date}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-[var(--text-muted)] max-w-2xl leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <Link
                  href={withInternalSession(item.href, sessionToken)}
                  className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3.5 py-2 text-xs font-bold text-[var(--text-main)] hover:bg-[var(--card-hover)] transition cursor-pointer shrink-0"
                >
                  <span>{item.actionText}</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
