"use client";

import { useCallback, useEffect, useState } from "react";
import { Loader2, Play, Plus, Sparkles, Trash2, Wand2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useContent } from "@/components/content-provider";
import { ANIM_PRESETS, ANIM_SPEEDS, ANIM_DELAYS } from "@/lib/anim-presets";
import { ANIM_TARGETS, parseAnimConfig } from "@/lib/anim-targets";
import { cn } from "@/lib/utils";

interface CustomAnim {
  id: string;
  name: string;
  css: string;
  enabled: boolean;
}

/** Gestor de animaciones: presets por elemento + creación con IA. */
export function AnimationsManager() {
  const { settings, saveSetting, resetSetting } = useContent();
  const { toast } = useToast();
  const [customs, setCustoms] = useState<CustomAnim[]>([]);
  const [prompt, setPrompt] = useState("");
  const [generating, setGenerating] = useState(false);
  const [generated, setGenerated] = useState<{ name: string; css: string } | null>(null);
  const [savingGen, setSavingGen] = useState(false);
  const [genName, setGenName] = useState("");

  const loadCustoms = useCallback(async () => {
    try {
      const r = await fetch("/api/animations", { cache: "no-store" });
      if (!r.ok) return;
      const d = await r.json();
      setCustoms(d.items ?? []);
    } catch {}
  }, []);

  useEffect(() => {
    void loadCustoms();
  }, [loadCustoms]);

  /** Avisa al sitio (otras pestañas) que las animaciones cambiaron. */
  const pingAnims = () => {
    try {
      localStorage.setItem("enigma-anims-version", String(Date.now()));
    } catch {}
  };

  const setTargetConfig = async (targetId: string, value: string | null) => {
    if (value === null) await resetSetting(`anim.${targetId}`);
    else await saveSetting(`anim.${targetId}`, value);
    pingAnims();
  };

  const generate = async () => {
    if (prompt.trim().length < 4) {
      toast({ description: "Describe la animación con unas palabras más", variant: "destructive" });
      return;
    }
    setGenerating(true);
    try {
      const r = await fetch("/api/ai/animation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt }),
      });
      const d = await r.json();
      if (r.ok && d.css) {
        setGenerated({ name: d.name ?? "Animación IA", css: d.css });
        setGenName(d.name ?? "Animación IA");
        toast({ description: "¡Animación generada! Previsualiza y guarda." });
      } else {
        toast({ description: d.error ?? "No se pudo generar", variant: "destructive" });
      }
    } catch {
      toast({ description: "No se pudo contactar a la IA", variant: "destructive" });
    } finally {
      setGenerating(false);
    }
  };

  const saveGenerated = async () => {
    if (!generated) return;
    setSavingGen(true);
    try {
      const r = await fetch("/api/animations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: genName || generated.name, css: generated.css }),
      });
      const d = await r.json();
      if (r.ok) {
        toast({ description: "Animación guardada ✓ — ya puedes asignarla a cualquier elemento" });
        setGenerated(null);
        setPrompt("");
        await loadCustoms();
        pingAnims();
      } else {
        toast({ description: d.error ?? "No se pudo guardar", variant: "destructive" });
      }
    } catch {
      toast({ description: "No se pudo guardar", variant: "destructive" });
    } finally {
      setSavingGen(false);
    }
  };

  const toggleCustom = async (c: CustomAnim) => {
    await fetch("/api/animations", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: c.id, enabled: !c.enabled }),
    });
    await loadCustoms();
    pingAnims();
  };

  const deleteCustom = async (c: CustomAnim) => {
    if (!confirm(`¿Eliminar la animación «${c.name}»? Los elementos que la usaban volverán a la predeterminada.`)) return;
    await fetch(`/api/animations?id=${encodeURIComponent(c.id)}`, { method: "DELETE" });
    await loadCustoms();
    pingAnims();
  };

  const groups = Array.from(new Set(ANIM_TARGETS.map((t) => t.group)));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-gold">Animaciones</h2>
        <p className="mt-1 text-sm text-foreground/60">
          Elige una animación predeterminada para cada elemento del sitio, o crea las tuyas con IA.
        </p>
      </div>

      {/* ===== Creador con IA ===== */}
      <section className="space-y-4 rounded-xl border border-gold/25 bg-gradient-to-br from-gold/10 to-transparent p-5">
        <h3 className="flex items-center gap-2 font-medium text-gold">
          <Wand2 className="h-4 w-4" aria-hidden /> Crear animación con IA
        </h3>
        <p className="text-sm text-foreground/60">
          Describe el efecto que quieres (ej.: «brillo dorado que recorre el texto», «aparición con partículas ascendentes»).
        </p>
        <div className="flex flex-col gap-2 sm:flex-row">
          <Input
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && !generating && void generate()}
            placeholder="Ej.: rebote dorado elegante al aparecer"
            className="border-gold/30 bg-background/60"
            aria-label="Descripción de la animación"
          />
          <Button onClick={() => void generate()} disabled={generating} className="rounded-full bg-gold font-semibold text-ink hover:bg-gold-light">
            {generating ? <Loader2 className="mr-1 h-4 w-4 animate-spin" aria-hidden /> : <Sparkles className="mr-1 h-4 w-4" aria-hidden />}
            {generating ? "Generando…" : "Generar"}
          </Button>
        </div>

        {generated && (
          <div className="space-y-3 rounded-lg border border-gold/25 bg-background/40 p-4">
            <AnimPreview sampleClass="eax-ai" cssToInject={generated.css} />
            <div className="flex flex-col gap-2 sm:flex-row">
              <Input value={genName} onChange={(e) => setGenName(e.target.value)} placeholder="Nombre de la animación" className="border-gold/30 bg-background/60" aria-label="Nombre" />
              <Button onClick={() => void saveGenerated()} disabled={savingGen} className="rounded-full bg-gold font-semibold text-ink hover:bg-gold-light">
                {savingGen ? <Loader2 className="mr-1 h-4 w-4 animate-spin" aria-hidden /> : <Plus className="mr-1 h-4 w-4" aria-hidden />}
                Guardar animación
              </Button>
              <Button variant="outline" onClick={() => setGenerated(null)} className="rounded-full border-gold/30 text-foreground/80">
                Descartar
              </Button>
            </div>
          </div>
        )}
      </section>

      {/* ===== Asignación por elemento ===== */}
      <section className="space-y-4">
        <h3 className="font-medium text-gold">Animación por elemento</h3>
        {groups.map((group) => (
          <details key={group} className="rounded-xl border border-gold/15 bg-muted/30" open>
            <summary className="cursor-pointer list-none px-4 py-3 font-medium text-foreground">{group}</summary>
            <div className="divide-y divide-gold/10 border-t border-gold/10">
              {ANIM_TARGETS.filter((t) => t.group === group).map((target) => {
                const cfg = parseAnimConfig(settings[`anim.${target.id}`]);
                return (
                  <TargetRow
                    key={target.id}
                    targetId={target.id}
                    label={target.label}
                    cfg={cfg}
                    customs={customs}
                    onSave={(value) => void setTargetConfig(target.id, value)}
                  />
                );
              })}
            </div>
          </details>
        ))}
      </section>

      {/* ===== Animaciones guardadas (IA) ===== */}
      <section className="space-y-3">
        <h3 className="font-medium text-gold">Mis animaciones con IA ({customs.length})</h3>
        {customs.length === 0 ? (
          <p className="rounded-xl border border-dashed border-gold/25 px-4 py-6 text-center text-sm text-muted-foreground">
            Aún no has creado animaciones con IA. Usa el generador de arriba — quedarán guardadas aquí para reutilizarlas.
          </p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2">
            {customs.map((c) => (
              <div key={c.id} className={cn("rounded-xl border border-gold/20 bg-muted/40 p-4", !c.enabled && "opacity-50")}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{c.name}</p>
                    <p className="font-mono text-[10px] text-muted-foreground">.eax-ai-{c.id}</p>
                  </div>
                  <Switch checked={c.enabled} onCheckedChange={() => void toggleCustom(c)} aria-label={`Activar ${c.name}`} />
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <AnimPreview sampleClass={`eax-ai-${c.id}`} cssToInject={c.css} />
                  <button
                    onClick={() => void deleteCustom(c)}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-red-900/50 text-red-400/80 transition-colors hover:bg-red-900/30"
                    aria-label={`Eliminar ${c.name}`}
                    title="Eliminar"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

/* ---------------- Fila de configuración de un objetivo ---------------- */

function TargetRow({
  targetId,
  label,
  cfg,
  customs,
  onSave,
}: {
  targetId: string;
  label: string;
  cfg: ReturnType<typeof parseAnimConfig>;
  customs: CustomAnim[];
  onSave: (value: string | null) => void;
}) {
  const isCustom = cfg.preset.startsWith("ai:");
  const presetClass = cfg.preset === "none" ? null : isCustom ? `eax-ai-${cfg.preset.slice(3)}` : `eax-${cfg.preset}`;
  const mods = [cfg.speed === "slow" ? "eax-slow" : cfg.speed === "fast" ? "eax-fast" : "eax-normal", cfg.delay !== "0" ? `eax-d${cfg.delay}` : null, cfg.loop ? "eax-loop" : null].filter(Boolean) as string[];

  const commit = (next: Partial<typeof cfg>) => {
    const merged = { ...cfg, ...next };
    if (merged.preset === "none") onSave(null);
    else onSave(JSON.stringify(merged));
  };

  return (
    <div className="flex flex-wrap items-center gap-3 px-4 py-3">
      <div className="min-w-44 flex-1">
        <p className="text-sm text-foreground">{label}</p>
        <code className="text-[10px] text-muted-foreground">{targetId}</code>
      </div>

      <select
        value={cfg.preset}
        onChange={(e) => commit({ preset: e.target.value })}
        className="h-8 rounded-md border border-gold/25 bg-background/60 px-2 text-xs"
        aria-label={`Animación para ${label}`}
      >
        <option value="none">— Ninguna —</option>
        <optgroup label="Predeterminadas">
          {ANIM_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>{p.label}</option>
          ))}
        </optgroup>
        {customs.length > 0 && (
          <optgroup label="Mis animaciones IA">
            {customs.map((c) => (
              <option key={c.id} value={`ai:${c.id}`}>{c.name}</option>
            ))}
          </optgroup>
        )}
      </select>

      {cfg.preset !== "none" && (
        <>
          <select
            value={cfg.speed}
            onChange={(e) => commit({ speed: e.target.value as typeof cfg.speed })}
            className="h-8 rounded-md border border-gold/25 bg-background/60 px-2 text-xs"
            aria-label={`Velocidad para ${label}`}
          >
            {ANIM_SPEEDS.map((s) => (
              <option key={s.value} value={s.value}>{s.label}</option>
            ))}
          </select>
          <select
            value={cfg.delay}
            onChange={(e) => commit({ delay: e.target.value })}
            className="h-8 rounded-md border border-gold/25 bg-background/60 px-2 text-xs"
            aria-label={`Retardo para ${label}`}
          >
            {ANIM_DELAYS.map((d) => (
              <option key={d.value} value={d.value}>{d.label}</option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 text-xs text-foreground/70">
            <Switch checked={cfg.loop} onCheckedChange={(v) => commit({ loop: v })} aria-label={`Repetir ${label}`} />
            Bucle
          </label>
          <AnimPreview sampleClass={[presetClass, ...mods].join(" ")} cssToInject={null} />
        </>
      )}
    </div>
  );
}

/* ---------------- Caja de previsualización ---------------- */

/** Muestra una animación sobre una muestra dorada; el botón la repite. */
function AnimPreview({ sampleClass, cssToInject }: { sampleClass: string | null; cssToInject: string | null }) {
  const [replayKey, setReplayKey] = useState(0);

  return (
    <div className="flex items-center gap-2">
      <div className="flex h-12 w-24 items-center justify-center overflow-hidden rounded-lg border border-gold/20 bg-[#0b0a08]">
        {cssToInject && <style dangerouslySetInnerHTML={{ __html: cssToInject }} />}
        {sampleClass ? (
          <span key={replayKey} className={cn("font-serif text-sm font-semibold text-[#c9a227]", sampleClass)}>
            ENIGMA
          </span>
        ) : (
          <span className="font-serif text-sm font-semibold text-[#c9a227]">ENIGMA</span>
        )}
      </div>
      <button
        onClick={() => setReplayKey((k) => k + 1)}
        className="flex h-8 w-8 items-center justify-center rounded-full border border-gold/30 text-gold transition-colors hover:bg-gold/10"
        aria-label="Reproducir animación"
        title="Ver de nuevo"
      >
        <Play className="h-3.5 w-3.5" aria-hidden />
      </button>
    </div>
  );
}
