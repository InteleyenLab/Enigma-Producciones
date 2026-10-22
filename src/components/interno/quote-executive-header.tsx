"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Copy,
  Check,
  FileDown,
  Printer,
  Edit3,
  ChevronDown,
  FileText,
} from "lucide-react";
import { quoteNumberLabel, type QuoteStatus, QUOTE_STATUSES } from "@/lib/quote";
import { authFetch, withInternalSession } from "@/lib/interno-client";
import { useToast } from "@/hooks/use-toast";

interface QuoteExecutiveHeaderProps {
  quote: {
    id: string;
    number: number;
    clientCode: string;
    clientName: string;
    status: string;
    shareToken: string | null;
  };
  shareUrl: string;
  isEditing: boolean;
  onToggleEdit: () => void;
  onStatusChange?: (newStatus: QuoteStatus) => void;
  sessionToken?: string | null;
}

export function QuoteExecutiveHeader({
  quote,
  shareUrl,
  isEditing,
  onToggleEdit,
  onStatusChange,
  sessionToken,
}: QuoteExecutiveHeaderProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<QuoteStatus>((quote.status as QuoteStatus) || "borrador");
  const [statusMenuOpen, setStatusMenuOpen] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast({
        title: "Enlace copiado",
        description: "Enlace secreto de cliente copiado al portapapeles.",
      });
      setTimeout(() => setCopied(false), 2500);
    } catch {
      toast({
        title: "Error al copiar",
        description: "No se pudo acceder al portapapeles.",
        variant: "destructive",
      });
    }
  };

  const handleSelectStatus = async (newStatus: QuoteStatus) => {
    setStatusMenuOpen(false);
    if (newStatus === status) return;

    setUpdatingStatus(true);
    try {
      const res = await authFetch(`/api/interno/quotes/${quote.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (!res.ok) throw new Error("Error al actualizar estado");
      setStatus(newStatus);
      onStatusChange?.(newStatus);
      toast({
        title: "Estado actualizado",
        description: `La cotización ${quoteNumberLabel(quote.number)} ahora está "${newStatus}".`,
      });
    } catch {
      toast({
        title: "Error al guardar estado",
        description: "No se pudo actualizar el estado de la cotización.",
        variant: "destructive",
      });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const statusConfig = {
    borrador: {
      label: "Borrador",
      dot: "bg-zinc-400",
      text: "text-zinc-700 dark:text-zinc-300",
      bg: "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700",
    },
    enviada: {
      label: "Enviada al Cliente",
      dot: "bg-blue-600",
      text: "text-blue-700 dark:text-blue-300",
      bg: "bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800/50",
    },
    aprobada: {
      label: "Aprobada",
      dot: "bg-emerald-500",
      text: "text-emerald-700 dark:text-emerald-300",
      bg: "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/50",
    },
    rechazada: {
      label: "Rechazada",
      dot: "bg-rose-500",
      text: "text-rose-700 dark:text-rose-300",
      bg: "bg-rose-50 dark:bg-rose-950/40 border-rose-200 dark:border-rose-800/50",
    },
  }[status] || {
    label: status,
    dot: "bg-zinc-400",
    text: "text-zinc-700 dark:text-zinc-300",
    bg: "bg-zinc-100 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700",
  };

  return (
    <header className="border-b border-[var(--border-subtle)] bg-[var(--card)] px-4 py-4 sm:px-6 lg:px-8 shadow-2xs">
      <div className="mx-auto flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        {/* Lado Izquierdo: Migas de pan + Título + Identificadores */}
        <div className="min-w-0 space-y-1.5">
          {/* Breadcrumb unboxed estilo Wayland */}
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <Link
              href={withInternalSession("/interno/dashboard?tab=cotizaciones", sessionToken)}
              className="inline-flex items-center gap-1 hover:text-[var(--text-main)] transition"
            >
              <ArrowLeft className="h-3 w-3" />
              <span>Cotizaciones</span>
            </Link>
            <span aria-hidden="true">/</span>
            <span className="font-mono font-medium text-[var(--text-main)]">
              {quoteNumberLabel(quote.number)}
            </span>
          </div>

          {/* Título Principal y Metadata */}
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
              Cotización {quoteNumberLabel(quote.number)}
            </h1>

            {quote.clientCode && (
              <span className="inline-flex items-center rounded-md border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--text-main)]">
                {quote.clientCode}
              </span>
            )}

            {/* Selector de Estado Interactivo */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setStatusMenuOpen(!statusMenuOpen)}
                disabled={updatingStatus}
                className={`inline-flex items-center gap-2 rounded-lg border px-3 py-1 text-xs font-semibold transition cursor-pointer ${statusConfig.bg} ${statusConfig.text}`}
                title="Cambiar estado de la cotización"
              >
                <span className={`h-2 w-2 rounded-full ${statusConfig.dot}`} />
                <span>{statusConfig.label}</span>
                <ChevronDown className="h-3 w-3 opacity-60" />
              </button>

              {statusMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-30"
                    onClick={() => setStatusMenuOpen(false)}
                  />
                  <div className="absolute left-0 mt-1.5 w-48 rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-1.5 shadow-xl z-40 space-y-1">
                    <p className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                      Cambiar estado
                    </p>
                    {QUOTE_STATUSES.map((item) => (
                      <button
                        key={item.value}
                        type="button"
                        onClick={() => handleSelectStatus(item.value)}
                        className={`flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                          status === item.value
                            ? "bg-[var(--sidebar-active)] text-[var(--text-main)] font-bold"
                            : "text-[var(--text-main)] hover:bg-[var(--card-hover)]"
                        }`}
                      >
                        <span className="capitalize">{item.label}</span>
                        {status === item.value && <Check className="h-3.5 w-3.5 text-[var(--text-main)]" />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>

          <p className="text-xs text-[var(--text-muted)]">
            Cliente: <span className="font-semibold text-[var(--text-main)]">{quote.clientName}</span>
          </p>
        </div>

        {/* Lado Derecho: Acciones Ejecutivas */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Botón Copiar Enlace Secreto */}
          <button
            type="button"
            onClick={handleCopyLink}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-2 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--card-hover)] transition cursor-pointer shadow-2xs"
            title="Copiar enlace de cliente para WhatsApp"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-600" strokeWidth={2} />
                <span className="text-emerald-600 font-bold">¡Copiado!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.8} />
                <span>Copiar Enlace</span>
              </>
            )}
          </button>

          {/* Botón Ver Hoja Oficio (Impresión) */}
          <Link
            href={withInternalSession(`/interno/cotizaciones/${quote.id}/pdf`, sessionToken)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-2 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--card-hover)] transition shadow-2xs"
            title="Abrir hoja oficio para imprimir (216x356mm)"
          >
            <Printer className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.8} />
            <span>Imprimir Oficio</span>
          </Link>

          {/* Botón Descargar PDF */}
          <a
            href={`/interno/cotizaciones/${quote.id}/download`}
            download
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--surface-bg)] border border-[var(--border-subtle)] px-3 py-2 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--card-hover)] transition shadow-2xs"
            title="Descargar archivo PDF oficial"
          >
            <FileDown className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.8} />
            <span>Descargar PDF</span>
          </a>

          {/* Botón Modo Edición / Vista Ejecutiva Estilo Astra / Wayland */}
          <button
            type="button"
            onClick={onToggleEdit}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all shadow-xs cursor-pointer ${
              isEditing
                ? "bg-[var(--surface-bg)] text-[var(--text-main)] border border-[var(--border-subtle)]"
                : "bg-blue-600 hover:bg-blue-700 text-white active:scale-[0.98]"
            }`}
          >
            {isEditing ? (
              <>
                <FileText className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>Ver Ficha Ejecutiva</span>
              </>
            ) : (
              <>
                <Edit3 className="h-3.5 w-3.5" strokeWidth={1.8} />
                <span>Editar Propuesta</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
