"use client";

import {
  History,
  CheckCircle2,
  FilePlus2,
  FileEdit,
  RotateCcw,
  Copy,
  Check,
  ExternalLink,
  UserCheck,
  Eye,
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { cop, quoteNumberLabel } from "@/lib/quote";
import type { QuoteVersionEntry } from "@/lib/quote-versions";

interface QuoteTimelineDrawerProps {
  quote: {
    id: string;
    number: number;
    status: string;
    createdAt: string | Date;
    updatedAt: string | Date;
    dueDate?: string | null;
    issueDate?: string | null;
    shareToken?: string | null;
  };
  versions?: QuoteVersionEntry[];
  previewVersionNumber?: number | null;
  onSelectVersion?: (v: QuoteVersionEntry | null) => void;
  onRestoreVersion?: (v: QuoteVersionEntry) => void;
  restoring?: boolean;
  shareUrl: string;
}

export function QuoteTimelineDrawer({
  quote,
  versions = [],
  previewVersionNumber = null,
  onSelectVersion,
  onRestoreVersion,
  restoring = false,
  shareUrl,
}: QuoteTimelineDrawerProps) {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast({
        title: "Enlace copiado",
        description: "Enlace público copiado al portapapeles.",
      });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast({
        title: "Error al copiar",
        description: "No se pudo copiar el enlace.",
        variant: "destructive",
      });
    }
  };

  // Ordenar de la versión más reciente a la inicial (vN ... v1)
  const orderedVersions = [...versions].sort((a, b) => b.version - a.version);
  const latestVersionNum = orderedVersions[0]?.version ?? 1;

  return (
    <div className="space-y-4">
      {/* Tarjeta de Línea de Tiempo Visual y Control de Versiones */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-5 shadow-2xs">
        <div className="mb-4 flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-[var(--primary,#1d4ed8)]" />
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-[var(--text-main)]">
              Historial de Versiones ({orderedVersions.length})
            </h3>
          </div>
          <span className="rounded-full bg-blue-600/10 border border-blue-500/30 px-2 py-0.5 font-mono text-[10px] font-bold text-[var(--primary,#1d4ed8)]">
            v{latestVersionNum} Vigente
          </span>
        </div>

        <p className="mb-4 text-[11px] text-[var(--text-muted)] leading-relaxed">
          Cada modificación genera una versión inmutable en la base de datos detallando qué cambió, cuándo y quién la realizó.
        </p>

        {/* Línea de Tiempo de Versiones */}
        <div className="relative pl-6 space-y-5 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[var(--border-subtle)] max-h-[520px] overflow-y-auto pr-1">
          {orderedVersions.map((ver) => {
            const isLatest = ver.version === latestVersionNum;
            const isPreviewing = previewVersionNumber === ver.version;

            const Icon =
              ver.actionType === "creacion"
                ? FilePlus2
                : ver.actionType === "restauracion"
                ? RotateCcw
                : ver.actionType === "estado"
                ? CheckCircle2
                : FileEdit;

            const dotCls = isLatest
              ? "text-white bg-[var(--primary,#1d4ed8)] border-[var(--primary,#1d4ed8)]"
              : "text-[var(--text-main)] bg-[var(--surface-bg)] border-[var(--border-subtle)]";

            return (
              <div
                key={ver.id}
                className={`relative rounded-xl border p-3 transition ${
                  isPreviewing
                    ? "border-amber-500 bg-amber-500/10"
                    : isLatest
                    ? "border-blue-500/30 bg-blue-500/5"
                    : "border-[var(--border-subtle)] bg-[var(--surface-bg)]/60"
                }`}
              >
                {/* Nodo de la línea de tiempo */}
                <div
                  className={`absolute -left-[25px] top-3 flex h-5 w-5 items-center justify-center rounded-full border ${dotCls}`}
                >
                  <Icon className="h-2.5 w-2.5" />
                </div>

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <div className="flex items-center gap-1.5">
                      <span className="rounded bg-[var(--card)] border border-[var(--border-subtle)] px-1.5 py-0.5 font-mono text-[10px] font-extrabold text-[var(--text-main)]">
                        v{ver.version}
                      </span>
                      <span className="text-xs font-bold text-[var(--text-main)]">
                        {ver.actionType === "creacion"
                          ? "Emisión inicial"
                          : ver.actionType === "restauracion"
                          ? "Versión restaurada"
                          : ver.actionType === "estado"
                          ? "Cambio de estado"
                          : "Modificación de propuesta"}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] font-bold text-[var(--primary,#1d4ed8)]">
                      ${cop(ver.snapshot?.totalCop || 0)}
                    </span>
                  </div>

                  {/* Autor y Fecha */}
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] text-[var(--text-muted)]">
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--text-main)]">
                      <UserCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                      {ver.authorName} ({ver.authorRole})
                    </span>
                    <span>•</span>
                    <span className="font-mono">{ver.createdAtLabel}</span>
                  </div>

                  {/* Lista exacta de modificaciones */}
                  {Array.isArray(ver.changes) && ver.changes.length > 0 && (
                    <ul className="space-y-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--card)] p-2 text-[11px] text-[var(--text-main)]">
                      {ver.changes.map((chg, idx) => (
                        <li key={idx} className="leading-snug flex items-start gap-1.5">
                          <span className="text-[var(--primary,#1d4ed8)] font-bold">•</span>
                          <span>{chg}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                  {/* Acciones de versión (Ver / Restaurar) */}
                  {onSelectVersion && (
                    <div className="flex items-center justify-end gap-2 pt-1">
                      {!isLatest && (
                        <>
                          <button
                            type="button"
                            onClick={() =>
                              onSelectVersion(isPreviewing ? null : ver)
                            }
                            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--card)] px-2.5 py-1 text-[10px] font-bold text-[var(--text-main)] hover:bg-[var(--card-hover)] transition cursor-pointer"
                          >
                            <Eye className="h-3 w-3" />
                            <span>
                              {isPreviewing ? "Cerrar vista" : "Ver versión"}
                            </span>
                          </button>
                          {onRestoreVersion && (
                            <button
                              type="button"
                              disabled={restoring}
                              onClick={() => onRestoreVersion(ver)}
                              className="inline-flex items-center gap-1 rounded-lg bg-[var(--primary,#1d4ed8)] px-2.5 py-1 text-[10px] font-bold text-white hover:bg-[var(--primary-hover,#1e40af)] disabled:opacity-50 transition cursor-pointer"
                            >
                              <RotateCcw className="h-3 w-3" />
                              <span>Restaurar</span>
                            </button>
                          )}
                        </>
                      )}
                      {isLatest && (
                        <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                          Versión actual activa
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Tarjeta de Acceso y Enlace de Cliente */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[var(--text-main)]">
            Enlace Público de Cliente
          </span>
          <span className="text-[10px] text-emerald-700 dark:text-emerald-300 font-bold bg-emerald-500/12 px-2 py-0.5 rounded border border-emerald-500/30">
            Activo
          </span>
        </div>

        <p className="text-[11px] text-[var(--text-muted)] leading-relaxed">
          Enlace interactivo exclusivo para enviar al cliente por WhatsApp o correo. Muestra siempre la última versión vigente.
        </p>

        <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-1.5">
          <input
            type="text"
            readOnly
            value={shareUrl}
            className="w-full bg-transparent px-2 font-mono text-[11px] text-[var(--text-muted)] outline-none truncate select-all"
          />
          <button
            type="button"
            onClick={handleCopy}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--card)] text-[var(--text-main)] hover:bg-[var(--card-hover)] transition cursor-pointer shadow-2xs"
            title="Copiar enlace"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
          </button>
        </div>

        <a
          href={shareUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="flex w-full items-center justify-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--card)] py-2 text-xs font-bold text-[var(--text-main)] hover:bg-[var(--card-hover)] transition"
        >
          <span>Abrir vista de cliente</span>
          <ExternalLink className="h-3 w-3 text-[var(--text-muted)]" />
        </a>
      </div>

      {/* Ficha Técnica Rápida */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 text-[11px] space-y-2 text-[var(--text-muted)]">
        <div className="flex justify-between">
          <span>Consecutivo Oficial:</span>
          <span className="font-mono font-bold text-[var(--text-main)]">
            {quoteNumberLabel(quote.number)}
          </span>
        </div>
        <div className="flex justify-between">
          <span>Tarifa IVA:</span>
          <span className="font-mono text-[var(--text-main)]">19% (Ley colombiana)</span>
        </div>
        <div className="flex justify-between">
          <span>Formato Documental:</span>
          <span className="text-[var(--text-main)] font-medium">
            Hoja Oficio (216 × 356 mm)
          </span>
        </div>
      </div>
    </div>
  );
}
