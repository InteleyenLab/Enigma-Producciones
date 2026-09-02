"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { applySiteOverrides, getSite } from "@/lib/site-config";
import { mixHex, normalizeHex } from "@/lib/content-utils";
import {
  BODY_FONTS,
  DISPLAY_FONTS,
  findFont,
  googleFontsUrl,
} from "@/lib/design-options";

export interface TextOverride {
  es: string;
  en: string;
}

/** Avisa a las demás pestañas (sitio abierto en vivo) que el contenido cambió. */
function pingContentVersion() {
  try {
    localStorage.setItem("enigma-content-version", String(Date.now()));
  } catch {}
}

interface ContentCtx {
  /** Overrides de texto por clave punteada (solo lo editado). */
  texts: Record<string, TextOverride>;
  /** Ajustes del sitio (colores, fuentes, imágenes, contacto, animaciones...). */
  settings: Record<string, string>;
  editMode: boolean;
  setEditMode: (v: boolean) => void;
  /** Estado de la sesión admin: null = sin verificar, true = vigente. */
  sessionOk: boolean | null;
  checkSession: () => Promise<boolean>;
  saveText: (key: string, es: string, en: string) => Promise<boolean>;
  saveTexts: (items: { key: string; es: string; en: string }[]) => Promise<boolean>;
  resetText: (key: string) => Promise<void>;
  saveSetting: (key: string, value: string) => Promise<boolean>;
  resetSetting: (key: string) => Promise<void>;
  /** Re-sincroniza overrides desde la base de datos (tras login). */
  refresh: () => Promise<void>;
}

const Ctx = createContext<ContentCtx>({
  texts: {},
  settings: {},
  editMode: false,
  setEditMode: () => {},
  sessionOk: null,
  checkSession: async () => false,
  saveText: async () => false,
  saveTexts: async () => false,
  resetText: async () => {},
  saveSetting: async () => false,
  resetSetting: async () => {},
  refresh: async () => {},
});

interface InitialPayload {
  texts: Record<string, TextOverride>;
  settings: Record<string, string>;
}

/* --------- Aplicación del diseño personalizado a variables CSS --------- */

function setVar(name: string, value: string | null) {
  const el = document.documentElement;
  if (value === null) el.style.removeProperty(name);
  else el.style.setProperty(name, value);
}

/** Aplica el color de acento (dorado) personalizado a ambos temas. */
function applyAccent(hex: string) {
  const base = normalizeHex(hex);
  if (!base) return;
  const light = mixHex(base, "#ffffff", 0.42);
  const deep = mixHex(base, "#000000", 0.29);
  const gg1 = mixHex(base, "#ffffff", 0.7);

  // Tema oscuro
  setVar("--cu-accent", base);
  setVar("--cu-accent-light", light);
  setVar("--cu-accent-deep", deep);
  setVar("--cu-gg1", gg1);
  setVar("--cu-gg2", base);
  setVar("--cu-gg3", light);
  setVar("--cu-gg4", deep);
  // Tema claro (dorado más profundo para contraste sobre marfil)
  setVar("--cu-accent-l", mixHex(base, "#000000", 0.18));
  setVar("--cu-accent-light-l", base);
  setVar("--cu-accent-deep-l", mixHex(base, "#000000", 0.38));
  setVar("--cu-gg1-l", mixHex(base, "#000000", 0.46));
  setVar("--cu-gg2-l", mixHex(base, "#000000", 0.18));
  setVar("--cu-gg3-l", base);
  setVar("--cu-gg4-l", mixHex(base, "#000000", 0.55));
}

function clearAccent() {
  for (const v of [
    "--cu-accent", "--cu-accent-light", "--cu-accent-deep",
    "--cu-gg1", "--cu-gg2", "--cu-gg3", "--cu-gg4",
    "--cu-accent-l", "--cu-accent-light-l", "--cu-accent-deep-l",
    "--cu-gg1-l", "--cu-gg2-l", "--cu-gg3-l", "--cu-gg4-l",
  ]) setVar(v, null);
}

/** Aplica el fondo personalizado y deriva superficies coherentes. */
function applyBackground(dark: string | null, light: string | null) {
  if (dark) {
    const d = normalizeHex(dark);
    if (d) {
      setVar("--cu-bg-dark", d);
      setVar("--cu-ink-dark", d);
      setVar("--cu-card-dark", mixHex(d, "#ffffff", 0.055));
      setVar("--cu-surface-dark", mixHex(d, "#ffffff", 0.02));
      setVar("--cu-surface2-dark", mixHex(d, "#000000", 0.12));
      setVar("--cu-muted-dark", mixHex(d, "#ffffff", 0.07));
      setVar("--cu-secondary-dark", mixHex(d, "#ffffff", 0.1));
      setVar("--cu-tint-dark", mixHex(d, "#ffffff", 0.13));
    }
  } else {
    for (const v of ["--cu-bg-dark", "--cu-ink-dark", "--cu-card-dark", "--cu-surface-dark", "--cu-surface2-dark", "--cu-muted-dark", "--cu-secondary-dark", "--cu-tint-dark"]) setVar(v, null);
  }
  if (light) {
    const l = normalizeHex(light);
    if (l) {
      setVar("--cu-bg-light", l);
      setVar("--cu-card-light", mixHex(l, "#ffffff", 0.5));
      setVar("--cu-surface-light", mixHex(l, "#000000", 0.05));
      setVar("--cu-surface2-light", mixHex(l, "#000000", 0.09));
      setVar("--cu-muted-light", mixHex(l, "#000000", 0.06));
      setVar("--cu-secondary-light", mixHex(l, "#000000", 0.07));
      setVar("--cu-tint-light", mixHex(l, "#000000", 0.085));
    }
  } else {
    for (const v of ["--cu-bg-light", "--cu-card-light", "--cu-surface-light", "--cu-surface2-light", "--cu-muted-light", "--cu-secondary-light", "--cu-tint-light"]) setVar(v, null);
  }
}

/** Aplica tipografías personalizadas e inyecta Google Fonts si hace falta.
 *  Nota: se fija en document.body porque next/font declara las variables
 *  --font-* via className en el body (un inline style en el body gana). */
function applyFonts(displayValue: string | undefined, bodyValue: string | undefined) {
  const display = findFont(DISPLAY_FONTS, displayValue);
  const body = findFont(BODY_FONTS, bodyValue);
  const el = document.body;

  if (display && display.value !== "playfair") el.style.setProperty("--font-display", `"${display.family}", ui-serif, Georgia, serif`);
  else el.style.removeProperty("--font-display");
  if (body && body.value !== "jost") el.style.setProperty("--font-body", `"${body.family}", ui-sans-serif, system-ui, sans-serif`);
  else el.style.removeProperty("--font-body");

  const url = googleFontsUrl(display, body);
  const id = "enigma-custom-fonts";
  const existing = document.getElementById(id) as HTMLLinkElement | null;
  if (!url) {
    existing?.remove();
    return;
  }
  if (existing) {
    if (existing.href !== url) existing.href = url;
  } else {
    const link = document.createElement("link");
    link.id = id;
    link.rel = "stylesheet";
    link.href = url;
    document.head.appendChild(link);
  }
}

/* ------------------------------ Provider ------------------------------ */

export function ContentProvider({ initial, children }: { initial: InitialPayload; children: ReactNode }) {
  const [texts, setTexts] = useState<Record<string, TextOverride>>(initial.texts);
  const [settings, setSettings] = useState<Record<string, string>>(initial.settings);
  const [editMode, setEditModeState] = useState(false);
  const [sessionOk, setSessionOk] = useState<boolean | null>(null);

  const checkSession = useCallback(async () => {
    try {
      const r = await fetch("/api/admin/session", { cache: "no-store" });
      const d = await r.json();
      const ok = Boolean(d.authed);
      setSessionOk(ok);
      return ok;
    } catch {
      setSessionOk(false);
      return false;
    }
  }, []);

  // Entrar al modo edición: por ?edit=1 (enlace desde el editor) o por la
  // marca de sesión. SIEMPRE verificando que la cookie admin siga vigente,
  // para que el admin nunca escriba cambios que luego no se guardan.
  useEffect(() => {
    void (async () => {
      let wants = false;
      try {
        wants = new URLSearchParams(window.location.search).get("edit") === "1";
        if (!wants && sessionStorage.getItem("enigma-edit") === "1") wants = true;
      } catch {}
      if (!wants) return;
      const ok = await checkSession();
      if (ok) {
        setEditModeState(true);
        try {
          sessionStorage.setItem("enigma-edit", "1");
          // Limpia el parámetro ?edit=1 para que no se comparta por accidente
          if (window.location.search.includes("edit=1")) {
            const url = new URL(window.location.href);
            url.searchParams.delete("edit");
            window.history.replaceState({}, "", url.toString());
          }
        } catch {}
      } else {
        try {
          sessionStorage.removeItem("enigma-edit");
        } catch {}
      }
    })();
  }, [checkSession]);

  const setEditMode = useCallback(
    (v: boolean) => {
      setEditModeState(v);
      try {
        if (v) sessionStorage.setItem("enigma-edit", "1");
        else sessionStorage.removeItem("enigma-edit");
      } catch {}
      if (v) void checkSession();
    },
    [checkSession],
  );

  // Re-sincronizar desde la BD (útil tras hacer login o al guardar en el editor)
  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/content", { cache: "no-store" });
      if (!r.ok) return;
      const d = await r.json();
      const t: Record<string, TextOverride> = {};
      for (const it of d.texts ?? []) t[it.key] = { es: it.es, en: it.en };
      const s: Record<string, string> = {};
      for (const it of d.settings ?? []) s[it.key] = it.value;
      setTexts(t);
      setSettings(s);
    } catch {}
  }, []);

  // Referencia estable para el listener de storage (evita re-suscripciones)
  const refreshRef = useRef(refresh);
  useEffect(() => {
    refreshRef.current = refresh;
  }, [refresh]);

  // Sincronización en vivo con la ventana del editor: si allí se guarda
  // algo (localStorage "enigma-content-version" cambia), recargamos aquí.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === "enigma-content-version") void refreshRef.current();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  // Aplica overrides de contacto (teléfono, WhatsApp, Instagram...)
  useEffect(() => {
    applySiteOverrides({
      phone: settings["site.phone"],
      phoneRaw: settings["site.phoneRaw"],
      whatsapp: settings["site.whatsapp"],
      instagram: settings["site.instagram"],
      instagramUrl: settings["site.instagram"]
        ? `https://instagram.com/${settings["site.instagram"].replace(/^@/, "")}`
        : undefined,
      website: settings["site.website"],
      city: settings["site.city"],
    });
  }, [settings]);

  // Aplica diseño personalizado (colores + tipografías)
  useEffect(() => {
    const accent = settings["design.accent"];
    if (accent) applyAccent(accent);
    else clearAccent();
    applyBackground(settings["design.bgDark"] ?? null, settings["design.bgLight"] ?? null);
    applyFonts(settings["design.fontDisplay"], settings["design.fontBody"]);
  }, [settings]);

  const saveText = useCallback(async (key: string, es: string, en: string) => {
    try {
      const r = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "text", key, es, en }),
      });
      if (r.status === 401) setSessionOk(false);
      if (!r.ok) return false;
      setTexts((prev) => ({ ...prev, [key]: { es, en } }));
      return true;
    } catch {
      return false;
    }
  }, []);

  const saveTexts = useCallback(async (items: { key: string; es: string; en: string }[]) => {
    if (items.length === 0) return true;
    try {
      const r = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "texts", items }),
      });
      if (r.status === 401) setSessionOk(false);
      if (!r.ok) return false;
      setTexts((prev) => {
        const next = { ...prev };
        for (const it of items) next[it.key] = { es: it.es, en: it.en };
        return next;
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetText = useCallback(async (key: string) => {
    try {
      await fetch(`/api/content?type=text&key=${encodeURIComponent(key)}`, { method: "DELETE" });
      setTexts((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      pingContentVersion();
    } catch {}
  }, []);

  const saveSetting = useCallback(async (key: string, value: string) => {
    try {
      const r = await fetch("/api/content", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type: "setting", key, value }),
      });
      if (r.status === 401) setSessionOk(false);
      if (!r.ok) return false;
      setSettings((prev) => ({ ...prev, [key]: value }));
      pingContentVersion();
      return true;
    } catch {
      return false;
    }
  }, []);

  const resetSetting = useCallback(async (key: string) => {
    try {
      await fetch(`/api/content?type=setting&key=${encodeURIComponent(key)}`, { method: "DELETE" });
      setSettings((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
      pingContentVersion();
    } catch {}
  }, []);

  const value = useMemo(
    () => ({
      texts, settings, editMode, setEditMode, sessionOk, checkSession,
      saveText, saveTexts, resetText, saveSetting, resetSetting, refresh,
    }),
    [texts, settings, editMode, setEditMode, sessionOk, checkSession, saveText, saveTexts, resetText, saveSetting, resetSetting, refresh],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useContent() {
  return useContext(Ctx);
}

/** Valor vigente de un ajuste de imagen (URL) con fallback al original. */
export function useImg(settingKey: string, fallback: string): string {
  const { settings } = useContent();
  return settings[settingKey] || fallback;
}

/** Configuración de contacto vigente (teléfono, WhatsApp, Instagram...),
 *  reactiva: se actualiza al editarla desde el panel. */
export function useSite() {
  const { settings } = useContent();
  return useMemo(() => {
    applySiteOverrides({
      phone: settings["site.phone"],
      phoneRaw: settings["site.phoneRaw"],
      whatsapp: settings["site.whatsapp"],
      instagram: settings["site.instagram"],
      instagramUrl: settings["site.instagram"]
        ? `https://instagram.com/${settings["site.instagram"].replace(/^@/, "")}`
        : undefined,
      website: settings["site.website"],
      city: settings["site.city"],
    });
    return getSite();
  }, [settings]);
}
