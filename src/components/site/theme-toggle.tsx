"use client";

import { Moon, Sun } from "lucide-react";
import { useLang } from "@/components/lang-provider";

type Theme = "dark" | "light";

/** Aplica el tema en <html>, lo persiste y anima la transición. */
function applyTheme(next: Theme) {
  const root = document.documentElement;
  root.classList.add("theme-anim");
  root.classList.remove("dark", "light");
  root.classList.add(next);
  root.style.colorScheme = next;
  try {
    localStorage.setItem("enigma-theme", next);
  } catch {}
  window.setTimeout(() => root.classList.remove("theme-anim"), 420);
}

/**
 * Interruptor de modo oscuro / claro.
 * Los íconos se muestran por CSS según la clase de <html> (sin estado en React,
 * evita mismatch de hidratación); el script pre-paint del layout evita parpadeo.
 */
export function ThemeToggle({ withLabel = false }: { withLabel?: boolean }) {
  const { lang } = useLang();
  return (
    <button
      onClick={() => applyTheme(document.documentElement.classList.contains("light") ? "dark" : "light")}
      className="flex h-9 items-center gap-1.5 rounded-full border border-gold/30 px-3 text-xs font-medium text-gold transition-colors hover:bg-gold/10"
      aria-label={lang === "es" ? "Cambiar entre modo oscuro y modo claro" : "Toggle between dark and light mode"}
      title={lang === "es" ? "Modo oscuro / claro" : "Dark / light mode"}
    >
      <Sun className="hidden h-4 w-4 light:block" aria-hidden />
      <Moon className="h-4 w-4 light:hidden" aria-hidden />
      {withLabel && (
        <span>
          <span className="hidden light:inline">{lang === "es" ? "Modo claro" : "Light mode"}</span>
          <span className="light:hidden">{lang === "es" ? "Modo oscuro" : "Dark mode"}</span>
        </span>
      )}
    </button>
  );
}
