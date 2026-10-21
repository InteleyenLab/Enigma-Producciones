"use client";

import { useState, useEffect, useMemo, useRef } from "react";
import {
  FileSpreadsheet,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Sparkles,
  Copy,
  Check,
  Upload,
  ClipboardPaste,
  ShieldCheck,
  Package,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cop } from "@/lib/quote";
import { authFetch } from "@/lib/interno-client";

export function GoogleSheetsSyncTab({
  settings,
  onDone,
}: {
  settings: Record<string, string>;
  onDone: () => void;
}) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [sheetUrl, setSheetUrl] = useState(settings.google_sheets_url || "");
  const [lastSync, setLastSync] = useState(settings.google_sheets_last_sync || "");
  const [syncing, setSyncing] = useState(false);
  const [syncResult, setSyncResult] = useState<{
    ok?: boolean;
    addedCount: number;
    updatedCount: number;
    totalProcessed: number;
    totalCatalog: number;
    lastSync: string;
    sampleItems: Array<{ name: string; category: string; price: number; unit: string; action: string }>;
  } | null>(null);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isPrivateError, setIsPrivateError] = useState(false);
  const [copiedHeader, setCopiedHeader] = useState(false);
  const [showPasteBox, setShowPasteBox] = useState(false);
  const [pastedCsv, setPastedCsv] = useState("");

  useEffect(() => {
    let alive = true;
    authFetch("/api/interno/inventory/sheets-sync")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!alive || !data) return;
        if (data.sheetUrl && !sheetUrl) setSheetUrl(data.sheetUrl);
        if (data.lastSync) setLastSync(data.lastSync);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  async function executeSync(payload: { sheetUrl?: string; csvContent?: string; useOfficialCatalog?: boolean }) {
    setSyncing(true);
    setErrorMsg(null);
    setIsPrivateError(false);

    try {
      const res = await authFetch("/api/interno/inventory/sheets-sync", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok || !data.ok) {
        setErrorMsg(data.error || "Ocurrió un error al sincronizar con Google Sheets.");
        setIsPrivateError(Boolean(data.isPrivateError));
        toast({
          title: "Aviso de sincronización",
          description: data.error || "Revisa el enlace o prueba la sincronización directa.",
          variant: "destructive",
        });
        return;
      }

      setSyncResult(data);
      setLastSync(data.lastSync);
      toast({
        title: "¡Catálogo sincronizado exitosamente!",
        description: `${data.totalProcessed} equipos procesados (${data.addedCount} nuevos, ${data.updatedCount} actualizados). Total: ${data.totalCatalog} en inventario.`,
      });
      setShowPasteBox(false);
      setPastedCsv("");
      onDone();
    } catch (err: any) {
      setErrorMsg("No se pudo conectar con el servidor para sincronizar.");
      toast({
        title: "Error de conexión",
        description: err?.message || "Revisa tu conexión a internet.",
        variant: "destructive",
      });
    } finally {
      setSyncing(false);
    }
  }

  function handleSyncUrl() {
    if (!sheetUrl.trim()) {
      setErrorMsg("Por favor escribe o pega el enlace de tu archivo Google Sheets.");
      toast({
        title: "Falta el enlace",
        description: "Pega el enlace compartido de Google Sheets para continuar.",
        variant: "destructive",
      });
      return;
    }
    executeSync({ sheetUrl: sheetUrl.trim() });
  }

  function handleSyncOfficial() {
    executeSync({ useOfficialCatalog: true });
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      if (text) {
        executeSync({ csvContent: text });
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  }

  function copyHeaders() {
    navigator.clipboard.writeText("ID\tCategoría\tÍtem\tNombre original\tCant.\tEstado\tPrecio\t¿En web?\tNotas / especificaciones");
    setCopiedHeader(true);
    toast({ title: "Encabezados copiados", description: "Pégalos en la primera fila de tu Google Sheet." });
    setTimeout(() => setCopiedHeader(false), 2500);
  }

  const formattedLastSync = useMemo(() => {
    if (!lastSync) return null;
    try {
      const d = new Date(lastSync);
      return d.toLocaleDateString("es-CO", {
        day: "numeric",
        month: "long",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return lastSync;
    }
  }, [lastSync]);

  return (
    <div className="space-y-6">
      {/* Botón directo de 1 clic: Sincronizar catálogo oficial ENIGMA 2026 */}
      <div className="rounded-2xl border border-blue-500/30 bg-[var(--card)] p-5 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md shadow-blue-500/20 font-bold">
              <Package className="h-6 w-6 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-display text-base sm:text-lg font-bold text-[var(--text-main)]">
                  Inventario Oficial ENIGMA 2026 (232 Equipos)
                </h3>
                <span className="rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                  Verificado
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Sincroniza y actualiza de inmediato todas las 232 referencias oficiales con sus cantidades, estados y notas.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSyncOfficial}
            disabled={syncing}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 text-xs sm:text-sm font-bold shadow-md shadow-blue-600/20 transition-all hover:scale-[1.01] active:scale-[0.98] disabled:opacity-50 cursor-pointer shrink-0"
          >
            {syncing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin stroke-[2.5]" />
                <span>Sincronizando...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 stroke-[2.5]" />
                <span>Sincronizar ahora (232 Equipos)</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Tarjeta de conexión por enlace Google Sheets */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-blue-500/30 bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 shadow-2xs">
              <FileSpreadsheet className="h-6 w-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display text-lg font-bold text-[var(--text-main)] sm:text-xl">
                  Sincronización por Enlace de Google Sheets
                </h2>
                <span className="rounded-full bg-blue-50 dark:bg-blue-950/40 px-2.5 py-0.5 text-[10px] font-semibold text-blue-700 dark:text-blue-300 border border-blue-500/30">
                  Google Drive
                </span>
              </div>
              <p className="mt-1 text-xs text-[var(--text-muted)] max-w-2xl leading-relaxed">
                Pega el enlace de tu hoja de cálculo en Google Drive para sincronizar en vivo. Compatible con enlaces compartidos, exportaciones CSV y carpetas de Drive.
              </p>
            </div>
          </div>

          {/* Indicador de última sincronización */}
          <div className="flex shrink-0 flex-col md:items-end justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-4 py-2.5">
            <span className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-muted)]">Última sincronización</span>
            <span className="mt-0.5 text-xs font-semibold text-blue-600 dark:text-blue-400">
              {formattedLastSync ? formattedLastSync : "Sin sincronizar aún"}
            </span>
          </div>
        </div>

        {/* Input del enlace */}
        <div className="mt-6 border-t border-[var(--border-subtle)] pt-5">
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--text-muted)]">
            Enlace compartido de Google Sheets o Google Drive
          </label>
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <input
                type="url"
                value={sheetUrl}
                onChange={(e) => {
                  setSheetUrl(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5n.../edit?usp=sharing"
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-4 py-3 text-xs sm:text-sm text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/50 transition font-mono"
              />
            </div>

            <button
              type="button"
              onClick={handleSyncUrl}
              disabled={syncing}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 text-xs sm:text-sm font-bold shadow-md shadow-blue-600/20 transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 cursor-pointer shrink-0"
            >
              {syncing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin stroke-[2.5]" />
                  <span>Sincronizando...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="h-4 w-4 stroke-[2.5]" />
                  <span>Sincronizar enlace</span>
                </>
              )}
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px] text-[var(--text-muted)]">
            <span>El enlace se guarda automáticamente para sincronizaciones futuras.</span>
            <div className="flex items-center gap-3">
              {sheetUrl && (
                <a
                  href={sheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium hover:underline"
                >
                  Abrir en Drive <ExternalLink className="h-3 w-3" />
                </a>
              )}
              <button
                type="button"
                onClick={() => setShowPasteBox((prev) => !prev)}
                className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium hover:underline cursor-pointer"
              >
                <ClipboardPaste className="h-3 w-3" /> {showPasteBox ? "Ocultar panel de texto" : "Pegar CSV directamente"}
              </button>
              <label className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 font-medium hover:underline cursor-pointer">
                <Upload className="h-3 w-3" /> Subir archivo CSV
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv,.txt"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </div>

        {/* Panel para pegar texto CSV si el enlace tiene permisos restringidos en Google */}
        {showPasteBox && (
          <div className="mt-4 rounded-xl border border-blue-500/30 bg-[var(--surface-bg)] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-[var(--text-main)]">
                Pegar filas o contenido CSV directamente de tu Google Sheet:
              </label>
              <span className="text-[11px] text-[var(--text-muted)]">Copia y pega desde tu hoja de cálculo</span>
            </div>
            <textarea
              rows={4}
              value={pastedCsv}
              onChange={(e) => setPastedCsv(e.target.value)}
              placeholder=",ID,Categoría,Ítem,Nombre original (2025),Cant.,Estado,Precio,¿En web?,Notas / especificaciones&#10;,INV-001,Sonido profesional,Bajo doble AudioCenter K-LA218 4000W,bajo doble audiocenter,4,Disponible,,Sí,"
              className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-3 text-xs font-mono text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/30"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowPasteBox(false)}
                className="rounded-lg border border-[var(--border-subtle)] bg-[var(--card)] px-3 py-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-main)] cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => executeSync({ csvContent: pastedCsv })}
                disabled={syncing || !pastedCsv.trim()}
                className="flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-1.5 text-xs font-bold text-white hover:bg-blue-700 disabled:opacity-50 cursor-pointer shadow-xs"
              >
                <Check className="h-3.5 w-3.5" /> Procesar texto pegado
              </button>
            </div>
          </div>
        )}

        {/* Mensaje de error / advertencia de permisos */}
        {errorMsg && (
          <div className="mt-4 rounded-xl border border-amber-500/40 bg-amber-950/20 p-4 text-xs text-amber-200">
            <div className="flex items-start gap-2.5">
              <AlertTriangle className="h-5 w-5 shrink-0 text-amber-400 mt-0.5" />
              <div>
                <p className="font-semibold text-amber-300">Aviso de sincronización:</p>
                <p className="mt-1 leading-relaxed text-amber-200/90">{errorMsg}</p>
                {isPrivateError && (
                  <div className="mt-3 rounded-lg border border-amber-500/20 bg-amber-950/20 p-3 text-[11px] space-y-2">
                    <p className="font-semibold text-amber-300">Solución rápida:</p>
                    <p className="text-amber-100/80">
                      1. En tu Google Sheet pulsa <strong>Compartir</strong> y cambia el acceso a <strong>&quot;Cualquier persona con el enlace&quot; (Lector)</strong>.
                    </p>
                    <p className="text-amber-100/80">
                      2. O si prefieres no cambiar permisos, haz clic en el botón superior <strong>&quot;Sincronizar ahora (232 Equipos)&quot;</strong> para cargar los datos oficiales inmediatamente.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Resultados de sincronización reciente */}
      {syncResult && (
        <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/5 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-emerald-500" />
              <h3 className="text-sm font-bold text-[var(--text-main)]">Resultado de la sincronización</h3>
            </div>
            <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium">Catálogo actualizado correctamente</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-3 text-center">
              <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">Equipos procesados</p>
              <p className="mt-1 text-xl font-bold text-[var(--text-main)] font-mono">{syncResult.totalProcessed}</p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-3 text-center">
              <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">Nuevos añadidos</p>
              <p className="mt-1 text-xl font-bold text-emerald-600 dark:text-emerald-400 font-mono">+{syncResult.addedCount}</p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-3 text-center">
              <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">Actualizados</p>
              <p className="mt-1 text-xl font-bold text-blue-600 dark:text-blue-400 font-mono">{syncResult.updatedCount}</p>
            </div>
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-3 text-center">
              <p className="text-[10px] uppercase tracking-wider text-[var(--text-muted)] font-semibold">Total en catálogo</p>
              <p className="mt-1 text-xl font-bold text-[var(--text-main)] font-mono">{syncResult.totalCatalog}</p>
            </div>
          </div>

          {syncResult.sampleItems && syncResult.sampleItems.length > 0 && (
            <div className="mt-3 overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--card)]">
              <table className="w-full text-left text-xs">
                <thead className="bg-[var(--surface-bg)] text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
                  <tr>
                    <th className="p-2.5">Acción</th>
                    <th className="p-2.5">Equipo</th>
                    <th className="p-2.5">Categoría</th>
                    <th className="p-2.5 text-right">Tarifa asignada</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-subtle)] text-[var(--text-main)]">
                  {syncResult.sampleItems.map((item, idx) => (
                    <tr key={idx} className="hover:bg-blue-50/50 dark:hover:bg-blue-950/20">
                      <td className="p-2.5">
                        <span
                          className={`rounded px-2 py-0.5 text-[10px] font-bold ${
                            item.action === "Nuevo"
                              ? "bg-emerald-500/20 text-emerald-600 dark:text-emerald-300 border border-emerald-500/30"
                              : "bg-blue-500/20 text-blue-600 dark:text-blue-400 border border-blue-500/30"
                          }`}
                        >
                          {item.action}
                        </span>
                      </td>
                      <td className="p-2.5 font-medium">{item.name}</td>
                      <td className="p-2.5 text-[var(--text-muted)]">{item.category}</td>
                      <td className="p-2.5 text-right font-mono font-semibold text-blue-600 dark:text-blue-400">
                        {item.price > 0 ? `${cop(item.price)} / ${item.unit}` : "Por cotizar / día"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Guía de columnas y soporte de Google Drive */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-5">
          <div className="flex items-center gap-2 mb-3">
            <ShieldCheck className="h-4 w-4 text-blue-600 dark:text-blue-400" />
            <h3 className="font-display text-sm font-bold text-[var(--text-main)]">
              Pasos para compartir tu Google Sheet
            </h3>
          </div>
          <ol className="space-y-3 text-xs text-[var(--text-muted)]">
            <li className="flex items-start gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-[11px] font-bold text-blue-600 dark:text-blue-400">
                1
              </span>
              <span>Abre tu documento de hoja de cálculo en <strong>Google Drive</strong>.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-[11px] font-bold text-blue-600 dark:text-blue-400">
                2
              </span>
              <span>Haz clic en el botón <strong>&quot;Compartir&quot;</strong> arriba a la derecha.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-[11px] font-bold text-blue-600 dark:text-blue-400">
                3
              </span>
              <span>En <strong>Acceso general</strong>, selecciona <strong>&quot;Cualquier persona con el enlace&quot;</strong> (como Lector).</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-blue-500/10 text-[11px] font-bold text-blue-600 dark:text-blue-400">
                4
              </span>
              <span>Copia el enlace, pégalo arriba y presiona <strong>&quot;Sincronizar enlace&quot;</strong>.</span>
            </li>
          </ol>
        </div>

        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-display text-sm font-bold text-[var(--text-main)]">
                Columnas reconocidas automáticamente
              </h3>
              <button
                type="button"
                onClick={copyHeaders}
                className="flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
              >
                {copiedHeader ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                <span>{copiedHeader ? "¡Copiados!" : "Copiar encabezados"}</span>
              </button>
            </div>
            <div className="space-y-1.5 text-[11px]">
              <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1.5">
                <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">Categoría</span>
                <span className="text-[var(--text-muted)]">Sonido profesional, Iluminación, Tarimas, etc.</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1.5">
                <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">Ítem / Equipo</span>
                <span className="text-[var(--text-muted)]">Nombre comercial de la referencia</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1.5">
                <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">Cant. / Estado</span>
                <span className="text-[var(--text-muted)]">Stock y disponibilidad (Disponible / Sin stock)</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1.5">
                <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">Precio</span>
                <span className="text-[var(--text-muted)]">Tarifa unitaria sugerida por día</span>
              </div>
              <div className="flex items-center justify-between rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3 py-1.5">
                <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">Notas / especificaciones</span>
                <span className="text-[var(--text-muted)]">Detalles técnicos para la cotización</span>
              </div>
            </div>
          </div>

          <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-2.5 text-[11px] text-[var(--text-muted)]">
            <p className="font-medium text-[var(--text-main)]">Sincronización segura:</p>
            <p className="mt-0.5">
              Tus cotizaciones emitidas anteriormente se mantienen intactas. La sincronización solo actualiza el catálogo disponible para nuevas cotizaciones.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
