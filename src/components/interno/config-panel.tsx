"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Building2,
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
  Lock,
  ChevronDown,
  ChevronUp,
  X,
  FileCheck2,
  Sparkles,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { authFetch } from "@/lib/interno-client";
import { DEFAULT_TERMS_TEXT } from "@/lib/interno-settings";
import type {
  InternalRole,
  InternalUserPublic,
  RolePermissions,
} from "@/lib/interno-users";

type Tab = "roles" | "parametros";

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
  const resolvedTab: Tab = defaultTab === "parametros" ? "parametros" : "roles";

  const [tab, setTab] = useState<Tab>(resolvedTab);
  const [roles, setRoles] = useState<InternalRole[]>(initialRoles);
  const [users, setUsers] = useState<InternalUserPublic[]>(initialUsers);

  const TABS: {
    id: Tab;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
  }[] = [
    { id: "roles", label: "Roles & Credenciales de Acceso", icon: ShieldCheck },
    {
      id: "parametros",
      label: "Identidad & Parámetros Comerciales",
      icon: Building2,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Selector de Pestañas Principal */}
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
              className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-bold transition cursor-pointer ${
                isActive
                  ? "bg-[var(--primary,#1d4ed8)] text-white shadow-xs"
                  : "bg-[var(--card)] text-[var(--text-muted)] border border-[var(--border-subtle)] hover:text-[var(--text-main)] hover:bg-[var(--card-hover)]"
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

      {tab === "parametros" && (
        <UnifiedCommercialParamsTab
          settings={settings}
          onDone={() => router.refresh()}
        />
      )}
    </div>
  );
}

// ─── Pestaña 1: Roles y Usuarios ─────────────────────────────────────────────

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
    desc: "Permite mover clientes de etapa, registrar llamadas y recordatorios.",
  },
  {
    key: "canViewStock",
    label: "Ver stock interno y precios en Inventario",
    desc: "Consulta de existencias y costos de equipos.",
  },
  {
    key: "canEditInventory",
    label: "Modificar Inventario 2026 y catálogo",
    desc: "Permite añadir equipos, categorías y alternar visibilidad.",
  },
  {
    key: "canDeleteQuotes",
    label: "Eliminar cotizaciones",
    desc: "Permite borrar propuestas del historial.",
  },
  {
    key: "canAccessConfig",
    label: "Acceso a Configuración Global",
    desc: "Nivel Superadministrador / Gerencia.",
  },
  {
    key: "canManageUsersAndRoles",
    label: "Crear y administrar Usuarios y Roles",
    desc: "Control de credenciales y permisos corporativos.",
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
  const [showUserModal, setShowUserModal] = useState(false);
  const [showRoleModal, setShowRoleModal] = useState(false);

  // Formulario de Usuario
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState(
    roles[0]?.id || "SUPERADMIN"
  );

  // Formulario de Rol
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

  async function handleCreateUser(e: React.FormEvent) {
    e.preventDefault();
    const u = username.trim().toLowerCase();
    const p = password.trim();
    const name = displayName.trim();
    if (!u || !p || !name) {
      toast({
        title: "Campos requeridos",
        description: "Completa nombre, usuario y contraseña.",
        variant: "destructive",
      });
      return;
    }
    setBusy(true);
    try {
      const r = await authFetch("/api/interno/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_user",
          username: u,
          password: p,
          displayName: name,
          email: email.trim(),
          roleId: selectedRoleId,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Error al crear usuario");
      setUsers(d.users || []);
      toast({
        title: "Usuario registrado con éxito",
        description: `Se han generado las credenciales para @${u}.`,
      });
      setUsername("");
      setPassword("");
      setDisplayName("");
      setEmail("");
      setShowUserModal(false);
      onDone();
    } catch (err: any) {
      toast({
        title: "No se pudo crear el usuario",
        description: err?.message || "Verifica los datos e intenta nuevamente.",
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
          action: "toggle_user",
          userId: u.id,
          active: !u.active,
        }),
      });
      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Error");
      setUsers(d.users || []);
      toast({
        title: `Usuario @${u.username} ${!u.active ? "activado" : "desactivado"}`,
      });
      onDone();
    } catch (err: any) {
      toast({
        title: err?.message || "Error al actualizar estado",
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
      setShowRoleModal(false);
      toast({
        title: `Cargo «${d.role?.name || roleName}» registrado exitosamente`,
      });
      onDone();
    } catch (err: any) {
      toast({
        title: err?.message || "Error al registrar cargo",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  async function handleDeleteRole(roleId: string, name: string) {
    if (roleId === "SUPERADMIN") return;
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
      toast({ title: `Cargo «${name}» eliminado` });
      onDone();
    } catch (err: any) {
      toast({
        title: err?.message || "Error al eliminar cargo",
        variant: "destructive",
      });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      {/* ── SECCIÓN 1: Directorio de Usuarios ── */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[var(--primary,#1d4ed8)]" />
              <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                Usuarios con Acceso a la Plataforma
              </h2>
              <span className="rounded-full bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 text-xs font-bold text-[var(--primary,#1d4ed8)]">
                {users.length} {users.length === 1 ? "usuario" : "usuarios"}
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Credenciales individuales para el acceso seguro al cotizador, CRM e inventario técnico.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowUserModal(!showUserModal)}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] px-4 py-2 text-xs font-bold text-white transition shadow-xs cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>{showUserModal ? "Cerrar formulario" : "Crear Nuevo Usuario"}</span>
          </button>
        </div>

        {/* Formulario colapsable para crear usuario */}
        {showUserModal && (
          <div className="rounded-xl border border-blue-500/30 bg-blue-500/5 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[var(--text-main)] flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-[var(--primary,#1d4ed8)]" />
                Registrar Nuevas Credenciales
              </h3>
              <button
                type="button"
                onClick={() => setShowUserModal(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateUser} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <div>
                  <label className={labelCls}>Nombre Completo *</label>
                  <input
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="Ej: Laura Gómez"
                    className={inputCls}
                    required
                  />
                </div>

                <div>
                  <label className={labelCls}>Usuario de Inicio de Sesión *</label>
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

                <div>
                  <label className={labelCls}>Cargo / Rol Asignado *</label>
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

                <div className="sm:col-span-2">
                  <label className={labelCls}>Correo Electrónico (Opcional)</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="asesor@enigmaproducciones.com"
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowUserModal(false)}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-4 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] px-5 py-2 text-xs font-bold text-white transition shadow-xs cursor-pointer"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  <span>Guardar y Habilitar Acceso</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tabla / Lista de Usuarios */}
        <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-xl overflow-hidden bg-[var(--surface-bg)]">
          {users.map((u) => {
            const roleObj = roles.find((r) => r.id === u.roleId);
            const isMaster = u.username === "enigma";
            return (
              <div
                key={u.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--card)] hover:bg-[var(--card-hover)] transition"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--surface-bg)] border border-[var(--border-subtle)] text-xs font-extrabold font-mono text-[var(--primary,#1d4ed8)] shrink-0">
                    {u.displayName
                      .split(" ")
                      .map((n) => n[0])
                      .slice(0, 2)
                      .join("")
                      .toUpperCase()}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-sm text-[var(--text-main)]">
                        {u.displayName}
                      </span>
                      <span className="rounded bg-[var(--surface-bg)] border border-[var(--border-subtle)] px-2 py-0.5 font-mono text-[11px] font-bold text-[var(--primary,#1d4ed8)]">
                        @{u.username}
                      </span>
                      <span className="rounded-md bg-blue-600/10 border border-blue-500/25 px-2.5 py-0.5 text-[10px] font-extrabold text-[var(--primary,#1d4ed8)]">
                        {roleObj?.name || u.roleId}
                      </span>
                    </div>
                    <p className="text-xs text-[var(--text-muted)] mt-1">
                      {u.email || "Acceso directo mediante credenciales internas"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  {isMaster ? (
                    <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/12 border border-emerald-500/30 px-3 py-1 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                      <Lock className="h-3.5 w-3.5" />
                      Superadministrador Principal
                    </span>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => handleToggleUser(u)}
                        disabled={busy}
                        className={`rounded-lg px-3 py-1 text-xs font-bold border transition cursor-pointer ${
                          u.active
                            ? "bg-emerald-600 text-white border-emerald-600"
                            : "bg-[var(--surface-bg)] text-[var(--text-muted)] border-[var(--border-subtle)] hover:text-[var(--text-main)]"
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

      {/* ── SECCIÓN 2: Cargos y Roles Corporativos ── */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
              <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                Cargos Corporativos y Matriz de Permisos
              </h2>
              <span className="rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                {roles.length} roles configurados
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Estructura jerárquica preestablecida para la operación técnica, comercial y gerencial de ENIGMA.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowRoleModal(!showRoleModal)}
            className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] hover:bg-[var(--card-hover)] px-4 py-2 text-xs font-bold text-[var(--text-main)] transition cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4 text-[var(--primary,#1d4ed8)]" />
            <span>{showRoleModal ? "Cerrar creador" : "Crear Cargo Personalizado"}</span>
          </button>
        </div>

        {/* Formulario colapsable para crear rol personalizado */}
        {showRoleModal && (
          <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-sm font-bold text-[var(--text-main)] flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-emerald-600" />
                Definir Nuevo Cargo Corporativo
              </h3>
              <button
                type="button"
                onClick={() => setShowRoleModal(false)}
                className="text-[var(--text-muted)] hover:text-[var(--text-main)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleCreateRole} className="space-y-4">
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className={labelCls}>Título del Cargo *</label>
                  <input
                    value={roleName}
                    onChange={(e) => setRoleName(e.target.value)}
                    placeholder="Ej: Supervisor de Montajes"
                    className={inputCls}
                    required
                  />
                </div>
                <div>
                  <label className={labelCls}>Descripción de Responsabilidades</label>
                  <input
                    value={roleDesc}
                    onChange={(e) => setRoleDesc(e.target.value)}
                    placeholder="Alcance operativo dentro de la empresa..."
                    className={inputCls}
                  />
                </div>
              </div>

              <div className="space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-4">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)]">
                  Asignar Permisos a este Cargo
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {PERMISSION_LABELS.map((perm) => (
                    <label
                      key={perm.key}
                      className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-[var(--surface-bg)] transition cursor-pointer text-xs"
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
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowRoleModal(false)}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-4 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={busy || !roleName.trim()}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-5 py-2 text-xs font-bold text-white transition shadow-xs cursor-pointer disabled:opacity-50"
                >
                  <Save className="h-4 w-4" />
                  <span>Guardar Cargo</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tarjetas de Cargos Corporativos */}
        <div className="grid gap-4 md:grid-cols-2">
          {roles.map((r) => {
            const isSuper = r.id === "SUPERADMIN";
            return (
              <div
                key={r.id}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-5 space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <ShieldCheck
                        className={`h-4 w-4 ${
                          isSuper
                            ? "text-emerald-600 dark:text-emerald-400"
                            : "text-[var(--primary,#1d4ed8)]"
                        }`}
                      />
                      <h4 className="font-bold text-sm text-[var(--text-main)]">
                        {r.name}
                      </h4>
                    </div>
                    {!r.isSystem && (
                      <button
                        type="button"
                        onClick={() => handleDeleteRole(r.id, r.name)}
                        disabled={busy}
                        className="rounded-lg p-1 text-[var(--text-muted)] hover:text-red-600 transition cursor-pointer"
                        title="Eliminar cargo"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-muted)] mt-1.5 leading-relaxed">
                    {r.description}
                  </p>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-2 border-t border-[var(--border-subtle)]">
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
            );
          })}
        </div>
      </section>
    </div>
  );
}

// ─── Pestaña 2: Identidad & Parámetros Comerciales (Unificada) ───────────────

function UnifiedCommercialParamsTab({
  settings,
  onDone,
}: {
  settings: Record<string, string>;
  onDone: () => void;
}) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    company_name: settings.company_name || "ENIGMA Producciones",
    company_manager: settings.company_manager || "Carlos Antonio Puello Castellón",
    company_role: settings.company_role || "Gerente ENIGMA Producciones",
    company_phone: settings.company_phone || "320 535 1642 · 656 5010 · 653 0298",
    company_email: settings.company_email || "Enigmaproduccionescartagena@hotmail.com",
    company_web: settings.company_web || "www.enigmaproducciones.com",
    company_city: settings.company_city || "Cartagena – Colombia",
    iva_rate: settings.iva_rate || "19",
    validity_days: settings.validity_days || "15",
    terms_default: settings.terms_default || DEFAULT_TERMS_TEXT,
  });
  const [saving, setSaving] = useState(false);

  function set(k: keyof typeof form, v: string) {
    setForm((f) => ({ ...f, [k]: v }));
  }

  async function handleSaveAll() {
    setSaving(true);
    try {
      const r = await authFetch("/api/interno/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (!r.ok) throw new Error();
      toast({
        title: "Parámetros comerciales actualizados",
        description: "Los datos de empresa, términos e IVA se han guardado exitosamente.",
      });
      onDone();
    } catch {
      toast({
        title: "Error al guardar parámetros",
        description: "Revisa la conexión e intenta nuevamente.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  }

  function handleRestoreDefaultTerms() {
    set("terms_default", DEFAULT_TERMS_TEXT);
    toast({
      title: "Cláusulas oficiales restauradas",
      description: "Recuerda pulsar 'Guardar Parámetros' para aplicar los cambios.",
    });
  }

  return (
    <div className="space-y-8">
      {/* Barra de acción principal superior */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-5 shadow-2xs">
        <div>
          <h2 className="font-display text-base font-bold text-[var(--text-main)]">
            Ajustes Comerciales, Empresa y Expedición
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Configuración unificada para membretes, cláusulas legales y porcentajes fiscales de las propuestas.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          disabled={saving}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] px-5 py-2.5 text-xs font-bold text-white transition shadow-xs cursor-pointer disabled:opacity-60 shrink-0"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          <span>Guardar Todos los Parámetros</span>
        </button>
      </div>

      {/* ── SECCIÓN A: Datos de la Empresa ── */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs space-y-5">
        <div className="border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2">
            <Building2 className="h-5 w-5 text-[var(--primary,#1d4ed8)]" />
            <h3 className="font-display text-base font-bold text-[var(--text-main)]">
              Información Institucional & Comercial
            </h3>
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Datos que aparecen en el membrete, pie de página y firma de las cotizaciones técnicas.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div>
            <label className={labelCls}>Razón Social o Nombre Comercial</label>
            <input
              value={form.company_name}
              onChange={(e) => set("company_name", e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Ciudad y País de Operación</label>
            <input
              value={form.company_city}
              onChange={(e) => set("company_city", e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Teléfonos de Contacto</label>
            <input
              value={form.company_phone}
              onChange={(e) => set("company_phone", e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Correo Electrónico Comercial</label>
            <input
              value={form.company_email}
              onChange={(e) => set("company_email", e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <label className={labelCls}>Sitio Web Oficial</label>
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
            <label className={labelCls}>Cargo o Título del Firmante en Propuesta</label>
            <input
              value={form.company_role}
              onChange={(e) => set("company_role", e.target.value)}
              className={inputCls}
            />
          </div>
        </div>
      </section>

      {/* ── SECCIÓN B: Parámetros Fiscales y Validez ── */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs space-y-5">
        <div className="border-b border-[var(--border-subtle)] pb-3">
          <div className="flex items-center gap-2">
            <FileCheck2 className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
            <h3 className="font-display text-base font-bold text-[var(--text-main)]">
              Parámetros Fiscales & Validez
            </h3>
          </div>
          <p className="text-xs text-[var(--text-muted)] mt-1">
            Reglas de liquidación de impuestos y duración estándar de las propuestas de servicio.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4 space-y-2">
            <label className={labelCls}>Tasa de IVA Legal en Colombia (%)</label>
            <input
              value={form.iva_rate}
              onChange={(e) => set("iva_rate", e.target.value.replace(/[^\d]/g, ""))}
              inputMode="numeric"
              className={inputCls}
            />
            <p className="text-[11px] text-[var(--text-muted)]">
              Porcentaje aplicado automáticamente a los adicionales y discriminado en el resumen.
            </p>
          </div>

          <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-bg)] p-4 space-y-2">
            <label className={labelCls}>Vigencia Sugerida de Propuesta (Días)</label>
            <input
              value={form.validity_days}
              onChange={(e) => set("validity_days", e.target.value.replace(/[^\d]/g, ""))}
              inputMode="numeric"
              className={inputCls}
            />
            <p className="text-[11px] text-[var(--text-muted)]">
              Días hábiles antes del vencimiento oficial de la cotización emitida.
            </p>
          </div>
        </div>
      </section>

      {/* ── SECCIÓN C: Términos y Condiciones por Defecto ── */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
          <div>
            <h3 className="font-display text-base font-bold text-[var(--text-main)]">
              Términos y Condiciones Comerciales por Defecto
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Escribe una cláusula por línea. Se prellenarán automáticamente al redactar cada nueva cotización.
            </p>
          </div>

          <button
            type="button"
            onClick={handleRestoreDefaultTerms}
            className="text-xs font-bold text-[var(--primary,#1d4ed8)] hover:underline self-start sm:self-center"
          >
            Restaurar cláusulas oficiales
          </button>
        </div>

        <div>
          <textarea
            value={form.terms_default}
            onChange={(e) => set("terms_default", e.target.value)}
            rows={7}
            className={inputCls + " resize-y font-sans leading-relaxed text-xs"}
            placeholder="Escribe cada condición comercial en una línea distinta..."
          />
        </div>
      </section>

      {/* ── SECCIÓN D: Vista Previa Ejecutiva ── */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Eye className="h-4 w-4 text-[var(--primary,#1d4ed8)]" />
            <h4 className="font-display text-sm font-bold text-[var(--text-main)]">
              Vista Previa de Identidad en Documento
            </h4>
          </div>
          <span className="text-[11px] text-[var(--text-muted)] font-medium">
            Encabezado & Pie Institucional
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
