"use client";

import { cloneElement, useCallback, useEffect, useState, type ElementType, type ReactElement, type ReactNode } from "react";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Check, Camera, ExternalLink, Eye, EyeOff, Loader2, Pencil, RotateCcw, Sparkles, Upload, Wand2, X } from "lucide-react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/components/lang-provider";
import { useContent } from "@/components/content-provider";
import { getDictPath } from "@/lib/content-utils";
import { dict } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { ANIM_PRESETS, ANIM_SPEEDS, ANIM_DELAYS } from "@/lib/anim-presets";
import { HIDEABLE_SECTIONS, parseAnimConfig } from "@/lib/anim-targets";

/* ================================================================
   E — Texto editable en vivo.
   Uso simple:   <E k="hero.title1" as="h1" className="..." />
                 (equivale a <h1 className="...">{t.hero.title1}</h1>)
   Con JSX rico: <E k="home.finalTitle">
                   <span className="text-gradient-gold">{t.home.finalTitle}</span>
                 </E>
   En modo normal muestra el contenido tal cual (el texto ya viene del
   diccionario fusionado con la BD); en modo edición añade contorno
   dorado y abre un panel con campos ES/EN.
   ================================================================ */

export function E({
  k,
  as,
  className,
  anim,
  children,
}: {
  k: string;
  as?: ElementType;
  className?: string;
  /** id de objetivo de animación (data-anim-target) — habilita la pestaña Animación */
  anim?: string;
  children?: ReactNode;
}) {
  const { editMode } = useContent();
  const [open, setOpen] = useState(false);

  if (!editMode) {
    if (children !== undefined) return <>{children}</>;
    const Tag = (as ?? "span") as ElementType;
    return <EText tag={Tag} k={k} className={className} />;
  }

  // Modo edición
  const openEditor = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setOpen(true);
  };

  let body: ReactNode;
  if (children !== undefined && isElementWithProps(children)) {
    const prevClass = typeof children.props.className === "string" ? children.props.className : "";
    const prevOnClick = children.props.onClick as React.MouseEventHandler | undefined;
    body = cloneElement(children, {
      className: cn(prevClass, "editable-live"),
      "data-editable": k,
      onClick: (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        prevOnClick?.(e);
        setOpen(true);
      },
    } as Partial<Record<string, unknown>>);
  } else if (children !== undefined) {
    body = (
      <span
        role="button"
        tabIndex={0}
        onClick={openEditor}
        onKeyDown={(e) => e.key === "Enter" && openEditor(e as unknown as React.MouseEvent)}
        className={cn("editable-live", className)}
      >
        {children}
      </span>
    );
  } else {
    const Tag = (as ?? "span") as ElementType;
    body = (
      <Tag
        className={cn(className, "editable-live")}
        data-editable={k}
        onClick={openEditor}
        role="button"
        tabIndex={0}
        onKeyDown={(e: React.KeyboardEvent) => e.key === "Enter" && openEditor(e as unknown as React.MouseEvent)}
      >
        <EText tag="span" k={k} />
      </Tag>
    );
  }

  return (
    <>
      {body}
      <TextEditorSheet k={k} animTarget={anim} open={open} onOpenChange={setOpen} />
    </>
  );
}

function isElementWithProps(node: ReactNode): node is ReactElement<{ className?: string; onClick?: React.MouseEventHandler }> {
  return (
    typeof node === "object" &&
    node !== null &&
    "type" in node &&
    "props" in node &&
    typeof (node as ReactElement).type !== "symbol"
  );
}

/** Renderiza el texto del diccionario (ya fusionado con la BD) por ruta punteada. */
function EText({ tag: Tag, k, className }: { tag: ElementType; k: string; className?: string }) {
  const { t } = useLang();
  const text = getDictPath(t as unknown as Record<string, unknown>, k);
  return <Tag className={className}>{text}</Tag>;
}

/* ================================================================
   Panel de edición de texto (ES / EN)
   ================================================================ */

export function TextEditorSheet({
  k,
  animTarget,
  open,
  onOpenChange,
}: {
  k: string;
  animTarget?: string;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { texts, saveText, resetText } = useContent();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [seed, setSeed] = useState<{ key: string; es: string; en: string }>({ key: k, es: "", en: "" });

  // (Re)inicia los campos al abrir el panel o cambiar de clave
  if (open && (seed.key !== k || seed.es === "")) {
    const es = texts[k]?.es ?? getDictPath(dict.es as unknown as Record<string, unknown>, k);
    const en = texts[k]?.en ?? getDictPath(dict.en as unknown as Record<string, unknown>, k);
    if (seed.key !== k || seed.es !== es || seed.en !== en) {
      setSeed({ key: k, es, en });
    }
  }

  const es = seed.key === k ? seed.es : "";
  const en = seed.key === k ? seed.en : "";

  const save = async () => {
    setBusy(true);
    const ok = await saveText(k, es, en);
    setBusy(false);
    if (ok) {
      toast({ description: "Guardado ✓" });
      onOpenChange(false);
    } else {
      toast({ description: "No se pudo guardar. ¿Iniciaste sesión como admin?", variant: "destructive" });
    }
  };

  const restore = async () => {
    await resetText(k);
    setSeed({
      key: k,
      es: getDictPath(dict.es as unknown as Record<string, unknown>, k),
      en: getDictPath(dict.en as unknown as Record<string, unknown>, k),
    });
    toast({ description: "Restaurado al original" });
  };

  const rows = (s: string) => Math.min(7, Math.max(2, Math.ceil(s.length / 48)));

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto bg-card sm:max-w-md border-gold/25">
        <div className="mt-6 space-y-5">
          <div>
            <SheetTitle className="font-display text-xl text-gold">Editar texto</SheetTitle>
            <p className="mt-1 font-mono text-[11px] break-all text-muted-foreground">{k}</p>
          </div>

          <div className="space-y-1.5">
            <Label className="text-gold">Español</Label>
            <Textarea value={es} onChange={(e) => setSeed({ ...seed, es: e.target.value })} rows={rows(es)} className="border-gold/30 bg-background/60" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-gold">English</Label>
            <Textarea value={en} onChange={(e) => setSeed({ ...seed, en: e.target.value })} rows={rows(en)} className="border-gold/30 bg-background/60" />
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Button onClick={save} disabled={busy} className="rounded-full bg-gold font-semibold text-ink hover:bg-gold-light">
              <Check className="mr-1 h-4 w-4" aria-hidden /> Guardar
            </Button>
            <Button variant="outline" onClick={restore} className="rounded-full border-gold/30 text-foreground/80">
              <RotateCcw className="mr-1 h-4 w-4" aria-hidden /> Restaurar
            </Button>
          </div>

          {animTarget && (
            <div className="border-t border-gold/15 pt-5">
              <AnimationSection targetId={animTarget} />
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

/* ================================================================
   Animación por elemento (dentro del panel de edición en vivo):
   presets predeterminados + creador con IA.
   ================================================================ */

interface CustomAnimOption {
  id: string;
  name: string;
  enabled: boolean;
}

export function AnimationSection({ targetId }: { targetId: string }) {
  const { settings, saveSetting, resetSetting } = useContent();
  const { toast } = useToast();
  const cfg = parseAnimConfig(settings[`anim.${targetId}`]);
  const [customs, setCustoms] = useState<CustomAnimOption[]>([]);
  const [aiPrompt, setAiPrompt] = useState("");
  const [aiBusy, setAiBusy] = useState(false);
  const [showAi, setShowAi] = useState(false);

  const loadCustoms = useCallback(async () => {
    try {
      const r = await fetch("/api/animations", { cache: "no-store" });
      if (!r.ok) return;
      const d = await r.json();
      setCustoms((d.items ?? []).filter((c: { enabled: boolean }) => c.enabled));
    } catch {}
  }, []);

  useEffect(() => {
    void loadCustoms();
  }, [loadCustoms]);

  const commit = (next: Partial<typeof cfg>) => {
    const merged = { ...cfg, ...next };
    void (async () => {
      if (merged.preset === "none") await resetSetting(`anim.${targetId}`);
      else await saveSetting(`anim.${targetId}`, JSON.stringify(merged));
      try {
        localStorage.setItem("enigma-anims-version", String(Date.now()));
      } catch {}
    })();
  };

  const generateAi = async () => {
    if (aiPrompt.trim().length < 4) {
      toast({ description: "Describe la animación con unas palabras más", variant: "destructive" });
      return;
    }
    setAiBusy(true);
    try {
      const g = await fetch("/api/ai/animation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: aiPrompt }),
      });
      const gd = await g.json();
      if (!g.ok) {
        toast({ description: gd.error ?? "No se pudo generar", variant: "destructive" });
        return;
      }
      const s = await fetch("/api/animations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: gd.name ?? "Animación IA", css: gd.css }),
      });
      const sd = await s.json();
      if (!s.ok) {
        toast({ description: sd.error ?? "No se pudo guardar", variant: "destructive" });
        return;
      }
      toast({ description: "¡Animación IA creada y aplicada! ✓" });
      setAiPrompt("");
      setShowAi(false);
      await loadCustoms();
      commit({ preset: `ai:${sd.animation.id}` });
      try {
        localStorage.setItem("enigma-anims-version", String(Date.now()));
      } catch {}
    } catch {
      toast({ description: "No se pudo contactar a la IA", variant: "destructive" });
    } finally {
      setAiBusy(false);
    }
  };

  return (
    <div className="space-y-3">
      <p className="flex items-center gap-2 font-medium text-gold">
        <Sparkles className="h-4 w-4" aria-hidden /> Animación de este elemento
      </p>

      <div className="flex flex-wrap items-center gap-2">
        <select
          value={cfg.preset}
          onChange={(e) => commit({ preset: e.target.value })}
          className="h-9 flex-1 rounded-md border border-gold/30 bg-background/60 px-2 text-sm"
          aria-label="Elegir animación"
        >
          <option value="none">— Predeterminada del sitio —</option>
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
              className="h-9 rounded-md border border-gold/30 bg-background/60 px-2 text-sm"
              aria-label="Velocidad"
            >
              {ANIM_SPEEDS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
            <select
              value={cfg.delay}
              onChange={(e) => commit({ delay: e.target.value })}
              className="h-9 rounded-md border border-gold/30 bg-background/60 px-2 text-sm"
              aria-label="Retardo"
            >
              {ANIM_DELAYS.map((d) => (
                <option key={d.value} value={d.value}>{d.label}</option>
              ))}
            </select>
            <label className="flex items-center gap-1.5 text-xs text-foreground/70">
              <Switch checked={cfg.loop} onCheckedChange={(v) => commit({ loop: v })} aria-label="Repetir en bucle" />
              Bucle
            </label>
          </>
        )}
      </div>

      {!showAi ? (
        <Button variant="outline" size="sm" onClick={() => setShowAi(true)} className="w-full rounded-full border-gold/40 text-gold hover:bg-gold/10">
          <Wand2 className="mr-1.5 h-4 w-4" aria-hidden /> Crear animación nueva con IA
        </Button>
      ) : (
        <div className="space-y-2 rounded-lg border border-gold/25 bg-muted/50 p-3">
          <Label className="text-xs text-foreground/70">Describe el efecto que quieres</Label>
          <Textarea
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            rows={2}
            placeholder="Ej.: brillo dorado que recorre el texto de izquierda a derecha"
            className="border-gold/30 bg-background/60"
          />
          <div className="flex gap-2">
            <Button size="sm" onClick={() => void generateAi()} disabled={aiBusy} className="rounded-full bg-gold font-semibold text-ink hover:bg-gold-light">
              {aiBusy ? <Loader2 className="mr-1 h-3.5 w-3.5 animate-spin" aria-hidden /> : <Sparkles className="mr-1 h-3.5 w-3.5" aria-hidden />}
              {aiBusy ? "Generando…" : "Generar y aplicar"}
            </Button>
            <Button size="sm" variant="outline" onClick={() => setShowAi(false)} className="rounded-full border-gold/30 text-foreground/80">
              Cancelar
            </Button>
          </div>
        </div>
      )}

      <p className="text-[11px] leading-relaxed text-muted-foreground">
        La animación se aplica a este elemento en todas las páginas donde aparece. Se guarda automáticamente.
      </p>
    </div>
  );
}

/* ================================================================
   Imágenes editables
   ================================================================ */

const SITE_IMAGES: string[] = [
  "/images/hero/hero-main.jpg",
  "/images/hero/gold-particles.jpg",
  "/images/logo-e.png",
  "/images/equipment/line-array.jpg",
  "/images/equipment/console.jpg",
  "/images/equipment/microfono.jpg",
  "/images/equipment/moving-heads.jpg",
  "/images/equipment/par-led.jpg",
  "/images/equipment/led-wall.jpg",
  "/images/equipment/truss.jpg",
  "/images/equipment/dj-booth.jpg",
  "/images/equipment/sparkular.jpg",
  "/images/equipment/hazer.jpg",
  "/images/equipment/co2-jet.jpg",
  "/images/gallery/portafolio_p1_0.jpg",
  "/images/gallery/portafolio_p3_0.jpg",
  "/images/gallery/portafolio_p5_1.jpg",
  "/images/gallery/portafolio_p2_0.jpg",
  "/images/gallery/portafolio_p7_2.jpg",
  "/images/gallery/portafolio_p8_3.jpg",
  "/images/gallery/portafolio_p4_1.jpg",
  "/images/gallery/portafolio_p6_1.jpg",
  "/images/gallery/stock_boda_1.jpg",
  "/images/gallery/stock_boda_2.jpg",
  "/images/gallery/stock_quince_1.jpg",
  "/images/gallery/stock_quince_2.jpg",
  "/images/gallery/stock_quince_3.jpg",
  "/images/gallery/grad_1.jpg",
  "/images/gallery/grad_2.jpg",
  "/images/gallery/grad_3.jpg",
];

/** Botón flotante (solo en modo edición) para cambiar una imagen. */
export function EditImageButton({
  setting,
  label = "Cambiar imagen",
  className,
}: {
  setting: string;
  label?: string;
  className?: string;
}) {
  const { editMode } = useContent();
  const [open, setOpen] = useState(false);
  if (!editMode) return null;
  return (
    <>
      <button
        type="button"
        aria-label={label}
        title={label}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen(true);
        }}
        className={cn(
          "absolute right-3 top-3 z-30 flex h-9 w-9 items-center justify-center rounded-full bg-gold text-ink shadow-lg shadow-black/40 transition-transform hover:scale-110",
          className,
        )}
      >
        <Camera className="h-4 w-4" aria-hidden />
      </button>
      <ImageEditorSheet setting={setting} open={open} onOpenChange={setOpen} />
    </>
  );
}

export function ImageEditorSheet({
  setting,
  open,
  onOpenChange,
}: {
  setting: string;
  open: boolean;
  onOpenChange: (v: boolean) => void;
}) {
  const { settings, saveSetting, resetSetting } = useContent();
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [seed, setSeed] = useState<{ key: string; url: string }>({ key: setting, url: "" });

  if (open && seed.key !== setting) {
    setSeed({ key: setting, url: settings[setting] ?? "" });
  }
  const url = seed.key === setting ? seed.url : "";

  const save = async () => {
    setBusy(true);
    const ok = await saveSetting(setting, url.trim());
    setBusy(false);
    if (ok) {
      toast({ description: "Imagen actualizada ✓" });
      onOpenChange(false);
    } else {
      toast({ description: "No se pudo guardar. ¿Iniciaste sesión como admin?", variant: "destructive" });
    }
  };

  const restore = async () => {
    await resetSetting(setting);
    setSeed({ key: setting, url: "" });
    toast({ description: "Restaurada a la imagen original" });
  };

  const upload = async (file: File) => {
    setBusy(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await fetch("/api/upload", { method: "POST", body: fd });
      const d = await r.json();
      if (r.ok && d.url) {
        setSeed({ key: setting, url: d.url });
        toast({ description: "Imagen subida ✓ — pulsa Guardar" });
      } else {
        toast({ description: d.error || "No se pudo subir", variant: "destructive" });
      }
    } catch {
      toast({ description: "No se pudo subir", variant: "destructive" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full overflow-y-auto bg-card sm:max-w-md border-gold/25">
        <div className="mt-6 space-y-5">
          <div>
            <SheetTitle className="font-display text-xl text-gold">Cambiar imagen</SheetTitle>
            <p className="mt-1 font-mono text-[11px] text-muted-foreground">{setting}</p>
          </div>

          <div className="relative h-40 overflow-hidden rounded-lg border border-gold/25 bg-muted">
            {url ? (
              <img src={url} alt="Vista previa" className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Imagen original del sitio</div>
            )}
          </div>

          <div className="space-y-1.5">
            <Label className="text-gold">URL de la imagen</Label>
            <Input
              value={url}
              onChange={(e) => setSeed({ key: setting, url: e.target.value })}
              placeholder="/uploads/mi-foto.jpg"
              className="border-gold/30 bg-background/60"
            />
          </div>

          <div className="space-y-1.5">
            <Label className="text-gold">Subir desde el dispositivo</Label>
            <label className="flex cursor-pointer items-center justify-center gap-2 rounded-full border border-dashed border-gold/40 px-4 py-2.5 text-sm text-gold transition-colors hover:bg-gold/10">
              <Upload className="h-4 w-4" aria-hidden />
              Elegir archivo (JPG, PNG, WEBP · máx. 6 MB)
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void upload(f);
                  e.currentTarget.value = "";
                }}
              />
            </label>
          </div>

          <div className="space-y-2">
            <Label className="text-gold">O elige una del sitio</Label>
            <div className="grid grid-cols-4 gap-2">
              {SITE_IMAGES.map((src) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => setSeed({ key: setting, url: src })}
                  className={cn(
                    "relative h-16 overflow-hidden rounded-md border transition-all",
                    url === src ? "border-gold ring-1 ring-gold" : "border-gold/20 hover:border-gold/60",
                  )}
                >
                  <Image src={src} alt="" fill className="object-cover" sizes="80px" />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2">
            <Button onClick={save} disabled={busy} className="rounded-full bg-gold font-semibold text-ink hover:bg-gold-light">
              <Check className="mr-1 h-4 w-4" aria-hidden /> Guardar
            </Button>
            <Button variant="outline" onClick={restore} className="rounded-full border-gold/30 text-foreground/80">
              <RotateCcw className="mr-1 h-4 w-4" aria-hidden /> Restaurar
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

/* ================================================================
   Barra flotante del modo edición:
   estado de sesión · abrir editor completo · ocultar secciones · salir
   ================================================================ */

export function EditModePill() {
  const { editMode, setEditMode, sessionOk, checkSession } = useContent();
  const [showSections, setShowSections] = useState(false);
  const pathname = usePathname();

  // Verifica la sesión al entrar en modo edición
  useEffect(() => {
    if (editMode) void checkSession();
  }, [editMode, checkSession]);

  // Dentro de la ventana del editor la barra no hace falta
  if (!editMode || pathname === "/editor") return null;

  const sessionLabel = sessionOk === false ? "Sesión expirada: abre el editor e inicia sesión" : "Sesión activa · los cambios se guardan";
  const sessionColor = sessionOk === false ? "bg-red-500" : sessionOk === null ? "bg-amber-400 animate-pulse" : "bg-emerald-500";

  return (
    <div className="fixed bottom-5 left-1/2 z-[95] -translate-x-1/2 print:hidden">
      {showSections && <SectionQuickPanel onClose={() => setShowSections(false)} />}
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-full border border-gold/40 bg-card/95 px-4 py-2.5 shadow-2xl shadow-black/50 backdrop-blur">
        <span className={cn("h-2 w-2 shrink-0 rounded-full", sessionColor)} title={sessionLabel} aria-label={sessionLabel} />
        <Pencil className="h-4 w-4 shrink-0 text-gold" aria-hidden />
        <span className="text-sm text-foreground">
          Modo edición · <span className="hidden text-gold sm:inline">haz clic sobre los textos con borde dorado</span>
          <span className="text-gold sm:hidden">edita tocando los textos</span>
        </span>
        {sessionOk === false && (
          <button
            onClick={() => window.open("/editor", "_blank", "noopener")}
            className="rounded-full bg-red-500/20 px-3 py-1 text-xs font-medium text-red-400 transition-colors hover:bg-red-500/30"
          >
            Iniciar sesión
          </button>
        )}
        <button
          onClick={() => window.open("/editor", "_blank", "noopener")}
          className="flex h-7 items-center gap-1 rounded-full border border-gold/40 px-3 text-xs text-gold transition-colors hover:bg-gold hover:text-ink"
          title="Abrir la ventana del editor completo"
        >
          <ExternalLink className="h-3 w-3" aria-hidden /> Editor
        </button>
        <button
          onClick={() => setShowSections((v) => !v)}
          className={cn(
            "flex h-7 items-center gap-1 rounded-full border px-3 text-xs transition-colors",
            showSections ? "border-gold bg-gold text-ink" : "border-gold/40 text-gold hover:bg-gold/10",
          )}
          title="Mostrar u ocultar secciones de la página"
        >
          <Eye className="h-3 w-3" aria-hidden /> Secciones
        </button>
        <button
          onClick={() => setEditMode(false)}
          className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-gold/40 text-gold transition-colors hover:bg-gold hover:text-ink"
          aria-label="Salir del modo edición"
        >
          <X className="h-3.5 w-3.5" aria-hidden />
        </button>
      </div>
    </div>
  );
}

/** Panel rápido para ocultar/mostrar secciones de la página actual. */
function SectionQuickPanel({ onClose }: { onClose: () => void }) {
  const { settings, saveSetting, resetSetting } = useContent();
  const isHidden = (id: string) => settings[`hidden.${id}`] === "1";
  const toggle = async (id: string, hide: boolean) => {
    if (hide) await saveSetting(`hidden.${id}`, "1");
    else await resetSetting(`hidden.${id}`);
  };

  return (
    <div className="absolute bottom-16 left-1/2 w-80 max-w-[92vw] -translate-x-1/2 rounded-2xl border border-gold/30 bg-card/98 p-4 shadow-2xl shadow-black/60 backdrop-blur">
      <div className="mb-3 flex items-center justify-between">
        <p className="flex items-center gap-2 text-sm font-medium text-gold">
          <Eye className="h-4 w-4" aria-hidden /> Secciones visibles
        </p>
        <button onClick={onClose} aria-label="Cerrar" className="text-muted-foreground hover:text-foreground">
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
      <div className="max-h-72 space-y-1 overflow-y-auto pr-1">
        {HIDEABLE_SECTIONS.map((s) => {
          const hidden = isHidden(s.id);
          return (
            <div key={s.id} className="flex items-center justify-between gap-3 rounded-lg px-2 py-1.5 hover:bg-muted/60">
              <span className={cn("flex items-center gap-2 text-sm", hidden ? "text-muted-foreground line-through" : "text-foreground")}>
                {hidden ? <EyeOff className="h-3.5 w-3.5 text-red-400/80" aria-hidden /> : <Eye className="h-3.5 w-3.5 text-gold" aria-hidden />}
                {s.label}
                <span className="text-[10px] text-muted-foreground">· {s.page}</span>
              </span>
              <Switch checked={!hidden} onCheckedChange={(v) => void toggle(s.id, !v)} aria-label={`Mostrar ${s.label}`} />
            </div>
          );
        })}
      </div>
      <p className="mt-3 border-t border-gold/10 pt-2 text-[11px] text-muted-foreground">
        Lo que ocultes no lo verán los visitantes. Se puede restaurar aquí mismo o en el editor.
      </p>
    </div>
  );
}
