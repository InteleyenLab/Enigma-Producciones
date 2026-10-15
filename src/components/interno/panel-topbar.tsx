"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import {
  Plus,
  User,
  ChevronDown,
  Settings,
  Package,
  FileSpreadsheet,
  ScrollText,
  Building2,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { withInternalSession, clearClientSessionToken, getClientSessionToken } from "@/lib/interno-client";

export function PanelTopbar() {
  const router = useRouter();
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [navOpen, setNavOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const token = typeof window !== "undefined" ? getClientSessionToken() : null;

  // Cerrar menús al hacer click fuera o al presionar Escape
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setNavOpen(false);
      }
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setNavOpen(false);
      }
    }
    if (menuOpen || navOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen, navOpen]);

  // Cerrar menús al navegar
  useEffect(() => {
    setMenuOpen(false);
    setNavOpen(false);
  }, [pathname]);

  async function logout() {
    setMenuOpen(false);
    clearClientSessionToken();
    await fetch("/api/interno/logout", { method: "POST" });
    router.replace("/interno");
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 border-b border-[#c9a227]/20 bg-[#0b0a08]/95 backdrop-blur transition-colors duration-200 shadow-lg shadow-black/40">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        {/* Logo de ENIGMA con selector desplegable de pestañas (hover / click) */}
        <div
          ref={navRef}
          className="relative"
          onMouseEnter={() => setNavOpen(true)}
          onMouseLeave={() => setNavOpen(false)}
        >
          <button
            type="button"
            onClick={() => setNavOpen((prev) => !prev)}
            aria-expanded={navOpen}
            aria-haspopup="true"
            className="group flex items-center gap-2.5 rounded-xl border border-transparent px-2 py-1.5 transition-all hover:border-[#c9a227]/30 hover:bg-[#16130e] cursor-pointer"
            title="Cambiar de pestaña: Dashboard, Cotizaciones, Clientes"
          >
            <div className="relative h-9 w-9 overflow-hidden rounded-lg border border-[#c9a227]/40 bg-[#16130e] p-1 shadow-sm transition-transform group-hover:scale-105">
              <Image src="/images/logo-e.png" alt="ENIGMA" fill className="object-contain p-1" sizes="36px" />
            </div>
            <span className="text-left leading-tight">
              <span className="block font-display text-lg font-bold tracking-[0.22em] text-[#f4efe4]">
                ENIGMA
              </span>
              <span className="flex items-center gap-1 text-[9px] uppercase tracking-[0.3em] font-semibold text-[#c9a227]">
                Cotizador
                <ChevronDown className={`h-3 w-3 transition-transform duration-200 ${navOpen ? "rotate-180" : ""}`} />
              </span>
            </span>
          </button>

          {/* Menú desplegable del Logo ENIGMA */}
          {navOpen && (
            <div
              role="menu"
              className="absolute left-0 mt-1 w-64 origin-top-left rounded-2xl border border-[#c9a227]/35 bg-[#14110c] p-2 text-sm shadow-2xl shadow-black/90 ring-1 ring-black/50 backdrop-blur-xl animate-in fade-in-50 zoom-in-95 z-50"
            >
              <div className="mb-2 border-b border-[#c9a227]/15 px-3 py-2">
                <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#c9a227]">
                  Vistas del Cotizador
                </p>
                <p className="text-[11px] text-[#a89c82]">Selecciona la sección a la que deseas ingresar</p>
              </div>

              <div className="space-y-1">
                <Link
                  href={withInternalSession("/interno/panel?tab=dashboard", token)}
                  onClick={() => setNavOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#f4efe4] transition hover:bg-[#c9a227]/20 hover:text-[#c9a227]"
                  role="menuitem"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#c9a227]/15 text-[#c9a227]">
                    📊
                  </span>
                  <div>
                    <span className="block font-bold">Dashboard</span>
                    <span className="block text-[10px] text-[#a89c82] font-normal">Métricas y actividad reciente</span>
                  </div>
                </Link>

                <Link
                  href={withInternalSession("/interno/panel?tab=cotizaciones", token)}
                  onClick={() => setNavOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#f4efe4] transition hover:bg-[#c9a227]/20 hover:text-[#c9a227]"
                  role="menuitem"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#c9a227]/15 text-[#c9a227]">
                    📋
                  </span>
                  <div>
                    <span className="block font-bold">Cotizaciones</span>
                    <span className="block text-[10px] text-[#a89c82] font-normal">Tabla completa de propuestas</span>
                  </div>
                </Link>

                <Link
                  href={withInternalSession("/interno/panel?tab=clientes", token)}
                  onClick={() => setNavOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-xs font-semibold text-[#f4efe4] transition hover:bg-[#c9a227]/20 hover:text-[#c9a227]"
                  role="menuitem"
                >
                  <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#c9a227]/15 text-[#c9a227]">
                    👥
                  </span>
                  <div>
                    <span className="block font-bold">Directorio de Clientes</span>
                    <span className="block text-[10px] text-[#a89c82] font-normal">Base de datos y autocompletado</span>
                  </div>
                </Link>

                <div className="my-1 border-t border-[#c9a227]/15" />

                <Link
                  href={withInternalSession("/interno/panel/nueva", token)}
                  onClick={() => setNavOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[#c9a227] transition hover:bg-[#c9a227]/15"
                  role="menuitem"
                >
                  <Plus className="h-4 w-4" />
                  <span>Crear nueva cotización</span>
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* Acciones principales en el header: Botón NUEVA COTIZACIÓN + Menú Admin */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Botón principal NUEVA COTIZACIÓN con máximo protagonismo */}
          <Link
            href={withInternalSession("/interno/panel/nueva", token)}
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#c9a227] via-[#e3c25b] to-[#c9a227] px-4 py-2 sm:px-5 sm:py-2.5 text-xs sm:text-sm font-bold tracking-wider text-black shadow-md shadow-[#c9a227]/25 transition-all hover:scale-[1.02] hover:brightness-110 active:scale-[0.98] cursor-pointer"
            title="Crear una nueva cotización"
          >
            <Plus className="h-4 w-4 stroke-[3]" aria-hidden />
            <span>NUEVA COTIZACIÓN</span>
          </Link>

          {/* Menú desplegable de usuario Admin */}
          <div className="relative" ref={menuRef}>
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="true"
              className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs sm:text-sm font-medium transition-all cursor-pointer ${
                menuOpen
                  ? "border-[#c9a227] bg-[#1a1610] text-[#c9a227] shadow-sm shadow-[#c9a227]/20"
                  : "border-[#c9a227]/25 bg-[#16130e] text-[#f4efe4] hover:border-[#c9a227]/60 hover:bg-[#1a1610]"
              }`}
            >
              <div className="relative flex h-6 w-6 items-center justify-center rounded-full bg-[#c9a227]/15 text-[#c9a227] border border-[#c9a227]/30">
                <User className="h-3.5 w-3.5" aria-hidden />
                <span className="absolute -bottom-0.5 -right-0.5 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-[#0b0a08]" />
              </div>
              <span className="font-semibold tracking-wide">Admin</span>
              <ChevronDown
                className={`h-4 w-4 text-[#c9a227]/80 transition-transform duration-200 ${
                  menuOpen ? "rotate-180 text-[#c9a227]" : ""
                }`}
                aria-hidden
              />
            </button>

            {/* Menú flotante desplegable */}
            {menuOpen && (
              <div
                role="menu"
                className="absolute right-0 mt-2 w-64 origin-top-right rounded-2xl border border-[#c9a227]/30 bg-[#14110c] p-2 text-sm shadow-2xl shadow-black/80 ring-1 ring-black/40 backdrop-blur-xl animate-in fade-in-50 zoom-in-95 z-50"
              >
                {/* Cabecera del usuario */}
                <div className="mb-2 border-b border-[#c9a227]/15 px-3 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#c9a227]/20 text-[#c9a227]">
                      <ShieldCheck className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="text-xs font-bold uppercase tracking-wider text-[#f4efe4]">
                        Administrador
                      </p>
                      <p className="text-[11px] text-[#a89c82]">Sesión activa · ENIGMA</p>
                    </div>
                  </div>
                </div>

                {/* Enlaces de configuración y módulos requeridos */}
                <div className="space-y-0.5">
                  <Link
                    href={withInternalSession("/interno/panel/config?tab=inventario", token)}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#f4efe4]/85 transition hover:bg-[#c9a227]/15 hover:text-[#c9a227]"
                    role="menuitem"
                  >
                    <Package className="h-4 w-4 text-[#c9a227]" aria-hidden />
                    <span>Inventario de equipos</span>
                  </Link>

                  <Link
                    href={withInternalSession("/interno/panel/config?tab=sheets", token)}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#f4efe4]/85 transition hover:bg-[#c9a227]/15 hover:text-[#c9a227]"
                    role="menuitem"
                  >
                    <FileSpreadsheet className="h-4 w-4 text-[#c9a227]" aria-hidden />
                    <span>Sincronización Google Sheets</span>
                  </Link>

                  <Link
                    href={withInternalSession("/interno/panel/config?tab=terminos", token)}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#f4efe4]/85 transition hover:bg-[#c9a227]/15 hover:text-[#c9a227]"
                    role="menuitem"
                  >
                    <ScrollText className="h-4 w-4 text-[#c9a227]" aria-hidden />
                    <span>Términos por defecto</span>
                  </Link>

                  <Link
                    href={withInternalSession("/interno/panel/config?tab=general", token)}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#f4efe4]/85 transition hover:bg-[#c9a227]/15 hover:text-[#c9a227]"
                    role="menuitem"
                  >
                    <Building2 className="h-4 w-4 text-[#c9a227]" aria-hidden />
                    <span>Datos de empresa y PDF</span>
                  </Link>

                  <Link
                    href={withInternalSession("/interno/panel/config", token)}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-[#f4efe4]/85 transition hover:bg-[#c9a227]/15 hover:text-[#c9a227]"
                    role="menuitem"
                  >
                    <Settings className="h-4 w-4 text-[#c9a227]" aria-hidden />
                    <span>Configuración general</span>
                  </Link>
                </div>

                {/* Separador */}
                <div className="my-1.5 border-t border-[#c9a227]/15" />

                {/* Opción Salir */}
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-medium text-red-400 transition hover:bg-red-500/10 hover:text-red-300 cursor-pointer"
                  role="menuitem"
                >
                  <LogOut className="h-4 w-4" aria-hidden />
                  <span>Salir (Cerrar sesión)</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
