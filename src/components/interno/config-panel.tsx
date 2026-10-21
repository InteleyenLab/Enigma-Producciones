"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ScrollText,
  Building2,
  FileText,
  Save,
  Loader2,
  Phone,
  Mail,
  Globe,
  Eye,
  ShieldCheck,
  Users,
  KeyRound,
  Plus,
  Trash2,
  Database,
  RefreshCw,
  CheckCircle2,
  Power,
  Lock,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { authFetch } from "@/lib/interno-client";
import { useFirebaseWorkspace } from "./firestore-sync-provider";
import type {
  InternalRole,
  InternalUserPublic,
  RolePermissions,
} from "@/lib/interno-users";

type Tab = "roles" | "firestore" | "terminos" | "empresa" | "pdf";

const inputCls =
  "w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-3.5 py-2.5 text-xs text-[var(--text-main)] placeholder:text-[var(--text-muted)] outline-none focus:border-[var(--primary,#1d4ed8)] focus:ring-1 focus:ring-blue-500/30 transition";
const labelCls =
  "mb-1.5 block text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]";

export function ConfigPanel({
  settings,
  initialRoles = [],
  initialUsers = [],
  defaultTab = "roles",
}: {
  settings: Record<string, string>;
  initialRoles?: InternalRole[];
  initialUsers?: InternalUserPublic[];
  defaultTab?: string;
}) {
  const router = useRouter();
  const resolvedTab: Tab =
    defaultTab === "firestore"
      ? "firestore"
      : defaultTab === "terminos"
      ? "terminos"
      : defaultTab === "empresa"
      ? "empresa"
      : defaultTab === "pdf"
      ? "pdf"
      : "roles";

  const [tab, setTab] = useState<Tab>(resolvedTab);
  const [roles, setRoles] = useState<InternalRole[]>(initialRoles);
  const [users, setUsers] = useState<InternalUserPublic[]>(initialUsers);

  const TABS: {
    id: Tab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "roles", label: "Roles y Usuarios (Credenciales)", icon: ShieldCheck },
    { id: "firestore", label: "Base de Datos & Nube Firestore", icon: Database },
    { id: "terminos", label: "Términos por defecto", icon: ScrollText },
    { id: "empresa", label: "Datos de la empresa", icon: Building2 },
    { id: "pdf", label: "Configuración del PDF", icon: FileText },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--border-subtle)] pb-4">
        {TABS.map((t) => {
          const Icon = t.icon;
          const isActive = tab === t.id;
          return (
            <button
              key={t.id}
              role="tab"
              aria-selected={isActive}
              onClick={() => setTab(t.id)}
              className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition cursor-pointer ${
                isActive
                  ? "bg-[var(--primary,#1d4ed8)] text-white shadow-xs"
                  : "bg-[var(--card)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-main)]"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "roles" && (
        <RolesAndUsersTab
          roles={roles}
          setRoles={setRoles}
          users={users}
          setUsers={setUsers}
          onDone={() => router.refresh()}
        />
      )}
      {tab === "firestore" && <FirestoreAdminTab />}
      {tab === "terminos" && (
        <TermsTab settings={settings} onDone={() => router.refresh()} />
      )}
      {tab === "empresa" && (
        <CompanyTab settings={settings} onDone={() => router.refresh()} />
      )}
      {tab === "pdf" && (
        <PdfConfigTab settings={settings} onDone={() => router.refresh()} />
      )}
    </div>
  );
}

// ─── Pestaña 1: Roles, Permisos y Generador de Usuarios ──────────────────────

const PERMISSION_LABELS: { key: keyof RolePermissions; label: string; desc: string }[] = [
  {
    key: "canCreateQuotes",
    label: "Crear y editar cotizaciones",
    desc: "Permite elaborar propuestas técnicas y generar nuevas versiones.",
  },
  {
    key: "canViewAllQuotes",
    label: "Ver todas las cotizaciones y clientes",
    desc: "Si se desactiva, el asesor solo ve sus propias cotizaciones.",
  },
  {
    key: "canManageCrm",
    label: "Gestionar Pipeline CRM e interacciones",
    desc: "Permite mover clientes de etapa, registrar llamadas y crear recordatorios.",
  },
  {
    key: "canViewStock",
    label: "Ver stock interno y precios en Inventario",
    desc: "Exclusivo administración. Los asesores de ventas no ven cantidades de stock.",
  },
  {
    key: "canEditInventory",
    label: "Modificar Inventario 2026 y switches del Cotizador",
    desc: "Permite añadir equipos, categorías y encender/apagar visibilidad en el cotizador.",
  },
  {
    key: "canDeleteQuotes",
    label: "Eliminar cotizaciones",
    desc: "Permite borrar propuestas del historial.",
  },
  {
    key: "canAccessConfig",
    label: "Acceso a Configuración Global y Base de Datos",
    desc: "Nivel Superadministrador.",
  },
  {
    key: "canManageUsersAndRoles",
    label: "Crear y administrar Usuarios y Roles",
    desc: "Nivel Superadministrador.",
  },
];

function RolesAndUsersTab({
  roles,
  setRoles,
  users,
  setUsers,
  onDone,
}: {
  roles: InternalRole[];
  setRoles: React.Dispatch<React.SetStateAction<InternalRole[]>>;
  users: InternalUserPublic[];
  setUsers: React.Dispatch<React.SetStateAction<InternalUserPublic[]>>;
  onDone: () => void;
}) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);

  // Estado para crear nuevo Usuario
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState(
    roles[0]?.id || "SUPERADMIN"
  );

  // Estado para crear nuevo Rol (ej. Asesor de Ventas cuando el dueño lo decida)
  const [roleName, setRoleName] = useState("");
  const [roleDesc, setRoleDesc] = useState("");
  const [perms, setPerms] = useState<RolePermissions>({
    canAccessConfig: false,
    canManageUsersAndRoles: false,
    canManageDatabase: false,
    canViewStock: false,
    canEditInventory: false,
    canViewAllQuotes: false,
    canCreateQuotes: true,
    canDeleteQuotes: false,
    canManageCrm: true,
  });

  function fillSalesAdvisorPreset() {
    setRoleName("Asesor de Ventas");
    setRoleDesc(
      "Permisos restringidos: crea cotizaciones, gestiona sus clientes y ventas en el CRM. Sin acceso a configuraciones globales ni a datos internos de stock."
    );
    setPerms({
      canAccessConfig: false,
      canManageUsersAndRoles: false,
      canManageDatabase: false,
      canViewStock: false,
      canEditInventory: false,
      canViewAllQuotes: false,
      canCreateQuotes: true,
      canDeleteQuotes: false,
      canManageCrm: true,
    });
  }

  async function handleCreateRole(e: React.FormEvent) {
    e.preventDefault();
    if (!roleName.trim()) return;
    setBusy(true);
    try {
      const r = await authFetch("/api/interno/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upsert_role",
          name: roleName.trim(),
          description: roleDesc.trim(),
          permissions: perms,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Error");
      setRoles(d.roles || []);
      if (d.role?.id) setSelectedRoleId(d.role.id);
      setRoleName("");
      setRoleDesc("");
      toast({
        title: `Rol «${d.role?.name || roleName}» guardado correctamente`,
      });
      onDone();
    } catch (err: any) {
      toast({
        title: err?.message || "No se pudo guardar el rol",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteRole(roleId: string, name: string) {
    setBusy(true);
    try {
      const r = await authFetch("/api/interno/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "delete_role", roleId }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Error");
      setRoles(d.roles || []);
      toast({ title: `Rol «${name}» eliminado` });
      onDone();
    } catch (err: any) {
      toast({
        title: err?.message || "No se pudo eliminar el rol",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    if (!username.trim() || !password.trim() || !displayName.trim()) return;
    setBusy(true);
    try {
      const r = await authFetch("/api/interno/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_user",
          username: username.trim(),
          password: password.trim(),
          displayName: displayName.trim(),
          email: email.trim(),
          roleId: selectedRoleId,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Error");
      setUsers(d.users || []);
      setUsername("");
      setPassword("");
      setDisplayName("");
      setEmail("");
      toast({
        title: `Usuario «@${d.user?.username}» creado y habilitado`,
      });
      onDone();
    } catch (err: any) {
      toast({
        title: err?.message || "No se pudo crear el usuario",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleToggleUser(u: InternalUserPublic) {
    if (u.username === "enigma") return;
    setBusy(true);
    try {
      const r = await authFetch("/api/interno/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "update_user",
          userId: u.id,
          active: !u.active,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Error");
      setUsers(d.users || []);
      toast({
        title: !u.active ? "Usuario activado" : "Usuario desactivado",
      });
      onDone();
    } catch (err: any) {
      toast({
        title: err?.message || "Error al actualizar usuario",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteUser(u: InternalUserPublic) {
    if (u.username === "enigma") return;
    setBusy(true);
    try {
      const r = await authFetch("/api/interno/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "delete_user",
          userId: u.id,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Error");
      setUsers(d.users || []);
      toast({ title: `Usuario @${u.username} eliminado` });
      onDone();
    } catch (err: any) {
      toast({
        title: err?.message || "Error al eliminar usuario",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* 1. Directorio de Usuarios Activos + Creador de Credenciales */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-3">
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-[var(--primary,#1d4ed8)]" />
              <h3 className="font-display text-base font-bold text-[var(--text-main)]">
                Usuarios con Acceso al Cotizador ({users.length})
              </h3>
            </div>
            <span className="rounded-full bg-emerald-500/12 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
              Solo Superadministrador Activo Inicialmente
            </span>
          </div>

          <div className="divide-y divide-[var(--border-subtle)]">
            {users.map((u) => {
              const roleObj = roles.find((r) => r.id === u.roleId);
              const isMaster = u.username === "enigma";
              return (
                <div
                  key={u.id}
                  className="py-3.5 first:pt-0 last:pb-0 flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm text-[var(--text-main)]">
                        {u.displayName}
                      </span>
                      <span className="rounded bg-[var(--surface-bg)] border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--primary,#1d4ed8)]">
                        @{u.username}
                      </span>
                      <span className="rounded-md bg-blue-600/10 border border-blue-500/25 px-2 py-0.5 text-[10px] font-extrabold text-[var(--primary,#1d4ed8)]">
                        {roleObj?.name || u.roleId}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-0.5">
                      {u.email || "Credencial interna de acceso directo"}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {isMaster ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/12 border border-emerald-500/30 px-2.5 py-1 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                        <Lock className="h-3 w-3" />
                        Superusuario Principal
                      </span>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => handleToggleUser(u)}
                          disabled={busy}
                          className={`rounded-lg px-2.5 py-1 text-[10px] font-bold border transition cursor-pointer ${
                            u.active
                              ? "bg-emerald-600 text-white border-emerald-600"
                              : "bg-[var(--surface-bg)] text-[var(--text-muted)] border-[var(--border-subtle)]"
                          }`}
                        >
                          {u.active ? "ACTIVO" : "INACTIVO"}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteUser(u)}
                          disabled={busy}
                          className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-red-600 hover:bg-red-500/10 transition cursor-pointer"
                          title="Eliminar usuario"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Formulario para Generar Nuevas Credenciales de Usuario */}
        <section className="lg:col-span-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs space-y-4">
          <div className="border-b border-[var(--border-subtle)] pb-3">
            <h3 className="font-display text-base font-bold text-[var(--text-main)] flex items-center gap-2">
              <KeyRound className="h-4 w-4 text-[var(--primary,#1d4ed8)]" />
              Generar Nuevo Usuario y Contraseña
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Crea credenciales privadas para asesores o miembros del equipo y asígnales su rol.
            </p>
          </div>

          <form onSubmit={handleCreateUser} className="space-y-3">
            <div>
              <label className={labelCls}>Nombre Completo del Usuario *</label>
              <input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Ej: Laura Gómez"
                className={inputCls}
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Usuario de Login *</label>
                <input
                  value={username}
                  onChange={(e) =>
                    setUsername(
                      e.target.value.toLowerCase().replace(/[^a-z0-9._-]/g, "")
                    )
                  }
                  placeholder="Ej: laura.ventas"
                  className={inputCls}
                  required
                />
              </div>
              <div>
                <label className={labelCls}>Contraseña de Acceso *</label>
                <input
                  type="text"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Mínimo 4 caracteres"
                  className={inputCls}
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={labelCls}>Rol Asignado *</label>
                <select
                  value={selectedRoleId}
                  onChange={(e) => setSelectedRoleId(e.target.value)}
                  className={inputCls}
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className={labelCls}>Correo (Opcional)</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="asesor@enigma.co"
                  className={inputCls}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] py-2.5 text-xs font-bold text-white transition cursor-pointer shadow-xs"
            >
              <Plus className="h-4 w-4" />
              <span>Crear Usuario con Credenciales</span>
            </button>
          </form>
        </section>
      </div>

      {/* 2. Arquitectura de Roles y Matriz de Permisos */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="lg:col-span-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs space-y-4">
          <div className="border-b border-[var(--border-subtle)] pb-3">
            <h3 className="font-display text-base font-bold text-[var(--text-main)]">
              Roles Configurados en el Sistema ({roles.length})
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Por ahora solo está activo el rol de Superadministrador. Puedes crear el rol de Asesor de Ventas u otros perfiles a la derecha cuando lo desees.
            </p>
          </div>

          <div className="space-y-3">
            {roles.map((r) => (
              <div
                key={r.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-4 w-4 text-[var(--primary,#1d4ed8)]" />
                    <span className="font-bold text-sm text-[var(--text-main)]">
                      {r.name}
                    </span>
                    <span className="font-mono text-[10px] text-[var(--text-muted)]">
                      ({r.id})
                    </span>
                  </div>
                  {!r.isSystem && (
                    <button
                      type="button"
                      onClick={() => handleDeleteRole(r.id, r.name)}
                      disabled={busy}
                      className="rounded-lg p-1 text-[var(--text-muted)] hover:text-red-600 transition cursor-pointer"
                      title="Eliminar rol"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
                <p className="text-xs text-[var(--text-muted)]">
                  {r.description}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {PERMISSION_LABELS.filter((p) => r.permissions[p.key]).map(
                    (p) => (
                      <span
                        key={p.key}
                        className="rounded-md border border-[var(--border-subtle)] bg-[var(--card)] px-2 py-0.5 text-[10px] font-semibold text-[var(--text-main)]"
                      >
                        ✓ {p.label}
                      </span>
                    )
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Creador de Nuevos Roles con Plantilla Lista de Asesor de Ventas */}
        <section className="lg:col-span-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
            <div>
              <h3 className="font-display text-base font-bold text-[var(--text-main)]">
                Crear / Configurar Nuevo Rol
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Define permisos granulares para futuros perfiles comerciales o técnicos.
              </p>
            </div>
            <button
              type="button"
              onClick={fillSalesAdvisorPreset}
              className="rounded-xl border border-blue-500/30 bg-blue-600/10 hover:bg-blue-600/20 px-3 py-1.5 text-[11px] font-bold text-[var(--primary,#1d4ed8)] transition cursor-pointer"
            >
              Cargar plantilla «Asesor de Ventas»
            </button>
          </div>

          <form onSubmit={handleCreateRole} className="space-y-4">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className={labelCls}>Nombre del Rol *</label>
                <input
                  value={roleName}
                  onChange={(e) => setRoleName(e.target.value)}
                  placeholder="Ej: Asesor de Ventas"
                  className={inputCls}
                  required
                />
              </div>
              <div>
                <label className={labelCls}>Descripción del Perfil</label>
                <input
                  value={roleDesc}
                  onChange={(e) => setRoleDesc(e.target.value)}
                  placeholder="Alcance operativo del rol..."
                  className={inputCls}
                />
              </div>
            </div>

            <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-3.5">
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                Matriz de Permisos del Rol
              </p>
              {PERMISSION_LABELS.map((perm) => (
                <label
                  key={perm.key}
                  className="flex items-start gap-2.5 py-1 text-xs cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={perms[perm.key]}
                    onChange={(e) =>
                      setPerms((prev) => ({
                        ...prev,
                        [perm.key]: e.target.checked,
                      }))
                    }
                    className="mt-0.5 rounded accent-blue-600 h-4 w-4"
                  />
                  <div>
                    <p className="font-bold text-[var(--text-main)] leading-tight">
                      {perm.label}
                    </p>
                    <p className="text-[11px] text-[var(--text-muted)]">
                      {perm.desc}
                    </p>
                  </div>
                </label>
              ))}
            </div>

            <button
              type="submit"
              disabled={busy || !roleName.trim()}
              className="flex w-full items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 py-2.5 text-xs font-bold text-white transition cursor-pointer disabled:opacity-50"
            >
              <Save className="h-4 w-4" />
              <span>Guardar Rol en el Sistema</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}

// ─── Pestaña 2: Persistencia con Firebase Firestore (Exclusivo Superadmin) ──

function FirestoreAdminTab() {
  const {
    cloudPersistentEnabled,
    setCloudPersistentEnabled,
    syncStatus,
    lastSyncedAt,
    syncNow,
  } = useFirebaseWorkspace();

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/12 text-[var(--primary,#1d4ed8)] border border-blue-500/30 shrink-0">
            <Database className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-display text-base font-bold text-[var(--text-main)]">
                Persistencia en la Nube con Firebase Firestore
              </h3>
              <span className="rounded-full bg-emerald-500/12 border border-emerald-500/30 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                Siempre Encendida · Predeterminada
              </span>
            </div>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Control maestro reubicado exclusivamente en Configuración del Superadministrador. Mantiene la base de datos activa para todos los usuarios y roles sin requerir reconexiones manuales al iniciar sesión.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => syncNow()}
            disabled={syncStatus === "syncing"}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] px-4 py-2 text-xs font-bold text-white transition cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`h-4 w-4 ${
                syncStatus === "syncing" ? "animate-spin" : ""
              }`}
            />
            <span>
              {syncStatus === "syncing"
                ? "Sincronizando…"
                : "Sincronizar Ahora"}
            </span>
          </button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            Estado de la Conexión
          </span>
          <p className="mt-1 flex items-center gap-1.5 font-display text-sm font-bold text-emerald-700 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4" />
            {cloudPersistentEnabled
              ? "Conectada y Persistente"
              : "Pausada Manualmente"}
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            {lastSyncedAt
              ? `Última sincronización: ${lastSyncedAt}`
              : "Sincronización automática activa en segundo plano"}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            Motor Dual Híbrido
          </span>
          <p className="mt-1 font-mono text-sm font-bold text-[var(--text-main)]">
            SQLite Local + Cloud Firestore
          </p>
          <p className="mt-1 text-[11px] text-[var(--text-muted)]">
            Respaldo automático de cotizaciones, versiones, inventario 2026, clientes, roles y CRM.
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4 flex flex-col justify-between">
          <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
            Interruptor Maestro de Nube
          </span>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs font-bold text-[var(--text-main)]">
              {cloudPersistentEnabled ? "Nube Firestore Activa" : "Desactivada"}
            </span>
            <button
              type="button"
              onClick={() =>
                setCloudPersistentEnabled(!cloudPersistentEnabled)
              }
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-extrabold transition cursor-pointer ${
                cloudPersistentEnabled
                  ? "bg-emerald-600 text-white"
                  : "bg-[var(--card)] text-[var(--text-muted)] border border-[var(--border-subtle)]"
              }`}
            >
              <Power className="h-3 w-3" />
              <span>{cloudPersistentEnabled ? "ON" : "OFF"}</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Pestaña 3: Términos por Defecto ─────────────────────────────────────────

function TermsTab({
  settings,
  onDone,
}: {
  settings: Record<string, string>;
  onDone: () => void;
}) {
  const { toast } = useToast();
  const [terms, setTerms] = useState(settings.terms_default ?? "");
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    try {
      const r = await authFetch("/api/interno/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ terms_default: terms }),
      });
      if (!r.ok) throw new Error();
      toast({
        title: "Términos comerciales guardados",
        description:
          "Se prellenarán automáticamente en cada nueva cotización.",
      });
      onDone();
    } catch {
      toast({
        title: "Error al guardar los términos",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <h3 className="font-display text-base font-bold text-[var(--text-main)]">
            Términos y Condiciones Comerciales por Defecto
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Escribe un término por línea. Al crear una nueva cotización se cargarán estas condiciones predeterminadas.
          </p>
        </div>

        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="flex items-center gap-1.5 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] px-4 py-2 text-xs font-bold text-white transition disabled:opacity-60 cursor-pointer shrink-0"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>Guardar términos</span>
        </button>
      </div>

      <div>
        <label className={labelCls}>
          Cláusulas contractuales y notas legales de propuesta
        </label>
        <textarea
          value={terms}
          onChange={(e) => setTerms(e.target.value)}
          rows={10}
          className={inputCls + " resize-y font-sans leading-relaxed"}
        />
      </div>
    </section>
  );
}

// ─── Pestaña 4: Datos de la Empresa ──────────────────────────────────────────

function CompanyTab({
  settings,
  onDone,
}: {
  settings: Record<string, string>;
  onDone: () => void;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    company_name: settings.company_name ?? "ENIGMA Producciones",
    company_manager:
      settings.company_manager ?? "Carlos Antonio Puello Castellón",
    company_role: settings.company_role ?? "Gerente ENIGMA Producciones",
    company_phone: settings.company_phone ?? "320 535 1642",
    company_email:
      settings.company_email ?? "Enigmaproduccionescartagena@hotmail.com",
    company_web: settings.company_web ?? "www.enigmaproducciones.com",
    company_city: settings.company_city ?? "Cartagena, Colombia",
  });
  const [saving, setSaving] = useState(false);

  function set(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function save() {
    setSaving(true);
    try {
      const r = await authFetch("/api/interno/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!r.ok) throw new Error();
      toast({
        title: "Datos de empresa actualizados",
      });
      onDone();
    } catch {
      toast({ title: "Error al guardar los datos", variant: "destructive" });
    } finally {
      setSaving(false);
    }
  }

  return (
    <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
        <div>
          <h3 className="font-display text-base font-bold text-[var(--text-main)]">
            Información Institucional & Comercial
          </h3>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            Datos que identifican a la empresa en propuestas comerciales, cotizaciones y encabezados.
          </p>
        </div>

        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="flex items-center gap-1.5 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] px-4 py-2 text-xs font-bold text-white transition disabled:opacity-60 cursor-pointer shrink-0"
        >
          {saving ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Save className="h-4 w-4" />
          )}
          <span>Guardar datos de empresa</span>
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <label className={labelCls}>Razón o nombre comercial</label>
          <input
            value={form.company_name}
            onChange={(e) => set("company_name", e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Ciudad y país de operación</label>
          <input
            value={form.company_city}
            onChange={(e) => set("company_city", e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Teléfonos de contacto</label>
          <input
            value={form.company_phone}
            onChange={(e) => set("company_phone", e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Correo electrónico comercial</label>
          <input
            value={form.company_email}
            onChange={(e) => set("company_email", e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Sitio web oficial</label>
          <input
            value={form.company_web}
            onChange={(e) => set("company_web", e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label className={labelCls}>Representante / Firmante</label>
          <input
            value={form.company_manager}
            onChange={(e) => set("company_manager", e.target.value)}
            className={inputCls}
          />
        </div>

        <div className="sm:col-span-2 lg:col-span-3">
          <label className={labelCls}>
            Cargo o título del firmante en cotización
          </label>
          <input
            value={form.company_role}
            onChange={(e) => set("company_role", e.target.value)}
            className={inputCls}
          />
        </div>
      </div>
    </section>
  );
}

// ─── Pestaña 5: Configuración del PDF ────────────────────────────────────────

function PdfConfigTab({
  settings,
  onDone,
}: {
  settings: Record<string, string>;
  onDone: () => void;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    iva_rate: settings.iva_rate ?? "19",
    validity_days: settings.validity_days ?? "15",
    company_name: settings.company_name ?? "ENIGMA Producciones",
    company_manager:
      settings.company_manager ?? "Carlos Antonio Puello Castellón",
    company_role: settings.company_role ?? "Gerente ENIGMA Producciones",
    company_phone: settings.company_phone ?? "320 535 1642",
    company_email:
      settings.company_email ?? "Enigmaproduccionescartagena@hotmail.com",
    company_web: settings.company_web ?? "www.enigmaproducciones.com",
    company_city: settings.company_city ?? "Cartagena, Colombia",
  });
  const [saving, setSaving] = useState(false);

  function set(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function save() {
    setSaving(true);
    try {
      const r = await authFetch("/api/interno/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          iva_rate: form.iva_rate,
          validity_days: form.validity_days,
        }),
      });
      if (!r.ok) throw new Error();
      toast({
        title: "Parámetros de PDF guardados",
      });
      onDone();
    } catch {
      toast({
        title: "Error al guardar parámetros de PDF",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <h3 className="font-display text-base font-bold text-[var(--text-main)]">
              Parámetros de Expedición del PDF
            </h3>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              Reglas fiscales y de validez aplicadas a las hojas de cotización en formato Oficio (216 × 356 mm).
            </p>
          </div>

          <button
            type="button"
            onClick={save}
            disabled={saving}
            className="flex items-center gap-1.5 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] px-4 py-2 text-xs font-bold text-white transition disabled:opacity-60 cursor-pointer shrink-0"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>Guardar configuración PDF</span>
          </button>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4 space-y-2">
            <label className={labelCls}>
              Tasa de IVA Legal en Colombia (%)
            </label>
            <input
              value={form.iva_rate}
              onChange={(e) =>
                set("iva_rate", e.target.value.replace(/[^\d]/g, ""))
              }
              inputMode="numeric"
              className={inputCls}
            />
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4 space-y-2">
            <label className={labelCls}>
              Vigencia sugerida de propuesta (Días)
            </label>
            <input
              value={form.validity_days}
              onChange={(e) =>
                set("validity_days", e.target.value.replace(/[^\d]/g, ""))
              }
              inputMode="numeric"
              className={inputCls}
            />
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-[var(--primary,#1d4ed8)]" />
            <h4 className="font-display text-sm font-bold text-[var(--text-main)]">
              Vista Previa en Vivo del Documento
            </h4>
          </div>
          <span className="text-[11px] text-[var(--text-muted)]">
            Hoja Oficio (216 × 356 mm)
          </span>
        </div>

        <div className="rounded-xl border border-slate-300 bg-white p-5 text-[#111] shadow-sm space-y-4 font-sans text-xs">
          <div className="flex items-start justify-between border-b border-slate-200 pb-3">
            <div>
              <p className="font-extrabold text-sm text-[#222]">
                COTIZACIÓN TÉCNICA
              </p>
              <p className="text-[10px] text-[#666] font-mono">No. #1586</p>
            </div>
            <div className="text-right">
              <p className="font-bold text-sm tracking-wide text-[#111]">
                {form.company_name}
              </p>
              <p className="text-[9px] uppercase tracking-widest text-[#555]">
                PRODUCCIONES
              </p>
              <p className="text-[9px] text-[#777]">{form.company_city}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-[10px] border-b border-slate-200 pb-3">
            <div>
              <p className="font-bold text-[#111]">Condiciones y validez:</p>
              <p className="text-[#666]">
                Vigencia: {form.validity_days} días desde expedición
              </p>
              <p className="text-[#666]">
                IVA: {form.iva_rate}% discriminado según ley colombiana
              </p>
            </div>
            <div className="text-right">
              <p className="font-bold text-[#111]">Elaborada por:</p>
              <p className="font-medium text-[#222]">{form.company_manager}</p>
              <p className="text-[#666]">{form.company_role}</p>
            </div>
          </div>

          <div className="flex items-center justify-center gap-6 rounded bg-[#1e293b] py-2 text-[9px] text-white font-medium">
            <span className="flex items-center gap-1">
              <Phone className="h-2.5 w-2.5" /> {form.company_phone}
            </span>
            <span className="flex items-center gap-1">
              <Mail className="h-2.5 w-2.5" /> {form.company_email}
            </span>
            <span className="flex items-center gap-1">
              <Globe className="h-2.5 w-2.5" /> {form.company_web}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
