"use client";

import { Eye, EyeOff } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { useContent } from "@/components/content-provider";
import { HIDEABLE_SECTIONS } from "@/lib/anim-targets";

/** Gestor de visibilidad de secciones: ocultar = "borrar" para visitantes. */
export function SectionsManager() {
  const { settings, saveSetting, resetSetting } = useContent();

  const isHidden = (id: string) => settings[`hidden.${id}`] === "1";

  const toggle = async (id: string, hide: boolean) => {
    if (hide) await saveSetting(`hidden.${id}`, "1");
    else await resetSetting(`hidden.${id}`);
  };

  const pages = Array.from(new Set(HIDEABLE_SECTIONS.map((s) => s.page)));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-semibold text-gold">Secciones visibles</h2>
        <p className="mt-1 text-sm text-foreground/60">
          Activa o desactiva bloques completos de cada página. Lo que ocultes aquí no lo verán los visitantes —
          siempre puedes volver a mostrarlo.
        </p>
      </div>

      {pages.map((page) => (
        <section key={page} className="rounded-xl border border-gold/15 bg-muted/30">
          <h3 className="border-b border-gold/10 px-4 py-3 font-medium text-foreground">{page}</h3>
          <div className="divide-y divide-gold/10">
            {HIDEABLE_SECTIONS.filter((s) => s.page === page).map((s) => {
              const hidden = isHidden(s.id);
              return (
                <div key={s.id} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div className="flex items-center gap-3">
                    {hidden ? (
                      <EyeOff className="h-4 w-4 text-red-400/80" aria-hidden />
                    ) : (
                      <Eye className="h-4 w-4 text-gold" aria-hidden />
                    )}
                    <div>
                      <p className={hidden ? "text-sm text-muted-foreground line-through" : "text-sm text-foreground"}>{s.label}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {hidden ? "Oculta para los visitantes" : "Visible"}
                      </p>
                    </div>
                  </div>
                  <Switch checked={!hidden} onCheckedChange={(v) => void toggle(s.id, !v)} aria-label={`Mostrar ${s.label}`} />
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
