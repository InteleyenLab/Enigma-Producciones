"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import {
  Search,
  User,
  Phone,
  Mail,
  Plus,
  Calendar,
  RotateCcw,
  FileText,
  Kanban,
} from "lucide-react";
import { withInternalSession } from "@/lib/interno-client";
import type { QuoteRow } from "@/components/interno/quote-row";
import { cop, parseItems, quoteTotals, quoteNumberLabel } from "@/lib/quote";
import {
  DEFAULT_CHRONO_FILTER,
  MONTHS_ES,
  WEEKS_OF_MONTH,
  extractAvailableYears,
  matchesChronologicalFilter,
  type ChronologicalFilter,
} from "@/lib/date-filters";

export interface ClientEntry {
  id: string;
  code: string;
  name: string;
  phone: string;
  email: string;
  createdAt: string;
  _count?: { quotes?: number };
}

export function ClientsTable({
  clients,
  quotes = [],
  ivaRate = 19,
  sessionToken,
}: {
  clients: ClientEntry[];
  quotes?: QuoteRow[];
  ivaRate?: number;
  sessionToken?: string;
}) {
  const [search, setSearch] = useState("");
  const [chrono, setChrono] = useState<ChronologicalFilter>(DEFAULT_CHRONO_FILTER);

  const availableYears = useMemo(() => {
    const dates: string[] = [
      ...clients.map((c) => c.createdAt),
      ...quotes.map((q) => q.createdAt),
    ];
    return extractAvailableYears(dates);
  }, [clients, quotes]);

  const hasChronoFilter =
    chrono.year !== "all" ||
    chrono.month !== "all" ||
    chrono.week !== "all" ||
    Boolean(chrono.day);

  // Agrupar cotizaciones por cliente y aplicar el filtro cronológico (Año, Mes, Semana, Día)
  const enrichedClients = useMemo(() => {
    return clients
      .map((cl) => {
        const clientQuotes = quotes.filter(
          (q) =>
            (q.clientCode && q.clientCode === cl.code) ||
            q.clientName.trim().toLowerCase() === cl.name.trim().toLowerCase()
        );

        const matchingQuotes = clientQuotes.filter((q) =>
          matchesChronologicalFilter(q.createdAt, chrono)
        );

        const clientCreatedMatches = matchesChronologicalFilter(
          cl.createdAt,
          chrono
        );

        const totalCop = matchingQuotes.reduce((sum, q) => {
          return (
            sum +
            quoteTotals(parseItems(q.items), ivaRate).total +
            quoteTotals(parseItems(q.extras), ivaRate).total
          );
        }, 0);

        return {
          ...cl,
          allQuotesCount: clientQuotes.length,
          matchingQuotes,
          totalCop,
          passesChrono: hasChronoFilter
            ? matchingQuotes.length > 0 || clientCreatedMatches
            : true,
        };
      })
      .filter((cl) => {
        if (!cl.passesChrono) return false;
        const q = search.toLowerCase().trim();
        if (!q) return true;
        return (
          cl.name.toLowerCase().includes(q) ||
          cl.code.toLowerCase().includes(q) ||
          cl.phone.toLowerCase().includes(q) ||
          cl.email.toLowerCase().includes(q) ||
          cl.matchingQuotes.some((qt) => String(qt.number).includes(q))
        );
      });
  }, [clients, quotes, chrono, hasChronoFilter, ivaRate, search]);

  return (
    <div className="space-y-4">
      {/* Motor de Búsqueda y Segmentación Cronológica (Año, Mes, Semana y Día) */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 shadow-2xs space-y-3">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]"
              aria-hidden
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por cliente, código CL-XXXX, WhatsApp, correo o # cotización..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] py-2 pl-10 pr-4 text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--primary,#1d4ed8)] transition"
            />
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={withInternalSession("/interno/crm", sessionToken)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] hover:bg-[var(--card-hover)] px-3.5 py-2 text-xs font-bold text-[var(--text-main)] transition"
            >
              <Kanban className="h-3.5 w-3.5 text-[var(--primary,#1d4ed8)]" />
              <span>Abrir Pipeline CRM</span>
            </Link>
          </div>
        </div>

        {/* Barra de Segmentación Cronológica: Año · Mes · Semana · Día */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mr-1">
            <Calendar className="h-3.5 w-3.5 text-[var(--primary,#1d4ed8)]" />
            Segmentación Cronológica:
          </span>

          {/* Año */}
          <select
            value={chrono.year}
            onChange={(e) =>
              setChrono((prev) => ({ ...prev, year: e.target.value, day: "" }))
            }
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] outline-none"
            aria-label="Filtrar por Año"
          >
            <option value="all">Año: Todos</option>
            {availableYears.map((y) => (
              <option key={y} value={y}>
                Año {y}
              </option>
            ))}
          </select>

          {/* Mes */}
          <select
            value={chrono.month}
            onChange={(e) =>
              setChrono((prev) => ({ ...prev, month: e.target.value, day: "" }))
            }
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] outline-none"
            aria-label="Filtrar por Mes"
          >
            <option value="all">Mes: Todos</option>
            {MONTHS_ES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          {/* Semana */}
          <select
            value={chrono.week}
            onChange={(e) =>
              setChrono((prev) => ({ ...prev, week: e.target.value, day: "" }))
            }
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] outline-none"
            aria-label="Filtrar por Semana del mes"
          >
            <option value="all">Semana: Todas</option>
            {WEEKS_OF_MONTH.map((w) => (
              <option key={w.value} value={w.value}>
                {w.label}
              </option>
            ))}
          </select>

          {/* Día exacto */}
          <div className="flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2.5 py-1 text-xs">
            <span className="text-[10px] font-bold uppercase text-[var(--text-muted)]">
              Día:
            </span>
            <input
              type="date"
              value={chrono.day}
              onChange={(e) =>
                setChrono({
                  year: "all",
                  month: "all",
                  week: "all",
                  day: e.target.value,
                })
              }
              className="bg-transparent text-xs font-semibold text-[var(--text-main)] outline-none"
              aria-label="Filtrar por Día exacto"
            />
          </div>

          {hasChronoFilter && (
            <button
              type="button"
              onClick={() => setChrono(DEFAULT_CHRONO_FILTER)}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--card-hover)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--text-main)] hover:text-red-600 transition cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Limpiar periodo
            </button>
          )}

          <span className="ml-auto text-xs font-semibold text-[var(--text-muted)]">
            {enrichedClients.length}{" "}
            {enrichedClients.length === 1 ? "cliente" : "clientes"} en selección
          </span>
        </div>
      </div>

      {/* Tabla de Clientes y sus Cotizaciones en el Periodo */}
      <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-bg)] text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              <th className="px-4 py-3">Código</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Contacto</th>
              <th className="px-4 py-3">Cotizaciones en Periodo</th>
              <th className="px-4 py-3 text-right">Volumen Cotizado (COP)</th>
              <th className="px-4 py-3 text-right">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {enrichedClients.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-xs text-[var(--text-muted)]"
                >
                  No se encontraron clientes o cotizaciones para los filtros cronológicos seleccionados.
                </td>
              </tr>
            ) : (
              enrichedClients.map((cl) => (
                <tr key={cl.id} className="transition hover:bg-[var(--card-hover)]/60">
                  <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-[var(--text-main)]">
                    {cl.code}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--surface-bg)] text-[var(--text-main)] border border-[var(--border-subtle)]">
                        <User className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <p className="font-bold text-[var(--text-main)]">{cl.name}</p>
                        <p className="text-[10px] text-[var(--text-muted)]">
                          Registrado: {new Date(cl.createdAt).toLocaleDateString("es-CO")}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="space-y-0.5 text-[11px] text-[var(--text-muted)]">
                      {cl.phone && (
                        <p className="flex items-center gap-1 font-medium text-[var(--text-main)]">
                          <Phone className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                          {cl.phone}
                        </p>
                      )}
                      {cl.email && (
                        <p className="flex items-center gap-1">
                          <Mail className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                          {cl.email}
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {cl.matchingQuotes.length === 0 ? (
                      <span className="text-[11px] text-[var(--text-muted)]">
                        Sin propuestas en periodo
                      </span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {cl.matchingQuotes.slice(0, 4).map((q) => (
                          <Link
                            key={q.id}
                            href={withInternalSession(
                              `/interno/cotizaciones/${q.id}`,
                              sessionToken
                            )}
                            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--primary,#1d4ed8)] hover:underline"
                          >
                            <FileText className="h-2.5 w-2.5" />
                            {quoteNumberLabel(q.number)}
                          </Link>
                        ))}
                        {cl.matchingQuotes.length > 4 && (
                          <span className="text-[10px] font-bold text-[var(--text-muted)]">
                            +{cl.matchingQuotes.length - 4} más
                          </span>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-mono font-bold text-[var(--text-main)]">
                    ${cop(cl.totalCop)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <Link
                      href={withInternalSession(
                        `/interno/cotizaciones/nueva?client=${encodeURIComponent(cl.name)}`,
                        sessionToken
                      )}
                      className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary,#1d4ed8)] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[var(--primary-hover,#1e40af)] cursor-pointer shadow-2xs"
                    >
                      <Plus className="h-3 w-3" /> Cotizar
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
