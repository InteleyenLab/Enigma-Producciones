"use client";

import { useEffect, useState } from "react";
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

export function ThemeToggle({ withLabel = false }: { withLabel?: boolean }) {
  const { lang } = useLang();
  const [theme, setTheme] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const isLight =
      document.documentElement.classList.contains("light") ||
      (typeof window !== "undefined" && localStorage.getItem("enigma-theme") === "light");
    setTheme(isLight ? "light" : "dark");
  }, []);

  const toggle = () => {
    const next: Theme = theme === "light" ? "dark" : "light";
    setTheme(next);
    applyTheme(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      className="flex h-9 items-center gap-1.5 rounded-full border border-gold/30 px-3 text-xs font-medium text-gold transition-colors hover:bg-gold/10 cursor-pointer"
      aria-label={lang === "es" ? "Cambiar entre modo oscuro y modo claro" : "Toggle between dark and light mode"}
      title={lang === "es" ? "Modo oscuro / claro" : "Dark / light mode"}
    >
      {mounted && theme === "light" ? (
        <Sun className="h-4 w-4 text-amber-500" aria-hidden />
      ) : (
        <Moon className="h-4 w-4 text-gold" aria-hidden />
      )}
      {withLabel && (
        <span>
          {theme === "light"
            ? lang === "es" ? "Modo claro" : "Light mode"
            : lang === "es" ? "Modo oscuro" : "Dark mode"}
        </span>
      )}
    </button>
  );
}

