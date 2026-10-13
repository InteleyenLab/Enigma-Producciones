"use client";

import { useEffect, useState } from "react";
import { useContent } from "@/components/content-provider";
import { buildPresetCss, findPreset } from "@/lib/anim-presets";
import { parseAnimConfig } from "@/lib/anim-targets";

interface CustomAnim {
  id: string;
  name: string;
  css: string;
  enabled: boolean;
}

/** Clases eax-* que un elemento puede tener aplicadas por este applier. */
function appliedClasses(el: HTMLElement): string[] {
  return (el.dataset.eaxApplied ?? "").split(" ").filter(Boolean);
}

function clearApplied(el: HTMLElement) {
  for (const c of appliedClasses(el)) el.classList.remove(c);
  delete el.dataset.eaxApplied;
}

/**
 * Aplica en todo el sitio:
 *  - Animaciones por objetivo (SiteSetting "anim.<id>" → {preset, speed, delay, loop})
 *  - Animaciones personalizadas de IA (modelo SiteAnimation, clase .eax-ai-<id>)
 *  - Secciones ocultas (SiteSetting "hidden.<id>" → display:none)
 * Reacciona a nodos nuevos (contenidos que llegan por API) vía MutationObserver
 * y se sincroniza con la ventana del editor mediante el storage event.
 */
export function AnimationApplier() {
  const { settings } = useContent();
  const [customs, setCustoms] = useState<CustomAnim[]>([]);

  // Carga animaciones personalizadas; se re-sincroniza si el editor cambia algo
  useEffect(() => {
    let alive = true;
    const load = async () => {
      try {
        const r = await fetch("/api/animations", { cache: "no-store" });
        if (!r.ok) return;
        const d = await r.json();
        if (alive) setCustoms(d.items ?? []);
      } catch {}
    };
    void load();
    const onStorage = (e: StorageEvent) => {
      if (e.key === "enigma-anims-version") void load();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      alive = false;
      window.removeEventListener("storage", onStorage);
    };
  }, []);

  // Inyecta el CSS global (presets + personalizadas + secciones ocultas)
  useEffect(() => {
    const enabledCustoms = customs.filter((c) => c.enabled);
    const hidden = Object.entries(settings)
      .filter(([k, v]) => k.startsWith("hidden.") && v === "1")
      .map(([k, v]) => `[data-section="${k.slice(7)}"] { display: none !important }`);

    const style = document.createElement("style");
    style.id = "enigma-animations";
    style.textContent = [
      buildPresetCss(),
      ...enabledCustoms.map((c) => c.css),
      hidden.join("\n"),
    ].join("\n");
    document.head.appendChild(style);
    return () => style.remove();
  }, [customs, settings]);

  // Aplica clases a los elementos objetivo (incluye nodos añadidos dinámicamente)
  useEffect(() => {
    const animEntries = Object.entries(settings)
      .filter(([k]) => k.startsWith("anim."))
      .map(([k, v]) => ({ id: k.slice(5), cfg: parseAnimConfig(v) }));

    const speedClass: Record<string, string> = { slow: "eax-slow", normal: "eax-normal", fast: "eax-fast" };
    const delayClass: Record<string, string> = { "0": "eax-d0", "1": "eax-d1", "2": "eax-d2", "3": "eax-d3", "4": "eax-d4" };

    const apply = () => {
      const els = document.querySelectorAll<HTMLElement>("[data-anim-target]");
      for (const el of els) {
        const targetId = el.dataset.animTarget;
        if (!targetId) continue;
        const entry = animEntries.find((e) => e.id === targetId);
        const cfg = entry?.cfg;
        const signature = cfg ? `${cfg.preset}|${cfg.speed}|${cfg.delay}|${cfg.loop}` : "none";
        if (el.dataset.eaxSig === signature) continue; // ya aplicado sin cambios

        clearApplied(el);
        if (!cfg || cfg.preset === "none") {
          el.dataset.eaxSig = signature;
          continue;
        }
        const classes: string[] = [];
        if (cfg.preset.startsWith("ai:")) {
          const animId = cfg.preset.slice(3);
          const custom = customs.find((c) => c.id === animId && c.enabled);
          if (custom) classes.push(`eax-ai-${animId}`);
        } else if (findPreset(cfg.preset)) {
          classes.push(`eax-${cfg.preset}`);
        }
        if (classes.length === 0) {
          // Animación personalizada aún no cargada (o desactivada/eliminada):
          // NO marcamos la firma para que se reintente cuando llegue la lista.
          continue;
        }
        classes.push(speedClass[cfg.speed] ?? "eax-normal");
        classes.push(delayClass[cfg.delay] ?? "eax-d0");
        if (cfg.loop) classes.push("eax-loop");
        for (const c of classes) el.classList.add(c);
        el.dataset.eaxApplied = classes.join(" ");
        el.dataset.eaxSig = signature;
      }
    };

    apply();
    const mo = new MutationObserver(() => {
      // Debounce ligero: los contenidos cargados por API llegan en tandas
      clearTimeout((apply as unknown as { _t?: ReturnType<typeof setTimeout> })._t);
      (apply as unknown as { _t?: ReturnType<typeof setTimeout> })._t = setTimeout(apply, 250);
    });
    mo.observe(document.body, { childList: true, subtree: true });
    return () => mo.disconnect();
  }, [settings, customs]);

  return null;
}
