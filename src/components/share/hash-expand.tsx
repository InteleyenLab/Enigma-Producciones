"use client";

// Si la URL trae un ancla (#d-3, #x-0 …), abre automáticamente esa descripción
// («mostrar más...») y desplaza la vista hasta la fila resaltándola. Es el
// destino de los enlaces que vienen desde el PDF.
import { useEffect } from "react";

export function HashExpand() {
  useEffect(() => {
    const raw = window.location.hash.replace(/^#/, "");
    if (!raw) return;

    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      const el = document.getElementById(raw);
      if (!el) {
        if (tries > 40) clearInterval(timer); // ~8 s y desiste
        return;
      }
      // Expande la descripción si tiene botón «mostrar más...»
      const btn = el.querySelector<HTMLElement>('button[aria-expanded="false"]');
      if (btn) btn.click();
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.add("desc-flash");
      setTimeout(() => el.classList.remove("desc-flash"), 2400);
      clearInterval(timer);
    }, 200);

    return () => clearInterval(timer);
  }, []);

  return null;
}
