"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Edit2,
  Trash2,
  Eye,
  X,
  Save,
  Loader2,
  Building,
  CheckCircle2,
  Layers,
  ArrowUpDown,
  Filter,
} from "lucide-react";
import { withInternalSession, authFetch } from "@/lib/interno-client";
import { useToast } from "@/hooks/use-toast";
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
  tier?: string;
  _count?: { quotes?: number };
}

export function ClientsTable({
  clients: initialClients,
  quotes = [],
  ivaRate = 19,
  sessionToken,
}: {
  clients: ClientEntry[];
  quotes?: QuoteRow[];
  ivaRate?: number;
  sessionToken?: string;
}) {
  const router = useRouter();
  const { toast } = useToast();

  const [clients, setClients] = useState<ClientEntry[]>(initialClients);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "active" | "no_quotes">("all");
  const [sortBy, setSortBy] = useState<"name" | "code" | "volume" | "quotes" | "recent">("recent");
  const [chrono, setChrono] = useState<ChronologicalFilter>(DEFAULT_CHRONO_FILTER);

  // Modales
  const [modalMode, setModalMode] = useState<"create" | "edit" | "view" | null>(null);
  const [activeClient, setActiveClient] = useState<ClientEntry | null>(null);
  const [busy, setBusy] = useState(false);

  // Formulario de edición / creación
  const [formName, setFormName] = useState("");
  const [formPhone, setFormPhone] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formCode, setFormCode] = useState("");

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

  // Clientes enriquecidos con volumen cotizado y propuestas vinculadas
  const enrichedClients = useMemo(() => {
    const list = clients.map((cl) => {
      const clientQuotes = quotes.filter(
        (q) =>
          (q.clientCode && q.clientCode === cl.code) ||
          q.clientName.trim().toLowerCase() === cl.name.trim().toLowerCase()
      );

      const matchingQuotes = clientQuotes.filter((q) =>
        matchesChronologicalFilter(q.createdAt, chrono)
      );

      const clientCreatedMatches = matchesChronologicalFilter(cl.createdAt, chrono);

      const totalCop = matchingQuotes.reduce((sum, q) => {
        return (
          sum +
          quoteTotals(parseItems(q.items), ivaRate).total +
          quoteTotals(parseItems(q.extras), ivaRate).total
        );
      }, 0);

      const passesChrono = hasChronoFilter
        ? matchingQuotes.length > 0 || clientCreatedMatches
        : true;

      return {
        ...cl,
        allQuotes: clientQuotes,
        allQuotesCount: clientQuotes.length,
        matchingQuotes,
        totalCop,
        passesChrono,
      };
    });

    // 1. Filtro cronológico y búsqueda libre
    let filtered = list.filter((cl) => {
      if (!cl.passesChrono) return false;

      // Filtro de estado
      if (statusFilter === "active" && cl.allQuotesCount === 0) return false;
      if (statusFilter === "no_quotes" && cl.allQuotesCount > 0) return false;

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

    // 2. Ordenamiento inteligente
    filtered.sort((a, b) => {
      if (sortBy === "name") return a.name.localeCompare(b.name);
      if (sortBy === "code") return a.code.localeCompare(b.code);
      if (sortBy === "volume") return b.totalCop - a.totalCop;
      if (sortBy === "quotes") return b.allQuotesCount - a.allQuotesCount;
      // "recent" por defecto
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return filtered;
  }, [clients, quotes, chrono, hasChronoFilter, ivaRate, search, statusFilter, sortBy]);

  // Handlers para modal y operaciones CRUD
  function openCreateModal() {
    setFormName("");
    setFormPhone("");
    setFormEmail("");
    setFormCode("");
    setActiveClient(null);
    setModalMode("create");
  }

  function openEditModal(cl: ClientEntry) {
    setActiveClient(cl);
    setFormName(cl.name);
    setFormPhone(cl.phone || "");
    setFormEmail(cl.email || "");
    setFormCode(cl.code);
    setModalMode("edit");
  }

  function openViewModal(cl: ClientEntry) {
    setActiveClient(cl);
    setModalMode("view");
  }

  async function handleSaveClient(e: React.FormEvent) {
    e.preventDefault();
    if (!formName.trim()) {
      toast({
        title: "Nombre requerido",
        description: "Ingresa el nombre o razón social del cliente.",
        variant: "destructive",
      });
      return;
    }

    setBusy(true);
    try {
      if (modalMode === "create") {
        const res = await authFetch("/api/interno/clients", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: formName.trim(),
            phone: formPhone.trim(),
            email: formEmail.trim(),
            code: formCode.trim() || undefined,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Error al crear cliente");

        setClients((prev) => [data.client, ...prev]);
        toast({
          title: "Cliente creado exitosamente",
          description: `Se registró ${data.client.name} con código ${data.client.code}.`,
        });
      } else if (modalMode === "edit" && activeClient) {
        const res = await authFetch("/api/interno/clients", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            id: activeClient.id,
            name: formName.trim(),
            phone: formPhone.trim(),
            email: formEmail.trim(),
            code: formCode.trim() || activeClient.code,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || "Error al actualizar cliente");

        setClients((prev) =>
          prev.map((c) => (c.id === activeClient.id ? data.client : c))
        );
        toast({
          title: "Cliente actualizado",
          description: `Los datos de ${data.client.name} han sido guardados.`,
        });
      }

      setModalMode(null);
      router.refresh();
    } catch (err: any) {
      toast({
        title: "Operación no completada",
        description: err.message || "Verifica los datos e intenta nuevamente.",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteClient(cl: ClientEntry) {
    const hasQuotes = quotes.some(
      (q) => q.clientCode === cl.code || q.clientName.trim().toLowerCase() === cl.name.trim().toLowerCase()
    );
    const confirmMsg = hasQuotes
      ? `¿Estás seguro de eliminar a «${cl.name}» (${cl.code})? Tiene cotizaciones asociadas en el historial.`
      : `¿Eliminar el cliente «${cl.name}» (${cl.code})?`;

    if (!confirm(confirmMsg)) return;

    setBusy(true);
    try {
      const res = await authFetch(`/api/interno/clients?id=${encodeURIComponent(cl.id)}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: cl.id }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Error al eliminar");

      setClients((prev) => prev.filter((c) => c.id !== cl.id));
      toast({
        title: "Cliente eliminado",
        description: `Se eliminó el registro de ${cl.name}.`,
      });
      router.refresh();
    } catch (err: any) {
      toast({
        title: "No se pudo eliminar",
        description: err.message || "Error al procesar la solicitud.",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      {/* ── Motor de Búsqueda y Filtros Profesionales ── */}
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
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] py-2.5 pl-10 pr-4 text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--primary,#1d4ed8)] transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] px-4 py-2.5 text-xs font-bold text-white transition shadow-xs cursor-pointer"
            >
              <Plus className="h-4 w-4" />
              <span>Nuevo Cliente</span>
            </button>
          </div>
        </div>

        {/* Barra de Filtros Avanzados y Segmentación */}
        <div className="flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-3">
          {/* Filtro por Estado / Actividad */}
          <div className="flex items-center gap-1.5">
            <Filter className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] outline-none"
            >
              <option value="all">Todos los clientes ({clients.length})</option>
              <option value="active">Con cotizaciones activas</option>
              <option value="no_quotes">Prospectos sin propuestas</option>
            </select>
          </div>

          {/* Ordenamiento */}
          <div className="flex items-center gap-1.5">
            <ArrowUpDown className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] outline-none"
            >
              <option value="recent">Más recientes primero</option>
              <option value="volume">Mayor volumen cotizado (COP)</option>
              <option value="quotes">Más propuestas emitidas</option>
              <option value="name">Alfabético por nombre</option>
              <option value="code">Consecutivo de código</option>
            </select>
          </div>

          <div className="h-4 w-[1px] bg-[var(--border-subtle)] mx-1 hidden sm:block" />

          {/* Filtro Cronológico: Año · Mes · Semana · Día */}
          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
            <Calendar className="h-3.5 w-3.5 text-[var(--primary,#1d4ed8)]" />
            Periodo:
          </span>

          <select
            value={chrono.year}
            onChange={(e) =>
              setChrono((prev) => ({ ...prev, year: e.target.value, day: "" }))
            }
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-main)] outline-none"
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
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-main)] outline-none"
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
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-main)] outline-none"
          >
            <option value="all">Semana: Todas</option>
            {WEEKS_OF_MONTH.map((w) => (
              <option key={w.value} value={w.value}>
                {w.label}
              </option>
            ))}
          </select>

          {(hasChronoFilter || search || statusFilter !== "all" || sortBy !== "recent") && (
            <button
              type="button"
              onClick={() => {
                setChrono(DEFAULT_CHRONO_FILTER);
                setSearch("");
                setStatusFilter("all");
                setSortBy("recent");
              }}
              className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--card-hover)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--text-main)] hover:text-red-500 transition cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Restablecer filtros
            </button>
          )}

          <span className="ml-auto text-xs font-semibold text-[var(--text-muted)]">
            {enrichedClients.length} {enrichedClients.length === 1 ? "cliente" : "clientes"} listados
          </span>
        </div>
      </div>

      {/* ── Tabla Principal de Directorio de Clientes ── */}
      <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] shadow-2xs">
        <table className="w-full text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-bg)] text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
              <th className="px-4 py-3.5">Código</th>
              <th className="px-4 py-3.5">Cliente / Razón Social</th>
              <th className="px-4 py-3.5">Canales de Contacto</th>
              <th className="px-4 py-3.5">Propuestas Vinculadas</th>
              <th className="px-4 py-3.5 text-right">Volumen Cotizado (COP)</th>
              <th className="px-4 py-3.5 text-right">Gestión</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {enrichedClients.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-12 text-center text-xs text-[var(--text-muted)]"
                >
                  <p className="font-semibold text-sm text-[var(--text-main)]">
                    No se encontraron clientes con los filtros seleccionados
                  </p>
                  <p className="mt-1 text-xs">
                    Intenta restablecer los filtros o crea un nuevo cliente manualmente.
                  </p>
                  <button
                    type="button"
                    onClick={openCreateModal}
                    className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary,#1d4ed8)] px-4 py-2 text-xs font-bold text-white shadow-xs cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    Registrar Primer Cliente
                  </button>
                </td>
              </tr>
            ) : (
              enrichedClients.map((cl) => (
                <tr key={cl.id} className="transition hover:bg-[var(--card-hover)]/60">
                  <td className="whitespace-nowrap px-4 py-3 font-mono font-bold text-[var(--text-main)]">
                    <span className="rounded bg-[var(--surface-bg)] border border-[var(--border-subtle)] px-2 py-0.5 text-xs">
                      {cl.code}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--surface-bg)] text-[var(--primary,#1d4ed8)] border border-[var(--border-subtle)] font-bold text-xs">
                        {cl.name
                          .split(" ")
                          .map((n) => n[0])
                          .slice(0, 2)
                          .join("")
                          .toUpperCase()}
                      </div>
                      <div>
                        <button
                          type="button"
                          onClick={() => openViewModal(cl)}
                          className="font-bold text-sm text-[var(--text-main)] hover:text-[var(--primary,#1d4ed8)] transition text-left cursor-pointer"
                        >
                          {cl.name}
                        </button>
                        <p className="text-[10px] text-[var(--text-muted)]">
                          Registrado el {new Date(cl.createdAt).toLocaleDateString("es-CO", { dateStyle: "medium" })}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="space-y-0.5 text-[11px] text-[var(--text-muted)]">
                      {cl.phone ? (
                        <p className="flex items-center gap-1.5 font-medium text-[var(--text-main)]">
                          <Phone className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                          <a
                            href={`https://wa.me/57${cl.phone.replace(/[^0-9]/g, "")}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline"
                          >
                            {cl.phone}
                          </a>
                        </p>
                      ) : (
                        <span className="text-[10px] text-[var(--text-muted)] italic">Sin teléfono</span>
                      )}
                      {cl.email ? (
                        <p className="flex items-center gap-1.5">
                          <Mail className="h-3 w-3 text-blue-600 dark:text-blue-400" />
                          <a href={`mailto:${cl.email}`} className="hover:underline">
                            {cl.email}
                          </a>
                        </p>
                      ) : null}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    {cl.matchingQuotes.length === 0 ? (
                      <span className="text-[11px] text-[var(--text-muted)] italic">
                        Sin propuestas en periodo
                      </span>
                    ) : (
                      <div className="flex flex-wrap gap-1.5">
                        {cl.matchingQuotes.slice(0, 3).map((q) => (
                          <Link
                            key={q.id}
                            href={withInternalSession(
                              `/interno/cotizaciones/${q.id}`,
                              sessionToken
                            )}
                            className="inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--primary,#1d4ed8)] hover:underline"
                            title={`Ver cotización ${quoteNumberLabel(q.number)}`}
                          >
                            <FileText className="h-2.5 w-2.5" />
                            {quoteNumberLabel(q.number)}
                          </Link>
                        ))}
                        {cl.matchingQuotes.length > 3 && (
                          <button
                            type="button"
                            onClick={() => openViewModal(cl)}
                            className="text-[10px] font-bold text-[var(--text-muted)] hover:text-[var(--text-main)] transition cursor-pointer"
                          >
                            +{cl.matchingQuotes.length - 3} más
                          </button>
                        )}
                      </div>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-mono font-bold text-[var(--text-main)]">
                    ${cop(cl.totalCop)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      {/* Ver Ficha Técnica */}
                      <button
                        type="button"
                        onClick={() => openViewModal(cl)}
                        className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--surface-bg)] transition cursor-pointer"
                        title="Ver ficha técnica completa del cliente"
                      >
                        <Eye className="h-4 w-4" />
                      </button>

                      {/* Editar Cliente */}
                      <button
                        type="button"
                        onClick={() => openEditModal(cl)}
                        className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-blue-500 hover:bg-[var(--surface-bg)] transition cursor-pointer"
                        title="Editar datos del cliente"
                      >
                        <Edit2 className="h-4 w-4" />
                      </button>

                      {/* Eliminar Cliente */}
                      <button
                        type="button"
                        onClick={() => handleDeleteClient(cl)}
                        className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-red-500 hover:bg-red-500/10 transition cursor-pointer"
                        title="Eliminar cliente"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>

                      {/* Nueva Cotización */}
                      <Link
                        href={withInternalSession(
                          `/interno/cotizaciones/nueva?client=${encodeURIComponent(cl.name)}`,
                          sessionToken
                        )}
                        className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary,#1d4ed8)] px-2.5 py-1.5 text-[11px] font-bold text-white transition hover:bg-[var(--primary-hover,#1e40af)] cursor-pointer shadow-2xs ml-1"
                        title="Crear nueva cotización para este cliente"
                      >
                        <Plus className="h-3 w-3" /> Cotizar
                      </Link>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* ── MODAL 1: FORMULARIO CREAR / EDITAR CLIENTE MANUALMENTE ── */}
      {(modalMode === "create" || modalMode === "edit") && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-bg,#121214)] p-6 shadow-2xl space-y-5 my-8">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 border border-blue-500/25 text-[var(--primary,#1d4ed8)]">
                  <User className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[var(--text-main)]">
                    {modalMode === "create" ? "Registrar Nuevo Cliente" : "Editar Ficha de Cliente"}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {modalMode === "create"
                      ? "Añade un cliente manualmente al directorio comercial."
                      : `Actualizando la información de ${activeClient?.name} (${activeClient?.code}).`}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--text-main)] transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveClient} className="space-y-4">
              <div>
                <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                  Nombre Completo o Empresa / Razón Social *
                </label>
                <input
                  type="text"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Ej: Carolina Restrepo Vélez o Hotel Las Américas"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-3.5 py-2.5 text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--primary,#1d4ed8)] transition"
                  required
                />
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                    Teléfono / WhatsApp de Contacto
                  </label>
                  <input
                    type="text"
                    value={formPhone}
                    onChange={(e) => setFormPhone(e.target.value)}
                    placeholder="Ej: 300 123 4567"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-3.5 py-2.5 text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--primary,#1d4ed8)] transition"
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex items-center justify-between text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                    <span>Código de Identificación</span>
                    <span className="text-amber-500 font-semibold">(Automático · No editable)</span>
                  </label>
                  <input
                    type="text"
                    value={formCode || "CL-XXXX (Automático)"}
                    readOnly
                    disabled
                    placeholder="Automático (CL-XXXX)"
                    className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3.5 py-2.5 text-xs font-mono font-bold text-[var(--text-muted)] cursor-not-allowed select-none opacity-80"
                    title="El código consecutivo es generado automáticamente por el sistema y no se puede modificar."
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                  Correo Electrónico
                </label>
                <input
                  type="email"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  placeholder="cliente@dominio.com"
                  className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-3.5 py-2.5 text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--primary,#1d4ed8)] transition"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-4 py-2.5 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] px-5 py-2.5 text-xs font-bold text-white transition shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  <span>{modalMode === "create" ? "Guardar Cliente" : "Actualizar Cliente"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── MODAL 2: FICHA TÉCNICA DEL CLIENTE E HISTORIAL DE COTIZACIONES ── */}
      {modalMode === "view" && activeClient && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-bg,#121214)] p-6 shadow-2xl space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-3">
                {/* Iniciales del cliente en la esquina superior izquierda */}
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--primary,#1d4ed8)] text-white font-black text-base shadow-sm">
                  {activeClient.name
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 2)
                    .map((w) => w[0]?.toUpperCase())
                    .join("") || "CL"}
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[var(--text-main)]">
                    {activeClient.name}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    Ficha Técnica Comercial de Cliente & Registro Histórico
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalMode(null)}
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--text-main)] transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Datos de contacto y código del cliente */}
            <div className="grid gap-3 sm:grid-cols-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 text-xs">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                  Código de Identificación
                </span>
                <p className="font-mono font-bold text-sm text-[var(--primary,#1d4ed8)] mt-0.5">
                  {activeClient.code}
                </p>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                  Teléfono / WhatsApp
                </span>
                <p className="font-semibold text-sm text-[var(--text-main)] mt-0.5">
                  {activeClient.phone || "No especificado"}
                </p>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                  Correo Electrónico
                </span>
                <p className="font-semibold text-sm text-[var(--text-main)] mt-0.5">
                  {activeClient.email || "No especificado"}
                </p>
              </div>
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] block">
                  Fecha de Alta en Sistema
                </span>
                <p className="font-semibold text-xs text-[var(--text-main)] mt-0.5">
                  {new Date(activeClient.createdAt).toLocaleDateString("es-CO", { dateStyle: "long" })}
                </p>
              </div>
              <div className="sm:col-span-2 border-t border-[var(--border-subtle)] pt-2.5 flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                  Total de Propuestas Históricas
                </span>
                <span className="font-mono font-bold text-xs text-[var(--primary,#1d4ed8)] bg-blue-500/10 px-2.5 py-0.5 rounded-full">
                  {quotes.filter((q) => q.clientCode === activeClient.code || q.clientName.trim().toLowerCase() === activeClient.name.trim().toLowerCase()).length} cotizaciones
                </span>
              </div>
            </div>

            {/* Historial de Cotizaciones del Cliente */}
            <div className="space-y-3">
              <h4 className="font-display text-sm font-bold text-[var(--text-main)] flex items-center gap-2">
                <FileText className="h-4 w-4 text-[var(--primary,#1d4ed8)]" />
                Historial de Propuestas y Cotizaciones
              </h4>

              {(() => {
                const clientQuotes = quotes.filter(
                  (q) => q.clientCode === activeClient.code || q.clientName.trim().toLowerCase() === activeClient.name.trim().toLowerCase()
                );

                if (clientQuotes.length === 0) {
                  return (
                    <div className="p-6 text-center rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] text-xs text-[var(--text-muted)]">
                      Este cliente aún no registra cotizaciones emitidas.
                    </div>
                  );
                }

                return (
                  <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-xl overflow-hidden bg-[var(--card)]">
                    {clientQuotes.map((q) => {
                      const t = quoteTotals(parseItems(q.items), ivaRate).total + quoteTotals(parseItems(q.extras), ivaRate).total;
                      return (
                        <div
                          key={q.id}
                          className="p-3.5 flex items-center justify-between gap-3 hover:bg-[var(--card-hover)] transition text-xs"
                        >
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-mono font-bold text-[var(--primary,#1d4ed8)]">
                                {quoteNumberLabel(q.number)}
                              </span>
                              <span className="font-semibold text-[var(--text-main)]">
                                {q.venue || "Lugar por definir"}
                              </span>
                            </div>
                            <p className="text-[11px] text-[var(--text-muted)] mt-0.5">
                              Evento: {q.eventDate || "Sin fecha"} · Estado: <span className="capitalize font-semibold">{q.status}</span>
                            </p>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-mono font-bold text-[var(--text-main)]">
                              ${cop(t)}
                            </span>
                            <Link
                              href={withInternalSession(`/interno/cotizaciones/${q.id}`, sessionToken)}
                              className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] hover:bg-[var(--card-hover)] px-2.5 py-1 text-xs font-bold text-[var(--primary,#1d4ed8)] transition"
                            >
                              Ver
                            </Link>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                );
              })()}
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-[var(--border-subtle)]">
              <button
                type="button"
                onClick={() => {
                  setModalMode(null);
                  openEditModal(activeClient);
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] hover:bg-[var(--card-hover)] px-3.5 py-2 text-xs font-bold text-[var(--text-main)] transition cursor-pointer"
              >
                <Edit2 className="h-3.5 w-3.5" />
                Editar Datos
              </button>

              <div className="flex items-center gap-2">
                <Link
                  href={withInternalSession(
                    `/interno/cotizaciones/nueva?client=${encodeURIComponent(activeClient.name)}`,
                    sessionToken
                  )}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] px-4 py-2 text-xs font-bold text-white transition shadow-xs cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Nueva Cotización
                </Link>
                <button
                  type="button"
                  onClick={() => setModalMode(null)}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-4 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] transition cursor-pointer"
                >
                  Cerrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
