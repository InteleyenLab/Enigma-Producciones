"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, User, Phone, Mail, FileText, Plus, ShieldCheck } from "lucide-react";
import { withInternalSession } from "@/lib/interno-client";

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
  sessionToken,
}: {
  clients: ClientEntry[];
  sessionToken?: string;
}) {
  const [filter, setFilter] = useState("");

  const filtered = clients.filter((c) => {
    const q = filter.toLowerCase().trim();
    if (!q) return true;
    return (
      c.name.toLowerCase().includes(q) ||
      c.code.toLowerCase().includes(q) ||
      c.phone.toLowerCase().includes(q) ||
      c.email.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative min-w-[240px] flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-[var(--gold)]/60" aria-hidden />
          <input
            type="text"
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            placeholder="Buscar por nombre, código CL-XXXX, teléfono o correo..."
            className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] py-2 pl-9 pr-4 text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--gold)] focus:ring-1 focus:ring-[var(--gold)]/40 transition"
          />
        </div>
        <p className="text-xs text-[var(--text-muted)]">
          {filtered.length} {filtered.length === 1 ? "cliente registrado" : "clientes registrados"}
        </p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] shadow-lg shadow-black/40">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[#12100c] text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
              <th className="px-4 py-3">Código</th>
              <th className="px-4 py-3">Cliente</th>
              <th className="px-4 py-3">Teléfono / WhatsApp</th>
              <th className="px-4 py-3">Correo electrónico</th>
              <th className="px-4 py-3 text-right">Acción</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]/40">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-xs text-[var(--text-muted)]">
                  {filter ? "No se encontraron clientes que coincidan con la búsqueda." : "Aún no hay clientes registrados en la base de datos."}
                </td>
              </tr>
            ) : (
              filtered.map((cl) => (
                <tr key={cl.id} className="transition hover:bg-white/[0.02]">
                  <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-[var(--gold)]">
                    {cl.code}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#c9a227]/15 text-[#c9a227] border border-[#c9a227]/30">
                        <User className="h-3.5 w-3.5" />
                      </div>
                      <span className="font-semibold text-[var(--text-main)]">{cl.name}</span>
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-[var(--text-muted)]">
                    {cl.phone ? (
                      <span className="inline-flex items-center gap-1">
                        <Phone className="h-3 w-3 text-emerald-400" /> {cl.phone}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-[var(--text-muted)]">
                    {cl.email ? (
                      <span className="inline-flex items-center gap-1">
                        <Mail className="h-3 w-3 text-sky-400" /> {cl.email}
                      </span>
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <Link
                      href={withInternalSession(`/interno/panel/nueva?client=${encodeURIComponent(cl.name)}`, sessionToken)}
                      className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[#16130e] px-2.5 py-1 text-[11px] font-semibold text-[var(--gold)] transition hover:border-[var(--gold)] hover:bg-[var(--gold)] hover:text-black cursor-pointer"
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
