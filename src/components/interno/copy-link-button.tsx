"use client";

import { useEffect, useState } from "react";
import { Check, Link2 } from "lucide-react";

// Copia al portapapeles el enlace interactivo del cliente
// (https://…/cotizacion/<token>) para enviarlo por WhatsApp o correo.
export function CopyLinkButton({ url }: { url: string }) {
  const [ok, setOk] = useState(false);

  useEffect(() => {
    if (!ok) return;
    const t = setTimeout(() => setOk(false), 2200);
    return () => clearTimeout(t);
  }, [ok]);

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(url);
          setOk(true);
        } catch {
          // Portapapeles bloqueado (http sin HTTPS): selección visual de respaldo
          window.prompt("Copia el enlace del cliente:", url);
        }
      }}
      title="Copiar el enlace interactivo para el cliente"
      className="flex items-center gap-1.5 rounded-md border border-[var(--line)] px-3 py-2 text-sm text-[#f4efe4]/80 transition hover:border-[var(--gold)] hover:text-[var(--gold)]"
    >
      {ok ? <Check className="h-4 w-4 text-emerald-400" aria-hidden /> : <Link2 className="h-4 w-4" aria-hidden />}
      {ok ? "Enlace copiado" : "Copiar enlace del cliente"}
    </button>
  );
}
