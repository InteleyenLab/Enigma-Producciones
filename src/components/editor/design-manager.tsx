"use client";

import { useState } from "react";
import { Camera, Palette, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useContent } from "@/components/content-provider";
import { ImageEditorSheet } from "@/components/site/editable";
import { BODY_FONTS, DISPLAY_FONTS } from "@/lib/design-options";

/** Gestor de diseño: colores, tipografías, logo/hero y datos de contacto. */
export function DesignManager() {
  const { settings, saveSetting, resetSetting } = useContent();
  const { toast } = useToast();

  const [accent, setAccent] = useState(settings["design.accent"] ?? "");
  const [bgDark, setBgDark] = useState(settings["design.bgDark"] ?? "");
  const [bgLight, setBgLight] = useState(settings["design.bgLight"] ?? "");
  const [fontDisplay, setFontDisplay] = useState(settings["design.fontDisplay"] ?? "");
  const [fontBody, setFontBody] = useState(settings["design.fontBody"] ?? "");
  const [contact, setContact] = useState<Record<string, string>>({
    "site.phone": settings["site.phone"] ?? "",
    "site.phoneRaw": settings["site.phoneRaw"] ?? "",
    "site.whatsapp": settings["site.whatsapp"] ?? "",
    "site.instagram": settings["site.instagram"] ?? "",
    "site.website": settings["site.website"] ?? "",
  });
  const [imgSheet, setImgSheet] = useState<null | "img.logo" | "img.hero" | "img.page-hero">(null);

  const saveKeys = async (pairs: Array<[string, string]>) => {
    let ok = true;
    for (const [k, v] of pairs) ok = (await saveSetting(k, v)) && ok;
    toast({ description: ok ? "Guardado ✓ · se aplica en todo el sitio" : "Error al guardar", variant: ok ? "default" : "destructive" });
  };

  const resetKeys = async (keys: string[]) => {
    for (const k of keys) await resetSetting(k);
    toast({ description: "Restaurado ✓" });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-gold">Diseño global</h2>
        <p className="mt-1 text-sm text-foreground/60">
          Color dorado, fondos, tipografías, logo y datos de contacto. Se aplica al instante en todas las páginas.
        </p>
      </div>

      {/* Colores */}
      <section className="space-y-4 rounded-xl border border-gold/20 bg-muted/40 p-5">
        <h3 className="font-medium text-gold">Colores</h3>
        <div className="grid gap-4 sm:grid-cols-3">
          <ColorField label="Color principal (dorado)" value={accent} onChange={setAccent} />
          <ColorField label="Fondo modo oscuro" value={bgDark} onChange={setBgDark} />
          <ColorField label="Fondo modo claro" value={bgLight} onChange={setBgLight} />
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => void saveKeys([["design.accent", accent.trim()], ["design.bgDark", bgDark.trim()], ["design.bgLight", bgLight.trim()]])} className="rounded-full bg-gold font-semibold text-ink hover:bg-gold-light">
            Guardar colores
          </Button>
          <Button size="sm" variant="outline" onClick={() => { setAccent(""); setBgDark(""); setBgLight(""); void resetKeys(["design.accent", "design.bgDark", "design.bgLight"]); }} className="rounded-full border-gold/30 text-foreground/80">
            <RotateCcw className="mr-1 h-3.5 w-3.5" aria-hidden /> Restaurar
          </Button>
        </div>
      </section>

      {/* Tipografías */}
      <section className="space-y-4 rounded-xl border border-gold/20 bg-muted/40 p-5">
        <h3 className="font-medium text-gold">Tipografías</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label className="text-sm text-foreground/70">Títulos (display)</Label>
            <select
              value={fontDisplay || "playfair"}
              onChange={(e) => setFontDisplay(e.target.value === "playfair" ? "" : e.target.value)}
              className="h-9 w-full rounded-md border border-gold/30 bg-background/60 px-3 text-sm"
              aria-label="Fuente de títulos"
            >
              {DISPLAY_FONTS.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm text-foreground/70">Cuerpo de texto</Label>
            <select
              value={fontBody || "jost"}
              onChange={(e) => setFontBody(e.target.value === "jost" ? "" : e.target.value)}
              className="h-9 w-full rounded-md border border-gold/30 bg-background/60 px-3 text-sm"
              aria-label="Fuente del cuerpo"
            >
              {BODY_FONTS.map((f) => (
                <option key={f.value} value={f.value}>{f.label}</option>
              ))}
            </select>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => void saveKeys([["design.fontDisplay", fontDisplay.trim()], ["design.fontBody", fontBody.trim()]])} className="rounded-full bg-gold font-semibold text-ink hover:bg-gold-light">
            Guardar tipografías
          </Button>
          <Button size="sm" variant="outline" onClick={() => { setFontDisplay(""); setFontBody(""); void resetKeys(["design.fontDisplay", "design.fontBody"]); }} className="rounded-full border-gold/30 text-foreground/80">
            <RotateCcw className="mr-1 h-3.5 w-3.5" aria-hidden /> Restaurar
          </Button>
        </div>
      </section>

      {/* Imágenes clave */}
      <section className="space-y-4 rounded-xl border border-gold/20 bg-muted/40 p-5">
        <h3 className="font-medium text-gold">Logo e imágenes principales</h3>
        <div className="flex flex-wrap gap-3">
          <Button size="sm" variant="outline" onClick={() => setImgSheet("img.logo")} className="rounded-full border-gold/30 text-foreground/80">
            <Camera className="mr-1 h-3.5 w-3.5" aria-hidden /> Logo
          </Button>
          <Button size="sm" variant="outline" onClick={() => setImgSheet("img.hero")} className="rounded-full border-gold/30 text-foreground/80">
            <Camera className="mr-1 h-3.5 w-3.5" aria-hidden /> Foto del hero (inicio)
          </Button>
          <Button size="sm" variant="outline" onClick={() => setImgSheet("img.page-hero")} className="rounded-full border-gold/30 text-foreground/80">
            <Camera className="mr-1 h-3.5 w-3.5" aria-hidden /> Cabecera páginas internas
          </Button>
        </div>
        {imgSheet && <ImageEditorSheet setting={imgSheet} open={imgSheet !== null} onOpenChange={(v) => !v && setImgSheet(null)} />}
      </section>

      {/* Contacto */}
      <section className="space-y-4 rounded-xl border border-gold/20 bg-muted/40 p-5">
        <h3 className="font-medium text-gold">Datos de contacto</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            ["site.phone", "Teléfono visible", "+57 320 535 1642"],
            ["site.phoneRaw", "Teléfono (formato crudo)", "+573205351642"],
            ["site.whatsapp", "WhatsApp (solo números)", "573205351642"],
            ["site.instagram", "Usuario de Instagram", "enigmaproduccionesctg"],
            ["site.website", "Sitio web", "www.enigmaproduccionesctg.com"],
          ].map(([key, label, ph]) => (
            <div key={key} className="space-y-1.5">
              <Label className="text-sm text-foreground/70">{label}</Label>
              <Input value={contact[key] ?? ""} onChange={(e) => setContact({ ...contact, [key]: e.target.value })} placeholder={ph} className="border-gold/30" />
            </div>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" onClick={() => void saveKeys(Object.entries(contact))} className="rounded-full bg-gold font-semibold text-ink hover:bg-gold-light">
            Guardar contacto
          </Button>
          <Button size="sm" variant="outline" onClick={() => { setContact({ "site.phone": "", "site.phoneRaw": "", "site.whatsapp": "", "site.instagram": "", "site.website": "" }); void resetKeys(Object.keys(contact)); }} className="rounded-full border-gold/30 text-foreground/80">
            <RotateCcw className="mr-1 h-3.5 w-3.5" aria-hidden /> Restaurar
          </Button>
        </div>
      </section>

      <p className="flex items-center gap-2 text-xs text-muted-foreground">
        <Palette className="h-3.5 w-3.5" aria-hidden />
        Consejo: el color principal tiñe botones, títulos destacados, enlaces y detalles en ambos temas (claro y oscuro).
      </p>
    </div>
  );
}

function ColorField({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm text-foreground/70">{label}</Label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={/^#[0-9a-fA-F]{6}$/.test(value) ? value : "#c9a227"}
          onChange={(e) => onChange(e.target.value)}
          className="h-9 w-10 cursor-pointer rounded-md border border-gold/30 bg-transparent p-0.5"
          aria-label={label}
        />
        <Input value={value} onChange={(e) => onChange(e.target.value)} placeholder="#c9a227" className="border-gold/30 font-mono text-xs" />
      </div>
    </div>
  );
}
