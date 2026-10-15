"use client";

import { useEffect } from "react";

/**
 * Modo oscuro permanente en ENIGMA Producciones.
 * Los selectores de cambio a modo claro han sido eliminados por requerimiento.
 */
export function ThemeToggle(_props: { withLabel?: boolean }) {
  useEffect(() => {
    if (typeof document !== "undefined") {
      document.documentElement.classList.remove("light");
      document.documentElement.classList.add("dark");
      document.documentElement.style.colorScheme = "dark";
      try {
        localStorage.setItem("enigma-theme", "dark");
      } catch {}
    }
  }, []);

  return null;
}
