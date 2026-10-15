"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, FileText, Trash2, Loader2, FilePlus2, Copy } from "lucide-react";
import type { QuoteRow } from "@/components/interno/quote-row";
import { cop, quoteTotals, parseItems, statusMeta, quoteNumberLabel } from "@/lib/quote";
import { authFetch, withInternalSession } from "@/lib/interno-client";
import { formatClientName } from "@/lib/client-utils";

export function QuotesTable({ quotes, ivaRate }: { quotes: QuoteRow[]; ivaRate: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState<{ id: string; action: "delete" | "dup" } | null>(null);

  async function remove(id: string, clientName: string) {
    if (!confirm(`¿Eliminar la cotización de ${clientName}? Esta acción no se puede deshacer.`)) return;
    setBusy({ id, action: "delete" });
    try {
      const r = await authFetch(`/api/interno/quotes/${id}`, { method: "DELETE" });
      if (r.ok) router.refresh();
      else alert("No se pudo eliminar. Intenta de nuevo.");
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
        router.push(withInternalSession(`/interno/panel/${d.quote.id}`));
      } else {
        alert("No se pudo duplicar. Intenta de nuevo.");
      }
    } finally {
      setBusy(null);
    }
  }

  if (quotes.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--border-subtle)] bg-[var(--card)] px-6 py-16 text-center">
        <FilePlus2 className="mx-auto mb-4 h-10 w-10 text-[var(--gold)]/40" aria-hidden />
        <h3 className="font-display text-xl font-bold text-[var(--text-main)]">Aún no hay cotizaciones</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-[var(--text-muted)]">
          Crea la primera propuesta de servicio para tu cliente con la plantilla profesional de ENIGMA.
        </p>
        <Link
          href={withInternalSession("/interno/panel/nueva")}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[var(--gold)] to-[var(--gold-light)] px-5 py-2.5 text-sm font-bold text-black transition hover:scale-105 shadow-md"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden />
          Crear cotización
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] shadow-sm">
      {/* Tabla en escritorio */}
      <div className="hidden w-full overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--card-hover)] text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
              <th className="px-4 py-3.5 font-bold">N.º</th>
              <th className="px-4 py-3.5 font-bold">Cliente</th>
              <th className="px-4 py-3.5 font-bold">Evento</th>
              <th className="px-4 py-3.5 font-bold">Expedición</th>
              <th className="px-4 py-3.5 text-right font-bold">Total</th>
              <th className="px-4 py-3.5 font-bold">Estado</th>
              <th className="px-4 py-3.5 text-right font-bold">Acciones</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {quotes.map((q) => {
              const st = statusMeta(q.status);
              const total =
                quoteTotals(parseItems(q.items), ivaRate).total +
                quoteTotals(parseItems(q.extras), ivaRate).total;
              return (
                <tr
                  key={q.id}
                  className="transition hover:bg-[var(--gold)]/[0.04]"
                >
                  <td className="px-4 py-3.5 font-mono text-xs font-bold text-[var(--gold)]">
                    {quoteNumberLabel(q.number)}
                  </td>
                  <td className="px-4 py-3.5">
                    <Link
                      href={withInternalSession(`/interno/panel/${q.id}`)}
                      className="font-semibold text-[var(--text-main)] hover:text-[var(--gold)] transition-colors"
                    >
                      {formatClientName(q.clientName)}
                    </Link>
                    {q.clientCode && (
                      <span className="ml-2 rounded-full border border-[var(--border-subtle)] bg-[var(--card-hover)] px-2 py-0.5 font-mono text-[10px] text-[var(--text-muted)]">
                        {q.clientCode}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3.5 text-[var(--text-main)]/80">{q.eventDate}</td>
                  <td
                    className="max-w-[200px] truncate px-4 py-3.5 text-xs text-[var(--text-muted)]"
                    title={q.issueDate}
                  >
                    {q.issueDate}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono font-bold tabular-nums text-[var(--text-main)]">
                    ${cop(total)}
                  </td>
                  <td className="px-4 py-3.5">
                    <span
                      className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${st.color}`}
                    >
                      {st.label}
                    </span>
                  </td>
                  <td className="px-4 py-3.5">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={withInternalSession(`/interno/panel/${q.id}`)}
                        className="rounded-lg p-2 text-[var(--text-muted)] transition hover:bg-[var(--gold)]/10 hover:text-[var(--gold)]"
                        aria-label={`Editar cotización ${q.number}`}
                        title="Editar cotización"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <Link
                        href={withInternalSession(`/interno/panel/${q.id}/pdf`)}
                        target="_blank"
                        className="rounded-lg p-2 text-[var(--text-muted)] transition hover:bg-[var(--gold)]/10 hover:text-[var(--gold)]"
                        aria-label={`Ver PDF de la cotización ${q.number}`}
                        title="Ver PDF formato Oficio"
                      >
                        <FileText className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => duplicate(q.id)}
                        disabled={busy !== null}
                        className="rounded-lg p-2 text-[var(--text-muted)] transition hover:bg-[var(--gold)]/10 hover:text-[var(--gold)] disabled:opacity-50 cursor-pointer"
                        aria-label={`Duplicar cotización ${q.number}`}
                        title="Duplicar cotización"
                      >
                        {busy?.id === q.id && busy.action === "dup" ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        onClick={() => remove(q.id, q.clientName)}
                        disabled={busy !== null}
                        className="rounded-lg p-2 text-[var(--text-muted)] transition hover:bg-red-500/10 hover:text-red-500 disabled:opacity-50 cursor-pointer"
                        aria-label={`Eliminar cotización ${q.number}`}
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
            })}
          </tbody>
        </table>
      </div>

      {/* Tarjetas en móvil */}
      <ul className="divide-y divide-[var(--border-subtle)] md:hidden">
        {quotes.map((q) => {
          const st = statusMeta(q.status);
          const total =
            quoteTotals(parseItems(q.items), ivaRate).total +
            quoteTotals(parseItems(q.extras), ivaRate).total;
          return (
            <li key={q.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-xs font-bold text-[var(--gold)]">
                    {quoteNumberLabel(q.number)}
                    {q.clientCode && (
                      <span className="ml-2 text-[var(--text-muted)]">{q.clientCode}</span>
                    )}
                  </p>
                  <Link
                    href={withInternalSession(`/interno/panel/${q.id}`)}
                    className="block truncate font-semibold text-[var(--text-main)]"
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
                    href={withInternalSession(`/interno/panel/${q.id}`)}
                    className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-muted)]"
                    aria-label="Editar"
                  >
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <Link
                    href={withInternalSession(`/interno/panel/${q.id}/pdf`)}
                    target="_blank"
                    className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-muted)]"
                    aria-label="Ver PDF"
                  >
                    <FileText className="h-4 w-4" />
                  </Link>
                  <button
                    onClick={() => duplicate(q.id)}
                    disabled={busy !== null}
                    className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-muted)] disabled:opacity-50"
                    aria-label="Duplicar"
                  >
                    {busy?.id === q.id && busy.action === "dup" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Copy className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    onClick={() => remove(q.id, q.clientName)}
                    disabled={busy !== null}
                    className="rounded-lg border border-[var(--border-subtle)] p-2 text-[var(--text-muted)] disabled:opacity-50"
                    aria-label="Eliminar"
                  >
                    {busy?.id === q.id && busy.action === "delete" ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Trash2 className="h-4 w-4" />
                    )}
                  </button>
                </div>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
