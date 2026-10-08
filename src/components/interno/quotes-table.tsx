"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Pencil, FileText, Trash2, Loader2, FilePlus2 } from "lucide-react";
import type { QuoteRow } from "@/components/interno/quote-row";
import { cop, quoteTotals, parseItems, statusMeta } from "@/lib/quote";

export function QuotesTable({ quotes }: { quotes: QuoteRow[] }) {
  const router = useRouter();
  const [deleting, setDeleting] = useState<string | null>(null);

  async function remove(id: string, clientName: string) {
    if (!confirm(`¿Eliminar la cotización de ${clientName}? Esta acción no se puede deshacer.`)) return;
    setDeleting(id);
    try {
      const r = await fetch(`/api/interno/quotes/${id}`, { method: "DELETE" });
      if (r.ok) router.refresh();
      else alert("No se pudo eliminar. Intenta de nuevo.");
    } finally {
      setDeleting(null);
    }
  }

  if (quotes.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--line)] bg-[var(--card)] px-6 py-16 text-center">
        <FilePlus2 className="mx-auto mb-4 h-10 w-10 text-[var(--gold)]/40" aria-hidden />
        <h3 className="font-serif text-xl text-[#f4efe4]">Aún no hay cotizaciones</h3>
        <p className="mx-auto mt-2 max-w-sm text-sm text-[#f4efe4]/50">
          Crea la primera propuesta de servicio para tu cliente con el formato oficial de ENIGMA.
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
      <table className="hidden w-full text-left text-sm md:table">
        <thead>
          <tr className="border-b border-[var(--line)] text-[11px] uppercase tracking-[0.14em] text-[#f4efe4]/45">
            <th className="px-4 py-3 font-medium">N.º</th>
            <th className="px-4 py-3 font-medium">Cliente</th>
            <th className="px-4 py-3 font-medium">Evento</th>
            <th className="px-4 py-3 font-medium">Lugar</th>
            <th className="px-4 py-3 text-right font-medium">Total</th>
            <th className="px-4 py-3 font-medium">Estado</th>
            <th className="px-4 py-3 text-right font-medium">Acciones</th>
          </tr>
        </thead>
        <tbody>
          {quotes.map((q) => {
            const st = statusMeta(q.status);
            const total = quoteTotals(parseItems(q.items)).total + quoteTotals(parseItems(q.extras)).total;
            return (
              <tr key={q.id} className="border-b border-[var(--line)]/60 transition hover:bg-[#c9a227]/[0.04] last:border-0">
                <td className="px-4 py-3 font-mono text-xs text-[var(--gold)]">#{String(q.number).padStart(3, "0")}</td>
                <td className="px-4 py-3">
                  <Link href={`/interno/panel/${q.id}`} className="font-medium text-[#f4efe4] hover:text-[var(--gold)]">
                    {q.clientName}
                  </Link>
                </td>
                <td className="px-4 py-3 text-[#f4efe4]/70">{q.eventDate}</td>
                <td className="max-w-[180px] truncate px-4 py-3 text-[#f4efe4]/70" title={q.venue}>{q.venue}</td>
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
                      onClick={() => remove(q.id, q.clientName)}
                      disabled={deleting === q.id}
                      className="rounded-md p-2 text-[#f4efe4]/60 transition hover:bg-red-500/10 hover:text-red-400 disabled:opacity-50"
                      aria-label={`Eliminar cotización ${q.number}`}
                      title="Eliminar"
                    >
                      {deleting === q.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
                    </button>
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Tarjetas en móvil */}
      <ul className="divide-y divide-[var(--line)]/60 md:hidden">
        {quotes.map((q) => {
          const st = statusMeta(q.status);
          const total = quoteTotals(parseItems(q.items)).total + quoteTotals(parseItems(q.extras)).total;
          return (
            <li key={q.id} className="p-4">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-[var(--gold)]">#{String(q.number).padStart(3, "0")}</p>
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
                  <button
                    onClick={() => remove(q.id, q.clientName)}
                    disabled={deleting === q.id}
                    className="rounded-md border border-[var(--line)] p-2 text-[#f4efe4]/70 disabled:opacity-50"
                    aria-label="Eliminar"
                  >
                    {deleting === q.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />}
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
