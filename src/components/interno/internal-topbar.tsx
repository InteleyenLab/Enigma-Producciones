"use client";

import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Bell,
  Sun,
  Moon,
  LogOut,
  Settings,
  User,
  ShieldCheck,
  ChevronDown,
  FileText,
  Clock,
  CheckCircle2,
  X,
  ExternalLink,
} from "lucide-react";
import {
  authFetch,
  clearClientSessionToken,
  getClientSessionToken,
  withInternalSession,
} from "@/lib/interno-client";
import { useInternoTheme } from "./interno-theme-provider";
import { quoteNumberLabel } from "@/lib/quote";
import { formatClientName } from "@/lib/client-utils";

interface SessionProfile {
  username: string;
  displayName: string;
  email: string;
  roleId: string;
  roleName: string;
  canAccessConfig: boolean;
}

interface NotificationAlert {
  id: string;
  title: string;
  description: string;
  type: "urgente" | "aprobada";
  href: string;
  date: string;
}

export function InternalTopbar() {
  const router = useRouter();
  const { theme, toggleTheme } = useInternoTheme();
  const [token, setToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<SessionProfile>({
    username: "enigma",
    displayName: "Carlos Puello",
    email: "Gerencia General",
    roleId: "SUPERADMIN",
    roleName: "Gerencia General",
    canAccessConfig: true,
  });

  const [searchQuery, setSearchQuery] = useState("");
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifMenuOpen, setNotifMenuOpen] = useState(false);
  const [alerts, setAlerts] = useState<NotificationAlert[]>([]);
  const [searchModalOpen, setSearchModalOpen] = useState(false);

  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = getClientSessionToken();
    setToken(t);

    authFetch("/api/interno/session")
      .then((r) => r.json())
      .then((d) => {
        if (d?.authenticated && d?.user) {
          const rawRole = d.role?.name || d.user.role || "Gerencia General";
          const cleanRole = rawRole.replace(/superadministrador/i, "").trim();
          setProfile({
            username: d.user.username || "enigma",
            displayName: d.user.displayName || "Carlos Puello",
            email: d.user.email || "Gerencia General",
            roleId: d.role?.id || "SUPERADMIN",
            roleName: cleanRole || "Gerencia General",
            canAccessConfig: d.role?.permissions?.canAccessConfig ?? true,
          });
        }
      })
      .catch(() => {});

    // Cargar alertas y seguimiento inteligente de cotizaciones para la campana
    authFetch("/api/interno/quotes")
      .then((r) => r.json())
      .then((data) => {
        const quotes: Array<any> = Array.isArray(data?.quotes) ? data.quotes : [];
        const now = new Date();
        const list: NotificationAlert[] = [];
        let approvedCount = 0;
        let pendingCount = 0;

        for (const q of quotes) {
          const created = new Date(q.createdAt || q.updatedAt);
          const ageDays = Math.floor((now.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));

          if (q.status === "enviada" || q.status === "borrador") {
            pendingCount++;
            if (q.dueDate) {
              const due = new Date(q.dueDate);
              const diffDays = Math.ceil(
                (due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
              );
              if (diffDays < 0) {
                list.push({
                  id: `expired-${q.id}`,
                  type: "urgente",
                  title: `Cotización ${quoteNumberLabel(q.number)} Vencida`,
                  description: `${formatClientName(q.clientName)} · Venció hace ${Math.abs(diffDays)} día(s). Requiere reactivación.`,
                  href: `/interno/cotizaciones/${q.id}`,
                  date: "Vencida",
                });
              } else if (diffDays <= 5) {
                list.push({
                  id: `due-${q.id}`,
                  type: "urgente",
                  title: `Próxima a vencer · ${quoteNumberLabel(q.number)}`,
                  description: `${formatClientName(q.clientName)} · vence en ${diffDays === 0 ? "hoy" : `${diffDays} día(s)`}`,
                  href: `/interno/cotizaciones/${q.id}`,
                  date: diffDays === 0 ? "Vence hoy" : `${diffDays}d`,
                });
              }
            } else if (ageDays >= 5 && q.status === "enviada") {
              list.push({
                id: `followup-${q.id}`,
                type: "urgente",
                title: `Seguimiento pendiente · ${quoteNumberLabel(q.number)}`,
                description: `${formatClientName(q.clientName)} · enviada hace ${ageDays} días sin confirmar.`,
                href: `/interno/cotizaciones/${q.id}`,
                date: `${ageDays}d`,
              });
            }
          } else if (q.status === "aprobada") {
            approvedCount++;
            if (ageDays <= 30) {
              list.push({
                id: `appr-${q.id}`,
                type: "aprobada",
                title: `Evento Confirmado · ${formatClientName(q.clientName)}`,
                description: `Cotización ${quoteNumberLabel(q.number)} lista para producción técnica.`,
                href: `/interno/cotizaciones/${q.id}`,
                date: "Confirmado",
              });
            }
          }
        }

        if (approvedCount > 0) {
          list.unshift({
            id: "goal-milestone",
            type: "aprobada",
            title: `Objetivo Activo: ${approvedCount} Eventos Ganados`,
            description: `${pendingCount} cotizaciones en seguimiento y negociación en curso.`,
            href: "/interno/dashboard?tab=cotizaciones",
            date: "Meta",
          });
        }

        setAlerts(list.slice(0, 10));
      })
      .catch(() => {});
  }, []);

  // Cierre de menús al hacer clic afuera
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
      if (notifMenuRef.current && !notifMenuRef.current.contains(e.target as Node)) {
        setNotifMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Atajo Ctrl+K / Cmd+K para abrir buscador
  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setSearchModalOpen(true);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const logout = async () => {
    clearClientSessionToken();
    try {
      await fetch("/api/interno/logout", { method: "POST", credentials: "include" });
    } catch {}
    if (typeof window !== "undefined") {
      window.location.href = "/interno";
    }
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    router.push(withInternalSession(`/interno/dashboard?tab=cotizaciones&q=${encodeURIComponent(searchQuery.trim())}`, token));
    setSearchModalOpen(false);
  };

  const initials = profile.displayName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      <header className="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-[var(--border-subtle)] bg-[var(--surface-bg)]/80 px-4 backdrop-blur-md transition-colors sm:px-6 lg:px-8">
        {/* Buscador Superior con Lupa Universal y atajo estándar */}
        <div className="flex items-center flex-1 max-w-md">
          <button
            type="button"
            onClick={() => setSearchModalOpen(true)}
            className="flex items-center gap-2.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-3.5 py-2 text-xs text-[var(--text-muted)] hover:border-[var(--primary,#1d4ed8)] hover:text-[var(--text-main)] transition shadow-2xs cursor-pointer"
          >
            <Search className="h-4 w-4 text-[var(--primary,#1d4ed8)] shrink-0" />
            <span className="truncate">Buscar cotizaciones, clientes, equipos...</span>
            <kbd className="ml-auto hidden sm:inline-flex items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-2 py-0.5 font-mono text-[10px] font-semibold text-[var(--text-muted)]">
              Ctrl + K
            </kbd>
          </button>
        </div>

        {/* Zona Derecha: Theme Toggle, Notificaciones y Avatar Dropdown */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Interruptor Modo Claro / Modo Oscuro */}
          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--card-hover)] transition cursor-pointer shadow-2xs"
            title={theme === "light" ? "Activar Modo Oscuro" : "Activar Modo Claro"}
            aria-label="Cambiar tema visual"
          >
            {theme === "light" ? (
              <Moon className="h-4 w-4 text-slate-700 dark:text-slate-200" />
            ) : (
              <Sun className="h-4 w-4 text-amber-400" />
            )}
          </button>

          {/* Campana de Notificaciones con Menú Desplegable */}
          <div className="relative" ref={notifMenuRef}>
            <button
              type="button"
              onClick={() => setNotifMenuOpen((v) => !v)}
              className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--card-hover)] transition cursor-pointer shadow-2xs"
              title="Notificaciones y alertas comerciales"
              aria-label="Ver notificaciones"
            >
              <Bell className="h-4 w-4" />
              {alerts.length > 0 && (
                <span className="absolute top-1.5 right-1.5 flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-500 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--primary,#1d4ed8)]" />
                </span>
              )}
            </button>

            {notifMenuOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-3 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5 px-2">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-xs text-[var(--text-main)]">
                      Alertas y Notificaciones
                    </span>
                    <span className="rounded-full bg-blue-500/10 px-2 py-0.5 text-[10px] font-bold text-[var(--primary,#1d4ed8)]">
                      {alerts.length}
                    </span>
                  </div>
                  <Link
                    href={withInternalSession("/interno/notificaciones", token)}
                    onClick={() => setNotifMenuOpen(false)}
                    className="text-[11px] font-semibold text-[var(--primary,#1d4ed8)] hover:underline"
                  >
                    Ver todas
                  </Link>
                </div>

                <div className="divide-y divide-[var(--border-subtle)] max-h-72 overflow-y-auto py-1">
                  {alerts.length === 0 ? (
                    <div className="py-8 text-center text-xs text-[var(--text-muted)]">
                      No hay alertas pendientes en este momento.
                    </div>
                  ) : (
                    alerts.map((al) => (
                      <Link
                        key={al.id}
                        href={withInternalSession(al.href, token)}
                        onClick={() => setNotifMenuOpen(false)}
                        className="flex items-start gap-2.5 p-2.5 hover:bg-[var(--surface-bg)] rounded-xl transition"
                      >
                        <div
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                            al.type === "urgente"
                              ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                              : "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          }`}
                        >
                          {al.type === "urgente" ? (
                            <Clock className="h-4 w-4" />
                          ) : (
                            <CheckCircle2 className="h-4 w-4" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-[var(--text-main)] truncate">
                            {al.title}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)] line-clamp-1 mt-0.5">
                            {al.description}
                          </p>
                        </div>
                      </Link>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          <div className="h-6 w-[1px] bg-[var(--border-subtle)] mx-0.5 hidden sm:block" />

          {/* Avatar del Usuario con Menú Desplegable (Dropdown) */}
          <div className="relative" ref={userMenuRef}>
            <button
              type="button"
              onClick={() => setUserMenuOpen((v) => !v)}
              className="flex items-center gap-2 rounded-xl p-1.5 hover:bg-[var(--card)] border border-transparent hover:border-[var(--border-subtle)] transition cursor-pointer"
              aria-label="Abrir menú de usuario"
            >
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--primary,#1d4ed8)] text-white text-xs font-bold shadow-xs shrink-0">
                {initials || "CP"}
              </div>
              <div className="hidden md:block text-left pr-1">
                <span className="block text-xs font-bold text-[var(--text-main)] leading-tight truncate max-w-[120px]">
                  {profile.displayName}
                </span>
                <span className="block text-[10px] text-[var(--text-muted)] leading-tight truncate max-w-[120px]">
                  {profile.roleName}
                </span>
              </div>
              <ChevronDown className="h-3.5 w-3.5 text-[var(--text-muted)] hidden md:block" />
            </button>

            {userMenuOpen && (
              <div className="absolute right-0 mt-2 w-64 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-2 shadow-2xl z-50 animate-in fade-in zoom-in-95 duration-150 space-y-1">
                {/* Cabecera del usuario en dropdown */}
                <div className="px-3 py-2.5 border-b border-[var(--border-subtle)] mb-1">
                  <p className="font-bold text-xs text-[var(--text-main)]">
                    {profile.displayName}
                  </p>
                  <div className="flex items-center gap-1.5 mt-1 text-[11px] font-semibold text-[var(--primary,#1d4ed8)]">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                    <span>{profile.roleName}</span>
                  </div>
                </div>

                {/* Enlaces Rápidos del Usuario */}
                <Link
                  href={withInternalSession("/interno/dashboard?tab=cotizaciones", token)}
                  onClick={() => setUserMenuOpen(false)}
                  className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--surface-bg)] transition"
                >
                  <FileText className="h-4 w-4 text-[var(--text-muted)]" />
                  <span>Mis Cotizaciones</span>
                </Link>

                {profile.canAccessConfig && (
                  <Link
                    href={withInternalSession("/interno/configuracion", token)}
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--surface-bg)] transition"
                  >
                    <Settings className="h-4 w-4 text-[var(--text-muted)]" />
                    <span>Configuración</span>
                  </Link>
                )}

                <div className="border-t border-[var(--border-subtle)] my-1" />

                {/* Botón Salir / Cerrar Sesión */}
                <button
                  type="button"
                  onClick={logout}
                  className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-500/10 transition cursor-pointer text-left"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Cerrar sesión</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Modal de Búsqueda Global (Ctrl+K) */}
      {searchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="relative w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
              <span className="font-bold text-xs uppercase tracking-wider text-[var(--text-muted)]">
                Búsqueda Global ENIGMA
              </span>
              <button
                type="button"
                onClick={() => setSearchModalOpen(false)}
                className="rounded-lg p-1 text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleGlobalSearch} className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="text"
                autoFocus
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Escribe cliente, número #1586, venue o equipo..."
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] py-2.5 pl-10 pr-4 text-xs text-[var(--text-main)] outline-none focus:border-[var(--primary,#1d4ed8)]"
              />
            </form>

            <div className="space-y-1 pt-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] px-2">
                Accesos Directos
              </p>
              <Link
                href={withInternalSession("/interno/cotizaciones/nueva", token)}
                onClick={() => setSearchModalOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--surface-bg)] transition"
              >
                <span>Crear Nueva Cotización</span>
                <span className="text-[10px] text-[var(--text-muted)]">⌘N</span>
              </Link>
              <Link
                href={withInternalSession("/interno/inventario", token)}
                onClick={() => setSearchModalOpen(false)}
                className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-[var(--text-main)] hover:bg-[var(--surface-bg)] transition"
              >
                <span>Consultar Inventario</span>
                <ExternalLink className="h-3 w-3 text-[var(--text-muted)]" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
