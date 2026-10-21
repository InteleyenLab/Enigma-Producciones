"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { History, RotateCcw, Eye } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { authFetch } from "@/lib/interno-client";
import { QuoteExecutiveHeader } from "./quote-executive-header";
import { QuoteSummaryCards } from "./quote-summary-cards";
import { QuoteCategoryAccordion } from "./quote-category-accordion";
import { QuoteTimelineDrawer } from "./quote-timeline-drawer";
import { QuoteEditor } from "./quote-editor";
import {
  parseItems,
  type QuoteItem,
  type InventoryEntry,
  type QuoteStatus,
} from "@/lib/quote";
import type { QuoteVersionEntry } from "@/lib/quote-versions";

interface QuoteDetailViewProps {
  quote: {
    id: string;
    number: number;
    clientCode: string;
    clientName: string;
    clientPhone?: string | null;
    clientEmail?: string | null;
    eventType?: string | null;
    eventDate: string;
    venue: string;
    issueDate: string;
    dueDate?: string | null;
    items: string;
    extras: string;
    terms?: string | null;
    notes?: string | null;
    status: string;
    shareToken: string | null;
    createdAt: string;
    updatedAt: string;
  };
  versions?: QuoteVersionEntry[];
  inventory: InventoryEntry[];
  settings: {
    ivaRate: number;
    validityDays: number;
    termsDefault: string;
  };
  shareToken: string;
  origin: string;
  sessionToken?: string;
  initialMode?: "view" | "edit";
}

export function QuoteDetailView({
  quote,
  versions = [],
  inventory,
  settings,
  shareToken,
  origin,
  sessionToken,
  initialMode = "view",
}: QuoteDetailViewProps) {
  const router = useRouter();
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(initialMode === "edit");
  const [currentStatus, setCurrentStatus] = useState<QuoteStatus>(
    (quote.status as QuoteStatus) || "borrador"
  );
  const [previewVersion, setPreviewVersion] =
    useState<QuoteVersionEntry | null>(null);
  const [restoring, setRestoring] = useState(false);

  const liveItems: QuoteItem[] = parseItems(quote.items);
  const liveExtras: QuoteItem[] = parseItems(quote.extras);

  // Si el usuario está inspeccionando una versión histórica desde la línea de tiempo, mostrar su snapshot
  const activeSnap = previewVersion ? previewVersion.snapshot : null;
  const parsedItems: QuoteItem[] = activeSnap ? activeSnap.items : liveItems;
  const parsedExtras: QuoteItem[] = activeSnap ? activeSnap.extras : liveExtras;
  const shareUrl = `${origin}/cotizacion/${shareToken}`;

  async function handleRestoreVersion(ver: QuoteVersionEntry) {
    setRestoring(true);
    try {
      const r = await authFetch(`/api/interno/quotes/${quote.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "restore_version",
          version: ver.version,
        }),
      });
      if (!r.ok) throw new Error();
      toast({
        title: `Versión ${ver.version} restaurada`,
        description:
          "Se creó una nueva versión en la línea de tiempo conservando todo el historial.",
      });
      setPreviewVersion(null);
      router.refresh();
    } catch {
      toast({
        title: "No se pudo restaurar la versión",
        variant: "destructive",
      });
    } finally {
      setRestoring(false);
    }
  }

  return (
    <div className="flex flex-col min-h-screen bg-[var(--surface-bg)]">
      {/* Encabezado Ejecutivo */}
      <QuoteExecutiveHeader
        quote={{
          id: quote.id,
          number: quote.number,
          clientCode: quote.clientCode,
          clientName: activeSnap ? activeSnap.clientName : quote.clientName,
          status: currentStatus,
          shareToken,
        }}
        shareUrl={shareUrl}
        isEditing={isEditing}
        onToggleEdit={() => {
          setPreviewVersion(null);
          setIsEditing(!isEditing);
        }}
        onStatusChange={(newStatus) => {
          setCurrentStatus(newStatus);
          router.refresh();
        }}
        sessionToken={sessionToken}
      />

      <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Banner de Inspección de Versión Histórica */}
          {previewVersion && !isEditing && (
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs">
              <div className="flex items-center gap-2.5">
                <Eye className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
                <div>
                  <p className="font-bold text-[var(--text-main)]">
                    Inspeccionando Versión Histórica v{previewVersion.version} (
                    {previewVersion.createdAtLabel})
                  </p>
                  <p className="text-[var(--text-muted)]">
                    Autor: {previewVersion.authorName} ({previewVersion.authorRole}) ·{" "}
                    {previewVersion.summary}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPreviewVersion(null)}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-3 py-1.5 font-bold text-[var(--text-main)] hover:bg-[var(--card-hover)] transition cursor-pointer"
                >
                  Volver a versión actual
                </button>
                <button
                  type="button"
                  disabled={restoring}
                  onClick={() => handleRestoreVersion(previewVersion)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary,#1d4ed8)] px-3.5 py-1.5 font-bold text-white hover:bg-[var(--primary-hover,#1e40af)] disabled:opacity-50 transition cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>
                    {restoring
                      ? "Restaurando…"
                      : `Restaurar v${previewVersion.version} como versión vigente`}
                  </span>
                </button>
              </div>
            </div>
          )}

          {isEditing ? (
            /* Modo Edición Completa con QuoteEditor (Genera Nueva Versión al Guardar) */
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 bg-[var(--card)] p-4 rounded-xl border border-[var(--border-subtle)]">
                <div className="flex items-start gap-3">
                  <History className="h-5 w-5 text-[var(--primary,#1d4ed8)] shrink-0 mt-0.5" />
                  <div>
                    <h2 className="text-sm font-bold text-[var(--text-main)]">
                      Editor de Cotización #{quote.number} · Control de Versiones Activo (v
                      {versions.length + 1})
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      Cualquier cambio que guardes creará automáticamente la{" "}
                      <strong>Versión {versions.length + 1}</strong> en la Línea de Tiempo sin
                      sobrescribir las versiones anteriores.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1.5 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--card-hover)] transition cursor-pointer"
                >
                  Volver a Vista Ejecutiva
                </button>
              </div>

              <QuoteEditor
                initial={{
                  id: quote.id,
                  number: quote.number,
                  clientCode: quote.clientCode,
                  clientName: quote.clientName,
                  clientPhone: quote.clientPhone ?? "",
                  clientEmail: quote.clientEmail ?? "",
                  eventType: quote.eventType ?? "",
                  eventDate: quote.eventDate,
                  venue: quote.venue,
                  issueDateLabel: quote.issueDate,
                  dueDate: quote.dueDate ?? "",
                  items: liveItems,
                  extras: liveExtras,
                  terms: quote.terms ?? "",
                  notes: quote.notes ?? "",
                  status: currentStatus,
                }}
                inventory={inventory}
                ivaRate={settings.ivaRate}
                validityDays={settings.validityDays}
                termsDefault={settings.termsDefault}
              />
            </div>
          ) : (
            /* Modo Vista Ejecutiva con Línea de Tiempo Visual de Versiones */
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 items-start">
              {/* Columna Principal Izquierda (8 cols) */}
              <div className="space-y-6 lg:col-span-8">
                <QuoteSummaryCards
                  quote={{
                    clientCode: quote.clientCode,
                    clientName: activeSnap ? activeSnap.clientName : quote.clientName,
                    clientPhone: activeSnap ? activeSnap.clientPhone : quote.clientPhone,
                    clientEmail: activeSnap ? activeSnap.clientEmail : quote.clientEmail,
                    eventType: activeSnap ? activeSnap.eventType : quote.eventType,
                    eventDate: activeSnap ? activeSnap.eventDate : quote.eventDate,
                    venue: activeSnap ? activeSnap.venue : quote.venue,
                    issueDate: quote.issueDate,
                    dueDate: activeSnap ? activeSnap.dueDate : quote.dueDate,
                  }}
                  sessionToken={sessionToken}
                />

                <QuoteCategoryAccordion
                  items={parsedItems}
                  extras={parsedExtras}
                  ivaRate={settings.ivaRate}
                  terms={activeSnap ? activeSnap.terms : quote.terms}
                  notes={activeSnap ? activeSnap.notes : quote.notes}
                />
              </div>

              {/* Columna Lateral Derecha (4 cols): Línea de Tiempo Visual de Versiones */}
              <div className="space-y-6 lg:col-span-4 sticky top-6">
                <QuoteTimelineDrawer
                  quote={{
                    id: quote.id,
                    number: quote.number,
                    status: currentStatus,
                    createdAt: quote.createdAt,
                    updatedAt: quote.updatedAt,
                    dueDate: quote.dueDate,
                    issueDate: quote.issueDate,
                    shareToken,
                  }}
                  versions={versions}
                  previewVersionNumber={previewVersion?.version ?? null}
                  onSelectVersion={(v) => setPreviewVersion(v)}
                  onRestoreVersion={(v) => handleRestoreVersion(v)}
                  restoring={restoring}
                  shareUrl={shareUrl}
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
