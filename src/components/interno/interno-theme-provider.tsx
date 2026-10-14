"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { Sun, Moon } from "lucide-react";

type InternoTheme = "light" | "dark";

interface InternoThemeContextType {
  theme: InternoTheme;
  toggleTheme: () => void;
  setTheme: (t: InternoTheme) => void;
}

const InternoThemeContext = createContext<InternoThemeContextType>({
  theme: "light",
  toggleTheme: () => {},
  setTheme: () => {},
});

function applyDomTheme(next: InternoTheme) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  if (next === "light") {
    root.classList.remove("dark");
    root.classList.add("light");
    root.style.colorScheme = "light";
  } else {
    root.classList.remove("light");
    root.classList.add("dark");
    root.style.colorScheme = "dark";
  }
}

export function InternoThemeProvider({ children }: { children: React.ReactNode }) {
  // Por requerimiento explícito: Por defecto al entrar al cotizador debe estar en MODO CLARO.
  const [theme, setThemeState] = useState<InternoTheme>("light");
  const [, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    try {
      const stored = localStorage.getItem("enigma-interno-theme");
      if (stored === "dark") {
        setThemeState("dark");
        applyDomTheme("dark");
      } else {
        // Por defecto claro
        setThemeState("light");
        applyDomTheme("light");
        if (!stored) {
          localStorage.setItem("enigma-interno-theme", "light");
        }
      }
    } catch {
      applyDomTheme("light");
    }
  }, []);

  const setTheme = (next: InternoTheme) => {
    setThemeState(next);
    applyDomTheme(next);
    try {
      localStorage.setItem("enigma-interno-theme", next);
    } catch {}
  };

  const toggleTheme = () => {
    const next = theme === "light" ? "dark" : "light";
    setTheme(next);
  };

  return (
    <InternoThemeContext.Provider value={{ theme, toggleTheme, setTheme }}>
      <div
        className={
          theme === "light"
            ? "interno-root min-h-screen flex flex-col bg-[#f8fafc] text-[#0f172a] transition-colors duration-200 [--gold:#b48312] [--gold-light:#c9941a] [--gold-hover:#966a07] [--card:#ffffff] [--card-hover:#f1f5f9] [--border-subtle:#e2e8f0] [--line:rgba(180,131,18,0.30)] [--text-main:#0f172a] [--text-muted:#64748b] [--surface-bg:#f8fafc] [--header-bg:#ffffff]"
            : "interno-root min-h-screen flex flex-col bg-[#0b0a08] text-[#f4efe4] transition-colors duration-200 [--gold:#c9a227] [--gold-light:#e3c25b] [--gold-hover:#e8cf7a] [--card:#16130e] [--card-hover:#1f1b14] [--border-subtle:rgba(201,162,39,0.22)] [--line:rgba(201,162,39,0.22)] [--text-main:#f4efe4] [--text-muted:#a89c82] [--surface-bg:#0b0a08] [--header-bg:#0b0a08]"
        }
      >
        {children}
      </div>
    </InternoThemeContext.Provider>
  );
}

export function useInternoTheme() {
  return useContext(InternoThemeContext);
}

export function InternoThemeToggle() {
  const { theme, toggleTheme } = useInternoTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isLight = mounted ? theme === "light" : true;

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex items-center gap-1.5 rounded-md border border-[var(--line)] px-2.5 py-1.5 text-xs font-semibold transition hover:border-[var(--gold)] hover:text-[var(--gold)] cursor-pointer"
      title={isLight ? "Cambiar a modo oscuro" : "Cambiar a modo claro"}
      aria-label="Alternar modo claro / modo oscuro"
    >
      {isLight ? (
        <>
          <Sun className="h-4 w-4 text-amber-600 animate-in spin-in-180" />
          <span className="hidden sm:inline text-amber-700 font-medium">Modo claro</span>
        </>
      ) : (
        <>
          <Moon className="h-4 w-4 text-[var(--gold)] animate-in spin-in-180" />
          <span className="hidden sm:inline text-[var(--gold)] font-medium">Modo oscuro</span>
        </>
      )}
    </button>
  );
}
