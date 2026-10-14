"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { LogOut, Settings } from "lucide-react";
import { withInternalSession, clearClientSessionToken, getClientSessionToken } from "@/lib/interno-client";
import { InternoThemeToggle } from "@/components/interno/interno-theme-provider";

export function PanelTopbar() {
  const router = useRouter();
  const pathname = usePathname();
  const token = typeof window !== "undefined" ? getClientSessionToken() : null;

  async function logout() {
    clearClientSessionToken();
    await fetch("/api/interno/logout", { method: "POST" });
    router.replace("/interno");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--header-bg)]/95 backdrop-blur transition-colors duration-200 shadow-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        {/* Logo de ENIGMA con texto 'Cotizador' */}
        <Link href={withInternalSession("/interno/panel", token)} className="flex items-center gap-3">
          <Image src="/images/logo-e.png" alt="ENIGMA" width={34} height={34} />
          <span className="leading-tight">
            <span className="block font-display text-lg font-bold tracking-[0.22em] text-[var(--text-main)]">
              ENIGMA
            </span>
            <span className="block text-[9px] uppercase tracking-[0.3em] font-semibold text-[var(--gold)]">
              Cotizador
            </span>
          </span>
        </Link>

        {/* Acciones del header: Modo Claro/Oscuro, Configuración y Salir */}
        <div className="flex items-center gap-2.5">
          {/* Botón de Modo Oscuro / Modo Claro */}
          <InternoThemeToggle />

          {/* Configuración */}
          <Link
            href={withInternalSession("/interno/panel/config", token)}
            className={`flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
              pathname.startsWith("/interno/panel/config")
                ? "border-[var(--gold)]/60 bg-[var(--gold)]/10 text-[var(--gold)] font-semibold"
                : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:border-[var(--gold)] hover:text-[var(--gold)]"
            }`}
            aria-label="Configuración del cotizador"
            title="Configuración: inventario, términos y general"
          >
            <Settings className="h-4 w-4" aria-hidden />
            <span className="hidden md:inline">Configuración</span>
          </Link>

          {/* Salir */}
          <button
            onClick={logout}
            className="flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] px-3 py-1.5 text-xs text-[var(--text-muted)] transition hover:border-red-400/50 hover:text-red-500 sm:text-sm cursor-pointer"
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
