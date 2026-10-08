"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { LogOut, FilePlus2, Settings } from "lucide-react";

export function PanelTopbar() {
  const router = useRouter();
  const pathname = usePathname();

  async function logout() {
    await fetch("/api/interno/logout", { method: "POST" });
    router.replace("/interno");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--line)] bg-[#0b0a08]/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/interno/panel" className="flex items-center gap-3">
          <Image src="/images/logo-e.png" alt="ENIGMA" width={34} height={34} />
          <span className="leading-tight">
            <span className="block font-serif text-lg font-semibold tracking-[0.22em]">ENIGMA</span>
            <span className="block text-[9px] uppercase tracking-[0.3em] text-[var(--gold)]">Cotizador interno</span>
          </span>
        </Link>
        <div className="flex items-center gap-2">
          <Link
            href="/interno/panel/config"
            className={`flex items-center gap-1.5 rounded-md border px-3 py-2 text-xs transition sm:text-sm ${
              pathname.startsWith("/interno/panel/config")
                ? "border-[var(--gold)]/60 bg-[var(--gold)]/10 text-[var(--gold)]"
                : "border-[var(--line)] text-[#f4efe4]/70 hover:border-[var(--gold)]/50 hover:text-[var(--gold)]"
            }`}
            aria-label="Configuración del cotizador"
            title="Configuración: inventario, términos y general"
          >
            <Settings className="h-4 w-4" aria-hidden />
            <span className="hidden md:inline">Configuración</span>
          </Link>
          <Link
            href="/interno/panel/nueva"
            className="flex items-center gap-1.5 rounded-md bg-[var(--gold)] px-3 py-2 text-xs font-semibold text-[#0b0a08] transition hover:bg-[var(--gold-light)] sm:px-4 sm:text-sm"
          >
            <FilePlus2 className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Nueva cotización</span>
            <span className="sm:hidden">Nueva</span>
          </Link>
          <button
            onClick={logout}
            className="flex items-center gap-1.5 rounded-md border border-[var(--line)] px-3 py-2 text-xs text-[#f4efe4]/70 transition hover:border-[var(--gold)]/50 hover:text-[var(--gold)] sm:text-sm"
            aria-label="Cerrar sesión"
          >
            <LogOut className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Salir</span>
          </button>
        </div>
      </div>
    </header>
  );
}
