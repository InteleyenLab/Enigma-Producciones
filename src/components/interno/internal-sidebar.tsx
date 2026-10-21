"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  LayoutDashboard,
  FileText,
  Users,
  Boxes,
  Settings,
  Plus,
  PanelLeftClose,
  PanelLeftOpen,
  LogOut,
  Menu,
  X,
  Bell,
  Kanban,
  ShieldCheck,
} from "lucide-react";
import {
  authFetch,
  clearClientSessionToken,
  getClientSessionToken,
  withInternalSession,
} from "@/lib/interno-client";
import { InternoThemeToggle } from "./interno-theme-provider";
import { useSidebar } from "./panel-shell";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  match?: (pathname: string, searchParams: URLSearchParams) => boolean;
  requiresSuperadmin?: boolean;
}

interface SessionProfile {
  username: string;
  displayName: string;
  email: string;
  roleId: string;
  roleName: string;
  canAccessConfig: boolean;
}

export function InternalSidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const { collapsed, toggleCollapsed } = useSidebar();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [token, setToken] = useState<string | null>(null);
  const [profile, setProfile] = useState<SessionProfile>({
    username: "enigma",
    displayName: "Carlos Puello",
    email: "Superadministrador",
    roleId: "SUPERADMIN",
    roleName: "Superadministrador",
    canAccessConfig: true,
  });

  useEffect(() => {
    const t = getClientSessionToken();
    setToken(t);
    authFetch("/api/interno/session")
      .then((r) => r.json())
      .then((d) => {
        if (d?.authenticated && d?.user) {
          setProfile({
            username: d.user.username || "enigma",
            displayName: d.user.displayName || "Carlos Puello",
            email: d.user.email || d.role?.name || "Superadministrador",
            roleId: d.role?.id || "SUPERADMIN",
            roleName: d.role?.name || "Superadministrador",
            canAccessConfig: d.role?.permissions?.canAccessConfig ?? true,
          });
        }
      })
      .catch(() => {});
  }, [pathname, searchParams]);

  const logout = async () => {
    clearClientSessionToken();
    try {
      await fetch("/api/interno/logout", { method: "POST", credentials: "include" });
    } catch {}
    if (typeof window !== "undefined") {
      window.history.replaceState({}, "", "/interno");
    }
    router.replace("/interno");
    router.refresh();
  };

  const navGroups: { title: string; items: NavItem[] }[] = [
    {
      title: "General",
      items: [
        {
          label: "Dashboard",
          href: "/interno/panel?tab=dashboard",
          icon: LayoutDashboard,
          match: (p, s) =>
            p === "/interno/panel" && (s.get("tab") === "dashboard" || !s.get("tab")),
        },
      ],
    },
    {
      title: "Cotizaciones",
      items: [
        {
          label: "Cotizaciones",
          href: "/interno/panel?tab=cotizaciones",
          icon: FileText,
          match: (p, s) =>
            (p === "/interno/panel" && s.get("tab") === "cotizaciones") ||
            (p.startsWith("/interno/panel/") &&
              p !== "/interno/panel/config" &&
              p !== "/interno/panel/inventario" &&
              p !== "/interno/panel/crm" &&
              p !== "/interno/panel/notificaciones" &&
              p !== "/interno/panel/nueva"),
        },
      ],
    },
    {
      title: "Clientes & CRM",
      items: [
        {
          label: "Clientes",
          href: "/interno/panel?tab=clientes",
          icon: Users,
          match: (p, s) => p === "/interno/panel" && s.get("tab") === "clientes",
        },
        {
          label: "CRM Pipeline",
          href: "/interno/panel/crm",
          icon: Kanban,
          match: (p) => p.startsWith("/interno/panel/crm"),
        },
      ],
    },
    {
      title: "Inventario",
      items: [
        {
          label: "Inventario 2026",
          href: "/interno/panel/inventario",
          icon: Boxes,
          match: (p) => p.startsWith("/interno/panel/inventario"),
        },
      ],
    },
    {
      title: "Sistema",
      items: [
        {
          label: "Notificaciones",
          href: "/interno/panel/notificaciones",
          icon: Bell,
          match: (p) => p.startsWith("/interno/panel/notificaciones"),
        },
        ...(profile.canAccessConfig
          ? [
              {
                label: "Configuración & Roles",
                href: "/interno/panel/config",
                icon: Settings,
                match: (p: string) => p.startsWith("/interno/panel/config"),
              },
            ]
          : []),
      ],
    },
  ];

  const currentSearchParams = searchParams ?? new URLSearchParams();
  const initials = profile.displayName
    .split(" ")
    .filter(Boolean)
    .map((n) => n[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <>
      {/* Botón flotante móvil para abrir sidebar */}
      <div className="lg:hidden fixed top-3 left-3 z-50">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] text-[var(--text-main)] shadow-md"
          aria-label="Abrir menú de navegación"
        >
          <Menu className="h-5 w-5" />
        </button>
      </div>

      {/* Backdrop móvil */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-xs transition-opacity"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Contenedor del Sidebar */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-40 flex flex-col border-r border-[var(--border-subtle)] bg-[var(--sidebar-bg)] transition-all duration-200 select-none ${
          mobileOpen ? "translate-x-0 w-64 shadow-2xl" : "-translate-x-full lg:translate-x-0"
        } ${collapsed ? "lg:w-[72px]" : "lg:w-[240px]"}`}
      >
        {/* Cabecera del Sidebar */}
        <div
          className={`flex h-16 items-center border-b border-[var(--border-subtle)] transition-all ${
            collapsed ? "justify-center px-2" : "justify-between px-4"
          }`}
        >
          {!collapsed && (
            <Link
              href={withInternalSession("/interno/panel", token)}
              className="flex items-center gap-2.5 overflow-hidden"
            >
              <div className="min-w-0 flex-1">
                <span className="block font-display font-extrabold text-lg tracking-[0.14em] text-[var(--text-main)] leading-none">
                  ENIGMA
                </span>
                <span className="block text-[9px] font-bold uppercase tracking-[0.22em] text-[var(--text-muted)] mt-1">
                  PRODUCCIONES
                </span>
              </div>
            </Link>
          )}

          {/* Botón de colapsar / expandir en desktop */}
          <button
            type="button"
            onClick={toggleCollapsed}
            className={`hidden lg:flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--sidebar-active)]/70 transition cursor-pointer ${
              collapsed ? "mx-auto" : ""
            }`}
            title={collapsed ? "Expandir barra lateral" : "Contraer barra lateral"}
          >
            {collapsed ? (
              <PanelLeftOpen className="h-4 w-4" />
            ) : (
              <PanelLeftClose className="h-4 w-4" />
            )}
          </button>

          {/* Botón cerrar en móvil */}
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="lg:hidden flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-[var(--text-main)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Botón Principal + Nueva Cotización */}
        <div className="p-3">
          <Link
            href={withInternalSession("/interno/panel/nueva", token)}
            onClick={() => setMobileOpen(false)}
            className={`flex items-center justify-center gap-2 rounded-xl bg-[var(--primary,#1d4ed8)] font-semibold text-white transition-all hover:bg-[var(--primary-hover,#1e40af)] active:scale-[0.98] shadow-xs ${
              collapsed ? "h-11 w-11 mx-auto p-0" : "h-10 w-full px-4 text-xs tracking-wide"
            }`}
            title="Crear nueva cotización"
          >
            <Plus className="h-4 w-4 shrink-0 stroke-[2.5]" />
            {!collapsed && <span>Nueva cotización</span>}
          </Link>
        </div>

        {/* Listado de Enlaces Agrupados por Categoría */}
        <div className="flex-1 overflow-y-auto px-3 py-2 space-y-5">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1">
              {!collapsed ? (
                <p className="px-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[var(--text-muted)]">
                  {group.title}
                </p>
              ) : (
                <div className="my-2 h-px bg-[var(--border-subtle)]" />
              )}

              {group.items.map((item) => {
                const isActive = item.match
                  ? item.match(pathname, currentSearchParams)
                  : false;
                const Icon = item.icon;

                return (
                  <Link
                    key={item.label}
                    href={withInternalSession(item.href, token)}
                    onClick={() => setMobileOpen(false)}
                    title={collapsed ? item.label : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                      isActive
                        ? "bg-blue-600/12 text-[var(--primary,#1d4ed8)] font-bold border border-blue-500/25 shadow-2xs"
                        : "text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--card-hover)]"
                    } ${collapsed ? "justify-center px-0 h-10 w-10 mx-auto" : ""}`}
                  >
                    <Icon
                      className={`h-4 w-4 shrink-0 stroke-[2] ${
                        isActive
                          ? "text-[var(--primary,#1d4ed8)]"
                          : "text-[var(--text-muted)]"
                      }`}
                    />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                );
              })}
            </div>
          ))}
        </div>

        {/* Perfil de Usuario y Rol Activo (Sin botón de Firestore en la barra lateral) */}
        <div className="border-t border-[var(--border-subtle)] p-3">
          {!collapsed ? (
            <div className="flex items-center justify-between gap-2 rounded-xl bg-[var(--sidebar-active)]/60 p-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="h-8 w-8 rounded-lg bg-[var(--primary,#1d4ed8)] text-white font-bold flex items-center justify-center text-xs shrink-0">
                  {initials || "CP"}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[var(--text-main)] truncate leading-tight">
                    {profile.displayName}
                  </p>
                  <p className="flex items-center gap-1 text-[10px] font-semibold text-[var(--text-muted)] truncate mt-0.5">
                    <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="truncate">{profile.roleName}</span>
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <InternoThemeToggle />
                <button
                  type="button"
                  onClick={logout}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-red-600 hover:bg-red-500/10 transition cursor-pointer"
                  title="Cerrar sesión"
                >
                  <LogOut className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-2">
              <InternoThemeToggle />
              <button
                type="button"
                onClick={logout}
                className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-muted)] hover:text-red-600 hover:bg-red-500/10 transition cursor-pointer"
                title="Cerrar sesión"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
