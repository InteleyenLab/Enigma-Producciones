"use client";

import React, { createContext, useContext, useEffect } from "react";

type InternoTheme = "dark";

interface InternoThemeContextType {
  theme: InternoTheme;
  toggleTheme: () => void;
  setTheme: (t: InternoTheme) => void;
}

const InternoThemeContext = createContext<InternoThemeContextType>({
  theme: "dark",
  toggleTheme: () => {},
  setTheme: () => {},
});

function applyDomTheme() {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.remove("light");
  root.classList.add("dark");
  root.style.colorScheme = "dark";
}

export function InternoThemeProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    applyDomTheme();
    try {
      localStorage.setItem("enigma-interno-theme", "dark");
      localStorage.setItem("enigma-theme", "dark");
    } catch {}
  }, []);

  return (
    <InternoThemeContext.Provider value={{ theme: "dark", toggleTheme: () => {}, setTheme: () => {} }}>
      <div
        className="interno-root min-h-screen flex flex-col bg-[#0b0a08] text-[#f4efe4] transition-colors duration-200 [--gold:#c9a227] [--gold-light:#e3c25b] [--gold-hover:#e8cf7a] [--card:#16130e] [--card-hover:#1f1b14] [--border-subtle:rgba(201,162,39,0.22)] [--line:rgba(201,162,39,0.22)] [--text-main:#f4efe4] [--text-muted:#a89c82] [--surface-bg:#0b0a08] [--header-bg:#0b0a08]"
      >
        {children}
      </div>
    </InternoThemeContext.Provider>
  );
}

export function useInternoTheme() {
  return useContext(InternoThemeContext);
}

/**
 * Componente retirado: Modo oscuro permanente.
 */
export function InternoThemeToggle() {
  return null;
}
