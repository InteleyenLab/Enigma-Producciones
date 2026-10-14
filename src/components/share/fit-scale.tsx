"use client";

// Ajusta la hoja de cotización (ancho fijo 216 mm ≈ 816 px) a pantallas
// pequeñas usando CSS zoom, que reescala también la altura del layout —
// el cliente puede leer la cotización completa en el celular sin scroll
// horizontal.
import { useEffect, useState } from "react";

export function FitScale({ children }: { children: React.ReactNode }) {
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const update = () => {
      const s = Math.min(1, (window.innerWidth - 12) / 816);
      setScale(s > 0 && s < 1 ? s : 1);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return <div style={scale < 1 ? { zoom: scale } : undefined}>{children}</div>;
}
