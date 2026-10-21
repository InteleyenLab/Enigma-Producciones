"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { Sun, Moon } from "lucide-react";
import { FirestoreSyncProvider } from "./firestore-sync-provider";

type InternoTheme = "light" | "dark";

interface InternoThemeContextType {
  theme: InternoTheme;
  toggleTheme: () => void;
  setTheme: (t: InternoTheme) => void;
}

const STORAGE_KEY = "enigma-theme-accessible-v4";

const InternoThemeContext = createContext<InternoThemeContextType>({
  theme: "light",
  toggleTheme: () => {},
  setTheme: () => {},
});

export function InternoThemeProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  // Por defecto en el Dashboard Privado: Modo Claro de Alto Contraste Accesible (WCAG AA+) con opción a Modo Oscuro
  const [theme, setThemeState] = useState<InternoTheme>("light");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as InternoTheme | null;
      if (saved === "light" || saved === "dark") {
        setThemeState(saved);
      } else {
        setThemeState("light");
        localStorage.setItem(STORAGE_KEY, "light");
      }
    } catch {
      setThemeState("light");
    }
  }, []);

  const setTheme = (t: InternoTheme) => {
    setThemeState(t);
    try {
      localStorage.setItem(STORAGE_KEY, t);
    } catch {}
  };

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  // En la pantalla de login (/interno), se mantiene exactamente la paleta, marca y estilo estético de la Página Pública de ENIGMA
  const isLoginRoute = pathname === "/interno" || pathname === "/interno/";
  const effectiveTheme: InternoTheme = isLoginRoute ? "dark" : theme;
  const isLight = effectiveTheme === "light";

  if (isLoginRoute) {
    return (
      <InternoThemeContext.Provider value={{ theme: "dark", toggleTheme, setTheme }}>
        <FirestoreSyncProvider>
          <div
            data-theme="dark"
            className="min-h-screen flex flex-col bg-[#0b0a08] text-[#f4efe4] [--background:#0b0a08] [--foreground:#f4efe4] [--card:#16130e] [--gold:#c9a227] [--gold-light:#e8cf7a] [--gold-dark:#8f7117] [--border-subtle:#2a2317] [--text-muted:#a89c82]"
          >
            {children}
          </div>
        </FirestoreSyncProvider>
      </InternoThemeContext.Provider>
    );
  }

  return (
    <InternoThemeContext.Provider value={{ theme: effectiveTheme, toggleTheme, setTheme }}>
      <FirestoreSyncProvider>
        <div
          data-theme={effectiveTheme}
          className={`interno-root min-h-screen flex flex-col transition-colors duration-200 ${
            isLight
              ? "bg-[#f8fafc] text-[#0f172a] [--primary:#1d4ed8] [--primary-hover:#1e40af] [--gold:#1d4ed8] [--gold-light:#2563eb] [--gold-hover:#1e40af] [--card:#ffffff] [--card-hover:#f1f5f9] [--border-subtle:#cbd5e1] [--line:#cbd5e1] [--text-main:#0f172a] [--text-muted:#334155] [--surface-bg:#f8fafc] [--header-bg:#ffffff] [--sidebar-bg:#ffffff] [--sidebar-active:#e2e8f0]"
              : "bg-[#090d16] text-[#f8fafc] [--primary:#3b82f6] [--primary-hover:#2563eb] [--gold:#3b82f6] [--gold-light:#60a5fa] [--gold-hover:#2563eb] [--card:#111827] [--card-hover:#1f2937] [--border-subtle:#1e293b] [--line:#1e293b] [--text-main:#f8fafc] [--text-muted:#94a3b8] [--surface-bg:#090d16] [--header-bg:#111827] [--sidebar-bg:#0d121f] [--sidebar-active:#1f2937]"
          }`}
        >
          {children}
        </div>
      </FirestoreSyncProvider>
    </InternoThemeContext.Provider>
  );
}

export function useInternoTheme() {
  return useContext(InternoThemeContext);
}

export function InternoThemeToggle() {
  const { theme, toggleTheme } = useInternoTheme();
  return (
    <button
      type="button"
      onClick={toggleTheme}
      className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--card-hover)] transition cursor-pointer"
      title={
        theme === "light"
          ? "Cambiar a modo oscuro"
          : "Cambiar a modo claro de alto contraste"
      }
      aria-label="Alternar tema del panel"
    >
      {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
    </button>
  );
}
