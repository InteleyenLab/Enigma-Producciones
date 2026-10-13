"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Loader2, RotateCcw, Search, Sparkles } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useContent } from "@/components/content-provider";
import { dict } from "@/lib/i18n";
import { flattenDict } from "@/lib/content-utils";
import { cn } from "@/lib/utils";

type RowStatus = "idle" | "dirty" | "saving" | "saved" | "error";

interface TextRow {
  key: string;
  es: string;
  en: string;
  group: string;
}

/** Etiquetas legibles para los grupos de primer nivel del diccionario. */
const GROUP_LABELS: Record<string, string> = {
  nav: "Navegación",
  hero: "Hero (portada)",
  marquee: "Cinta de servicios",
  home: "Página de inicio",
  services: "Servicios (índice)",
  serviceDetail: "Detalle de servicio",
  quoter: "Cotizador",
  about: "Nosotros",
  faq: "Preguntas frecuentes",
  contact: "Contacto",
  footer: "Pie de página",
  admin: "Panel interno",
  common: "Textos comunes",
};

/**
 * Gestor de TODOS los textos del sitio (ES/EN).
 * Muestra el diccionario completo agrupado + los overrides guardados,
 * con autoguardado por fila, búsqueda y guardado masivo.
 */
export function TextsManager() {
  const { texts, saveText, saveTexts, resetText, refresh } = useContent();
  const { toast } = useToast();
  const [query, setQuery] = useState("");
  const [onlyEdited, setOnlyEdited] = useState(false);
  const [statuses, setStatuses] = useState<Record<string, RowStatus>>({});
  const [values, setValues] = useState<Record<string, { es: string; en: string }>>({});
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  // Filas base: diccionario aplanado ES + EN
  const baseRows = useMemo<TextRow[]>(() => {
    const es = flattenDict(dict.es);
    const en = flattenDict(dict.en);
    const keys = Array.from(new Set([...Object.keys(es), ...Object.keys(en)]));
    return keys.map((key) => ({
      key,
      es: es[key] ?? "",
      en: en[key] ?? "",
      group: key.split(".")[0] ?? "otros",
    }));
  }, []);

  // Claves que existen solo en la BD (creadas con IA u otras sesiones)
  const dbOnlyRows = useMemo<TextRow[]>(() => {
    const rows: TextRow[] = [];
    for (const [key, v] of Object.entries(texts)) {
      if (baseRows.some((r) => r.key === key)) continue;
      rows.push({ key, es: v.es, en: v.en, group: "base de datos" });
    }
    return rows;
  }, [texts, baseRows]);

  // Valores vigentes: override ?? diccionario
  const effective = useMemo(() => {
    const map: Record<string, { es: string; en: string }> = {};
    for (const r of [...baseRows, ...dbOnlyRows]) {
      map[r.key] = texts[r.key] ?? { es: r.es, en: r.en };
    }
    return map;
  }, [baseRows, dbOnlyRows, texts]);

  const allRows = useMemo(() => [...baseRows, ...dbOnlyRows], [baseRows, dbOnlyRows]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allRows.filter((r) => {
      if (onlyEdited && !texts[r.key]) return false;
      if (!q) return true;
      const cur = effective[r.key];
      return (
        r.key.toLowerCase().includes(q) ||
        cur.es.toLowerCase().includes(q) ||
        cur.en.toLowerCase().includes(q)
      );
    });
  }, [allRows, query, onlyEdited, texts, effective]);

  const groups = useMemo(() => {
    const map = new Map<string, TextRow[]>();
    for (const r of filtered) {
      const list = map.get(r.group) ?? [];
      list.push(r);
      map.set(r.group, list);
    }
    return Array.from(map.entries());
  }, [filtered]);

  useEffect(() => {
    return () => {
      for (const t of Object.values(timers.current)) clearTimeout(t);
    };
  }, []);

  const setValue = (key: string, field: "es" | "en", value: string) => {
    setValues((prev) => {
      const next = { ...prev, [key]: { ...(prev[key] ?? effective[key]), [field]: value } };
      scheduleSave(key, next[key]);
      return next;
    });
  };

  const scheduleSave = (key: string, val: { es: string; en: string }) => {
    setStatuses((s) => ({ ...s, [key]: "dirty" }));
    clearTimeout(timers.current[key]);
    timers.current[key] = setTimeout(() => void saveRow(key, val), 900);
  };

  const saveRow = async (key: string, val: { es: string; en: string }) => {
    setStatuses((s) => ({ ...s, [key]: "saving" }));
    const ok = await saveText(key, val.es, val.en);
    setStatuses((s) => ({ ...s, [key]: ok ? "saved" : "error" }));
    if (ok) setTimeout(() => setStatuses((s) => (s[key] === "saved" ? { ...s, [key]: "idle" } : s)), 1600);
  };

  const saveAllDirty = async () => {
    const dirty = Object.entries(statuses).filter(([, st]) => st === "dirty" || st === "error");
    if (dirty.length === 0) {
      toast({ description: "No hay cambios pendientes" });
      return;
    }
    const items = dirty.map(([key]) => ({ key, ...(values[key] ?? effective[key]) }));
    setStatuses((s) => {
      const next = { ...s };
      for (const [key] of dirty) next[key] = "saving";
      return next;
    });
    const ok = await saveTexts(items);
    if (ok) {
      setStatuses((s) => {
        const next = { ...s };
        for (const [key] of dirty) next[key] = "idle";
        return next;
      });
      toast({ description: `${items.length} texto(s) guardado(s) ✓` });
    } else {
      setStatuses((s) => {
        const next = { ...s };
        for (const [key] of dirty) next[key] = "error";
        return next;
      });
      toast({ description: "No se pudo guardar. Verifica tu sesión.", variant: "destructive" });
    }
  };

  const restore = async (key: string) => {
    await resetText(key);
    setValues((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setStatuses((s) => ({ ...s, [key]: "idle" }));
    toast({ description: "Texto restaurado al original" });
  };

  const dirtyCount = Object.values(statuses).filter((s) => s === "dirty" || s === "error").length;
  const editedCount = Object.keys(texts).length;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-semibold text-gold">Textos del sitio</h2>
          <p className="mt-1 text-sm text-foreground/60">
            Todo el contenido en Español e Inglés. Los cambios se guardan automáticamente al escribir.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => void refresh()} className="border-gold/30 text-foreground/80">
            <RotateCcw className="mr-1 h-3.5 w-3.5" aria-hidden /> Recargar
          </Button>
          <Button size="sm" onClick={() => void saveAllDirty()} className={cn("rounded-full font-semibold", dirtyCount > 0 ? "bg-gold text-ink hover:bg-gold-light" : "bg-muted text-muted-foreground")} disabled={dirtyCount === 0}>
            Guardar todo {dirtyCount > 0 ? `(${dirtyCount})` : ""}
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-gold/15 bg-muted/50 p-3">
        <div className="relative min-w-56 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar texto o clave…" className="border-gold/25 bg-background/60 pl-9" />
        </div>
        <label className="flex items-center gap-2 text-sm text-foreground/70">
          <Switch checked={onlyEdited} onCheckedChange={setOnlyEdited} aria-label="Filtrar solo textos editados" />
          Solo editados ({editedCount})
        </label>
      </div>

      {groups.length === 0 && (
        <p className="py-10 text-center text-sm text-muted-foreground">Sin resultados para «{query}»</p>
      )}

      {groups.map(([group, rows]) => (
        <details key={group} className="group rounded-xl border border-gold/15 bg-muted/30" open={group === "hero" || group === "home"}>
          <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3">
            <span className="font-medium text-foreground">
              {GROUP_LABELS[group] ?? (group === "base de datos" ? "Textos adicionales en la base de datos" : group)}
            </span>
            <span className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="rounded-full border border-gold/25 px-2 py-0.5">{rows.length}</span>
              {texts && rows.filter((r) => texts[r.key]).length > 0 && (
                <span className="rounded-full bg-gold/15 px-2 py-0.5 text-gold">
                  {rows.filter((r) => texts[r.key]).length} editado(s)
                </span>
              )}
            </span>
          </summary>
          <div className="divide-y divide-gold/10 border-t border-gold/10">
            {rows.map((r) => (
              <TextRowEditor
                key={r.key}
                row={r}
                value={values[r.key] ?? effective[r.key]}
                overridden={Boolean(texts[r.key])}
                status={statuses[r.key] ?? "idle"}
                onChange={(field, v) => setValue(r.key, field, v)}
                onRestore={() => void restore(r.key)}
              />
            ))}
          </div>
        </details>
      ))}
    </div>
  );
}

function TextRowEditor({
  row,
  value,
  overridden,
  status,
  onChange,
  onRestore,
}: {
  row: TextRow;
  value: { es: string; en: string };
  overridden: boolean;
  status: RowStatus;
  onChange: (field: "es" | "en", v: string) => void;
  onRestore: () => void;
}) {
  return (
    <div className="px-4 py-3">
      <div className="mb-2 flex items-center justify-between gap-2">
        <code className="truncate text-[11px] text-muted-foreground">{row.key}</code>
        <div className="flex items-center gap-2">
          {overridden && (
            <span className="flex items-center gap-1 rounded-full bg-gold/15 px-2 py-0.5 text-[10px] text-gold">
              <Sparkles className="h-3 w-3" aria-hidden /> editado
            </span>
          )}
          <StatusDot status={status} />
          {overridden && (
            <button
              onClick={onRestore}
              className="flex h-6 w-6 items-center justify-center rounded-full border border-gold/25 text-muted-foreground transition-colors hover:bg-gold/10 hover:text-gold"
              title="Restaurar al texto original"
              aria-label={`Restaurar ${row.key}`}
            >
              <RotateCcw className="h-3 w-3" aria-hidden />
            </button>
          )}
        </div>
      </div>
      <div className="grid gap-2 lg:grid-cols-2">
        <div className="space-y-1">
          <Label className="text-[11px] uppercase tracking-wider text-gold/80">Español</Label>
          <Textarea value={value.es} onChange={(e) => onChange("es", e.target.value)} rows={Math.min(4, Math.max(1, Math.ceil(value.es.length / 60)))} className="min-h-9 border-gold/20 bg-background/60 text-sm" />
        </div>
        <div className="space-y-1">
          <Label className="text-[11px] uppercase tracking-wider text-gold/50">English</Label>
          <Textarea value={value.en} onChange={(e) => onChange("en", e.target.value)} rows={Math.min(4, Math.max(1, Math.ceil(value.en.length / 60)))} className="min-h-9 border-gold/20 bg-background/60 text-sm" />
        </div>
      </div>
    </div>
  );
}

function StatusDot({ status }: { status: RowStatus }) {
  if (status === "saving") return <Loader2 className="h-3.5 w-3.5 animate-spin text-gold" aria-label="Guardando" />;
  if (status === "saved") return <Check className="h-3.5 w-3.5 text-emerald-500" aria-label="Guardado" />;
  if (status === "error") return <span className="h-2.5 w-2.5 rounded-full bg-red-500" title="Error al guardar" aria-label="Error" />;
  if (status === "dirty") return <span className="h-2.5 w-2.5 rounded-full bg-amber-400" title="Sin guardar" aria-label="Sin guardar" />;
  return null;
}
