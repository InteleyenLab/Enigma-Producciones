"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, FileText, Trash2, Loader2, FilePlus2, Copy } from "lucide-react";
import type { QuoteRow } from "@/components/interno/quote-row";
import { cop, quoteTotals, parseItems, statusMeta, quoteNumberLabel } from "@/lib/quote";

export function QuotesTable({ quotes, ivaRate }: { quotes: QuoteRow[]; ivaRate: number }) {
  const router = useRouter();
  const [busy, setBusy] = useState<{ id: string; action: "delete" | "dup" } | null>(null);

  async function remove(id: string, clientName: string) {
    if (!confirm(`¿Eliminar la cotización de ${clientName}? Esta acción no se puede deshacer.`)) return;
    setBusy({ id, action: "delete" });
    try {
      const r = await fetch(`/api/interno/quotes/${id}`, { method: "DELETE" });
      if (r.ok) router.refresh();
      else alert("No se pudo eliminar. Intenta de nuevo.");
    } finally {
      setBusy(null);
    }
  }

  async function duplicate(id: string) {
    setBusy({ id, action: "dup" });
    try {
      const r = await fetch("/api/interno/quotes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ duplicateOf: id }),
      });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.quote?.id) {
        router.push(`/interno/panel/${d.quote.id}`);
      } else {
        alert("No se pudo duplicar. Intenta de nuevo.");
      }
    } finally {
      setBusy(null);
    }
  }

  if (quotes.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--card)] px-6 py-16 text-center">
        <FilePlus2 className="mx-auto mb-4 h-10 w-10 text-[var(--gold)]/40" aria-hidden />
        <h3 className="font-serif text-xl text-[#f4efe4]">Aún no hay cotizaciones</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-[#f4efe4]/50">
          Crea la primera propuesta de servicio para tu cliente con la plantilla profesional de ENIGMA.
        </p>
        <Link
          href="/interno/panel/nueva"
          className="mt-6 inline-flex items-center gap-2 rounded-md bg-[var(--gold)] px-5 py-2.5 text-sm font-semibold text-[#0b0a08] transition hover:bg-[var(--gold-light)]"
        >
          <FilePlus2 className="h-4 w-4" aria-hidden />
          Crear cotización
        </Link>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-[var(--line)] bg-[var(--card)]">
      {/* Tabla en escritorio */}
      <div className="hidden w-full overflow-x-auto md:block">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[var(--line)] text-[11px] uppercase tracking-[0.14em] text-[#f4efe4]/45">
              <th className="px-4 py-3 font-medium">N.º</th>
              <th className="px-4 py-3 font-medium">Cliente</th>
              <th className="px-4 py-3 font-medium">Evento</th>
              <th className="px-4 py-3 font-medium">Expedición</th>
              <th className="px-4 py-3 text-right font-medium">Total</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 text-right font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {quotes.map((q) => {
              const st = statusMeta(q.status);
              const total = quoteTotals(parseItems(q.items), ivaRate).total + quoteTotals(parseItems(q.extras), ivaRate).total;
              return (
                <tr key={q.id} className="border-b border-[var(--line)]/60 transition hover:bg-[#c9a227]/[0.04] last:border-0">
                  <td className="px-4 py-3 font-mono text-xs text-[var(--gold)]">{quoteNumberLabel(q.number)}</td>
                  <td className="px-4 py-3">
                    <Link href={`/interno/panel/${q.id}`} className="font-medium text-[#f4efe4] hover:text-[var(--gold)]">
                      {q.clientName}
                    </Link>
                    {q.clientCode && (
                      <span className="ml-2 rounded-full border border-[var(--line)] px-2 py-0.5 font-mono text-[10px] text-[#f4efe4]/55">
                        {q.clientCode}
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-[#f4efe4]/70">{q.eventDate}</td>
                  <td className="max-w-[200px] truncate px-4 py-3 text-[#f4efe4]/55" title={q.issueDate}>{q.issueDate}</td>
                  <td className="px-4 py-3 text-right font-medium tabular-nums text-[#f4efe4]">{cop(total)}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-block rounded-full border px-2.5 py-0.5 text-[11px] ${st.color}`}>{st.label}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/interno/panel/${q.id}`}
                        className="rounded-md p-2 text-[#f4efe4]/60 transition hover:bg-[#c9a227]/10 hover:text-[var(--gold)]"
                        aria-label={`Editar cotización ${q.number}`}
                        title="Editar"
                      >
                        <Pencil className="h-4 w-4" />
                      </Link>
                      <Link
                        href={`/interno/panel/${q.id}/pdf`}
                        target="_blank"
                        className="rounded-md p-2 text-[#f4efe4]/60 transition hover:bg-[#c9a227]/10 hover:text-[var(--gold)]"
                        aria-label={`Ver PDF de la cotización ${q.number}`}
                        title="Ver PDF"
                      >
                        <FileText className="h-4 w-4" />
                      </Link>
                      <button
                        onClick={() => duplicate(q.id)}
                        disabled={busy !== null}
                        className="rounded-md p-2 text-[#f4efe4]/60 transition hover:bg-[#c9a227]/10 hover:text-[var(--gold)] disabled:opacity-50"
                        aria-label={`Duplicar cotización ${q.number}`}
                        title="Duplicar"
                      >
                        {busy?.id === q.id && busy.action === "dup" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Copy className="h-4 w-4" />}
                      </button>
                      <button
                        onClick={() => remove(q.id, q.clientName)}
                        disabled={busy !== null}
                        className="rounded-md p-2 text-[#f4efe4]/60 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                        aria-label={`Eliminar cotización ${q.number}`}
                        title="Eliminar"
                      >
                        {busy?.id === q.id && busy.action === "delete" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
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
      <ul className="divide-y divide-[var(--line)]/60 md:hidden">
        {quotes.map((q) => {
          const st = statusMeta(q.status);
          const total = quoteTotals(parseItems(q.items), ivaRate).total + quoteTotals(parseItems(q.extras), ivaRate).total;
          return (
            <li key={q.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-[var(--gold)]">
                    {quoteNumberLabel(q.number)}
                    {q.clientCode && <span className="ml-2 text-[#f4efe4]/45">{q.clientCode}</span>}
                  </p>
                  <Link href={`/interno/panel/${q.id}`} className="block truncate font-medium text-[#f4efe4]">
                    {q.clientName}
                  </Link>
                  <p className="mt-0.5 truncate text-xs text-[#f4efe4]/55">
                    {q.eventDate} · {q.venue}
                  </p>
                </div>
                <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[10px] ${st.color}`}>{st.label}</span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-sm font-semibold tabular-nums text-[#f4efe4]">{cop(total)}</span>
                <div className="flex items-center gap-1">
                  <Link href={`/interno/panel/${q.id}`} className="rounded-md border border-[var(--line)] p-2 text-[#f4efe4]/70" aria-label="Editar">
                    <Pencil className="h-4 w-4" />
                  </Link>
                  <Link href={`/interno/panel/${q.id}/pdf`} target="_blank" className="rounded-md border border-[var(--line)] p-2 text-[#f4efe4]/70" aria-label="Ver PDF">
                    <FileText className="h-4 w-4" />
                  </Link>
                  <button onClick={() => duplicate(q.id)} disabled={busy !== null} className="rounded-md border border-[var(--line)] p-2 text-[#f4efe4]/70 disabled:opacity-50" aria-label="Duplicar">
                    {busy?.id === q.id && busy.action === "dup" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Copy className="h-4 w-4" />}
                  </button>
                  <button onClick={() => remove(q.id, q.clientName)} disabled={busy !== null} className="rounded-md border border-[var(--line)] p-2 text-[#f4efe4]/70 disabled:opacity-50" aria-label="Eliminar">
                    {busy?.id === q.id && busy.action === "delete" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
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
