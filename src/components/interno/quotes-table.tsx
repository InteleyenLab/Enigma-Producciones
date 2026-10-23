"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useMemo } from "react";
import {
  Pencil,
  FileText,
  Trash2,
  Loader2,
  FilePlus2,
  Copy,
  Search,
  Calendar,
  RotateCcw,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { QuoteRow } from "@/components/interno/quote-row";
import {
  cop,
  quoteTotals,
  parseItems,
  statusMeta,
  quoteNumberLabel,
} from "@/lib/quote";
import { authFetch, withInternalSession } from "@/lib/interno-client";
import { formatClientName } from "@/lib/client-utils";
import type { QuoteAuthorRecord } from "@/lib/quote-authors";
import {
  DEFAULT_CHRONO_FILTER,
  MONTHS_ES,
  WEEKS_OF_MONTH,
  extractAvailableYears,
  matchesChronologicalFilter,
  type ChronologicalFilter,
} from "@/lib/date-filters";

export function QuotesTable({
  quotes,
  authorsMap = {},
  ivaRate,
}: {
  quotes: QuoteRow[];
  authorsMap?: Record<string, QuoteAuthorRecord>;
  ivaRate: number;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [busy, setBusy] = useState<{ id: string; action: "delete" | "dup" } | null>(
    null
  );
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [chrono, setChrono] = useState<ChronologicalFilter>(DEFAULT_CHRONO_FILTER);

  const availableYears = useMemo(
    () => extractAvailableYears(quotes.map((q) => q.createdAt)),
    [quotes]
  );

  const hasChronoFilter =
    chrono.year !== "all" ||
    chrono.month !== "all" ||
    chrono.week !== "all" ||
    Boolean(chrono.day);

  const filteredQuotes = useMemo(() => {
    const qStr = search.trim().toLowerCase();
    return quotes.filter((q) => {
      if (statusFilter !== "ALL" && q.status !== statusFilter) return false;
      if (!matchesChronologicalFilter(q.createdAt, chrono)) return false;
      if (qStr) {
        const hay = [
          String(q.number),
          q.clientName,
          q.clientCode,
          q.venue,
          q.eventDate,
          authorsMap[q.id]?.authorName || "Carlos Puello",
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();
        if (!hay.includes(qStr)) return false;
      }
      return true;
    });
  }, [quotes, statusFilter, chrono, search, authorsMap]);

  async function remove(id: string, clientName: string) {
    setBusy({ id, action: "delete" });
    try {
      const r = await authFetch(`/api/interno/quotes/${id}`, {
        method: "DELETE",
      });
      if (r.ok) {
        toast({ title: `Cotización de ${clientName} eliminada` });
        router.refresh();
      } else {
        const d = await r.json().catch(() => ({}));
        toast({
          title: d.error || "No se pudo eliminar la cotización",
          variant: "destructive",
        });
      }
    } finally {
      setBusy(null);
    }
  }

  async function duplicate(id: string) {
    setBusy({ id, action: "dup" });
    try {
      const r = await authFetch("/api/interno/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ duplicateOf: id }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.quote?.id) {
        toast({ title: `Cotización duplicada como #${d.quote.number}` });
        router.push(withInternalSession(`/interno/cotizaciones/${d.quote.id}`));
      } else {
        toast({
          title: "No se pudo duplicar la cotización",
          variant: "destructive",
        });
      }
    } finally {
      setBusy(null);
    }
  }

  if (quotes.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--card)] px-6 py-16 text-center">
        <FilePlus2
          className="mx-auto mb-4 h-10 w-10 text-blue-500/40"
          aria-hidden
        />
        <h3 className="font-display text-xl font-bold text-[var(--text-main)]">
          Aún no hay cotizaciones
        </h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--text-muted)]">
          Crea la primera propuesta de servicio para tu cliente con la plantilla profesional de ENIGMA.
        </p>
        <Link
          href={withInternalSession("/interno/cotizaciones/nueva")}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] text-white px-5 py-2.5 text-sm font-semibold transition"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden />
          Crear cotización
        </Link>
      </div>
    );
  }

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
              placeholder="Buscar por # consecutivo, cliente, código CL-XXXX, lugar o asesor..."
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] py-2 pl-10 pr-4 text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--primary,#1d4ed8)] transition"
            />
          </div>

          <div className="flex items-center gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-2 text-xs font-semibold text-[var(--text-main)] outline-none"
              aria-label="Filtrar por estado"
            >
              <option value="ALL">Estado: Todos</option>
              <option value="borrador">Borradores</option>
              <option value="enviada">Enviadas</option>
              <option value="aprobada">Aprobadas</option>
              <option value="rechazada">Rechazadas</option>
            </select>
          </div>
        </div>

        {/* Barra Cronológica: Año · Mes · Semana · Día */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mr-1">
            <Calendar className="h-3.5 w-3.5 text-[var(--primary,#1d4ed8)]" />
            Filtrar por Periodo:
          </span>

          <select
            value={chrono.year}
            onChange={(e) =>
              setChrono((prev) => ({ ...prev, year: e.target.value, day: "" }))
            }
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] outline-none"
            aria-label="Año"
          >
            <option value="all">Año: Todos</option>
            {availableYears.map((y) => (
              <option key={y} value={y}>
                Año {y}
              </option>
            ))}
          </select>

          <select
            value={chrono.month}
            onChange={(e) =>
              setChrono((prev) => ({ ...prev, month: e.target.value, day: "" }))
            }
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] outline-none"
            aria-label="Mes"
          >
            <option value="all">Mes: Todos</option>
            {MONTHS_ES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            value={chrono.week}
            onChange={(e) =>
              setChrono((prev) => ({ ...prev, week: e.target.value, day: "" }))
            }
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] outline-none"
            aria-label="Semana"
          >
            <option value="all">Semana: Todas</option>
            {WEEKS_OF_MONTH.map((w) => (
              <option key={w.value} value={w.value}>
                {w.label}
              </option>
            ))}
          </select>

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
            />
          </div>

          {hasChronoFilter && (
            <button
              type="button"
              onClick={() => setChrono(DEFAULT_CHRONO_FILTER)}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--card-hover)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--text-main)] hover:text-red-600 transition cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Limpiar
            </button>
          )}

          <span className="ml-auto text-xs font-semibold text-[var(--text-muted)]">
            {filteredQuotes.length} de {quotes.length} cotizaciones
          </span>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] shadow-2xs">
        {/* Tabla en escritorio */}
        <div className="hidden w-full overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-bg)] text-[10px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
                <th className="px-4 py-3.5 font-extrabold">N.º</th>
                <th className="px-4 py-3.5 font-extrabold">Cliente</th>
                <th className="px-4 py-3.5 font-extrabold">Evento</th>
                <th className="px-4 py-3.5 font-extrabold">Expedición</th>
                <th className="px-4 py-3.5 font-extrabold">Asesor / Autor</th>
                <th className="px-4 py-3.5 text-right font-extrabold">Total</th>
                <th className="px-4 py-3.5 font-extrabold">Estado</th>
                <th className="px-4 py-3.5 text-right font-extrabold">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {filteredQuotes.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-xs text-[var(--text-muted)]"
                  >
                    Ninguna cotización coincide con los filtros de fecha o búsqueda.
                  </td>
                </tr>
              ) : (
                filteredQuotes.map((q) => {
                  const st = statusMeta(q.status);
                  const total =
                    quoteTotals(parseItems(q.items), ivaRate).total +
                    quoteTotals(parseItems(q.extras), ivaRate).total;
                  const author = authorsMap[q.id];
                  return (
                    <tr
                      key={q.id}
                      className="transition hover:bg-[var(--card-hover)]/60"
                    >
                      <td className="px-4 py-3.5 font-mono text-xs font-bold text-[var(--text-main)]">
                        {quoteNumberLabel(q.number)}
                      </td>
                      <td className="px-4 py-3.5">
                        <Link
                          href={withInternalSession(`/interno/cotizaciones/${q.id}`)}
                          className="font-bold text-[var(--text-main)] hover:underline transition-colors"
                        >
                          {formatClientName(q.clientName)}
                        </Link>
                        {q.clientCode && (
                          <span className="ml-2 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                            {q.clientCode}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[var(--text-main)]">
                        {q.eventDate}
                      </td>
                      <td
                        className="max-w-[180px] truncate px-4 py-3.5 text-xs text-[var(--text-muted)]"
                        title={q.issueDate}
                      >
                        {q.issueDate}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-[var(--text-muted)]">
                        <span className="font-semibold text-[var(--text-main)]">
                          {author?.authorName || "Carlos Puello"}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right font-mono font-bold tabular-nums text-[var(--text-main)]">
                        ${cop(total)}
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-block rounded-md border px-2.5 py-0.5 text-[11px] font-semibold ${st.color}`}
                        >
                          {st.label}
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <div className="flex items-center justify-end gap-1">
                          <Link
                            href={withInternalSession(`/interno/cotizaciones/${q.id}`)}
                            className="rounded-lg p-2 text-[var(--text-muted)] transition hover:bg-[var(--surface-bg)] hover:text-[var(--text-main)]"
                            title="Ver / Editar cotización y versiones"
                          >
                            <Pencil className="h-4 w-4" />
                          </Link>
                          <Link
                            href={withInternalSession(
                              `/interno/cotizaciones/${q.id}/pdf`
                            )}
                            target="_blank"
                            className="rounded-lg p-2 text-[var(--text-muted)] transition hover:bg-[var(--surface-bg)] hover:text-[var(--text-main)]"
                            title="Ver PDF formato Oficio"
                          >
                            <FileText className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            onClick={() => duplicate(q.id)}
                            disabled={busy !== null}
                            className="rounded-lg p-2 text-[var(--text-muted)] transition hover:bg-[var(--surface-bg)] hover:text-[var(--text-main)] disabled:opacity-50 cursor-pointer"
                            title="Duplicar cotización"
                          >
                            {busy?.id === q.id && busy.action === "dup" ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => remove(q.id, q.clientName)}
                            disabled={busy !== null}
                            className="rounded-lg p-2 text-[var(--text-muted)] transition hover:bg-red-500/10 hover:text-red-500 disabled:opacity-50 cursor-pointer"
                            title="Eliminar cotización"
                          >
                            {busy?.id === q.id && busy.action === "delete" ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <Trash2 className="h-4 w-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Tarjetas en móvil */}
        <ul className="divide-y divide-[var(--border-subtle)] md:hidden">
          {filteredQuotes.map((q) => {
            const st = statusMeta(q.status);
            const total =
              quoteTotals(parseItems(q.items), ivaRate).total +
              quoteTotals(parseItems(q.extras), ivaRate).total;
            return (
              <li key={q.id} className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-mono text-xs font-bold text-[var(--primary,#1d4ed8)]">
                      {quoteNumberLabel(q.number)}
                      {q.clientCode && (
                        <span className="ml-2 text-[var(--text-muted)]">
                          {q.clientCode}
                        </span>
                      )}
                    </p>
                    <Link
                      href={withInternalSession(`/interno/cotizaciones/${q.id}`)}
                      className="block truncate font-bold text-[var(--text-main)]"
                    >
                      {formatClientName(q.clientName)}
                    </Link>
                    <p className="mt-0.5 truncate text-xs text-[var(--text-muted)]">
                      {q.eventDate} · {q.venue}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-semibold ${st.color}`}
                  >
                    {st.label}
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="font-mono text-sm font-bold tabular-nums text-[var(--text-main)]">
                    ${cop(total)}
                  </span>
                  <div className="flex items-center gap-1">
                    <Link
                      href={withInternalSession(`/interno/cotizaciones/${q.id}`)}
                      className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-muted)]"
                      aria-label="Editar"
                    >
                      <Pencil className="h-4 w-4" />
                    </Link>
                    <Link
                      href={withInternalSession(`/interno/cotizaciones/${q.id}/pdf`)}
                      target="_blank"
                      className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-muted)]"
                      aria-label="Ver PDF"
                    >
                      <FileText className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
