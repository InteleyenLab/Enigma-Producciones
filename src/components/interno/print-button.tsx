"use client";

import { Printer } from "lucide-react";

export function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="flex items-center gap-1.5 rounded-md bg-[var(--gold)] px-4 py-2 text-sm font-semibold text-[#0b0a08] transition hover:bg-[var(--gold-light)]"
    >
      <Printer className="h-4 w-4" aria-hidden /> Descargar PDF
    </button>
  );
}
