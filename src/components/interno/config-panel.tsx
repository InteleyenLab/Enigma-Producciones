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
  Edit2,
  Check,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { authFetch } from "@/lib/interno-client";
import {
  DEFAULT_TERMS_TEXT,
  type ClientRolePermissions,
  PERMISSION_DEFINITIONS,
} from "@/lib/quote";
import type {
  InternalRole,
  InternalUserPublic,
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
  const [showModal, setShowModal] = useState(false);

  // Estados del usuario a crear / configurar / editar
  const [editingUserId, setEditingUserId] = useState<string | null>(null);
  const [displayName, setDisplayName] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [selectedRoleId, setSelectedRoleId] = useState<string>(
    roles.find((r) => r.id === "ASESOR_VENTAS")?.id || roles[0]?.id || "SUPERADMIN"
  );

  // Permisos dinámicos para el rol seleccionado (o personalizados)
  const [perms, setPerms] = useState<ClientRolePermissions>({
    canCreateQuotes: true,
    canViewAllQuotes: false,
    canManageCrm: true,
    canViewStock: false,
    canEditInventory: false,
    canDeleteQuotes: false,
    canAccessConfig: false,
    canManageUsersAndRoles: false,
    canManageDatabase: false,
  });

  // Al abrir el modal o cambiar el rol en el select, sincronizamos los permisos por defecto de ese cargo
  function handleRoleChange(roleId: string) {
    setSelectedRoleId(roleId);
    const found = roles.find((r) => r.id === roleId);
    if (found) {
      setPerms({
        canCreateQuotes: found.permissions.canCreateQuotes !== false,
        canViewAllQuotes: Boolean(found.permissions.canViewAllQuotes),
        canManageCrm: found.permissions.canManageCrm !== false,
        canViewStock: Boolean(found.permissions.canViewStock),
        canEditInventory: Boolean(found.permissions.canEditInventory),
        canDeleteQuotes: Boolean(found.permissions.canDeleteQuotes),
        canAccessConfig: Boolean(found.permissions.canAccessConfig),
        canManageUsersAndRoles: Boolean(found.permissions.canManageUsersAndRoles),
        canManageDatabase: Boolean(found.permissions.canManageDatabase),
      });
    }
  }

  function openCreateModal() {
    setEditingUserId(null);
    setDisplayName("");
    setUsername("");
    setPassword("");
    setEmail("");
    const defaultRole = roles.find((r) => r.id === "ASESOR_VENTAS") || roles[0];
    if (defaultRole) {
      handleRoleChange(defaultRole.id);
    }
    setShowModal(true);
  }

  function openEditModal(u: InternalUserPublic) {
    setEditingUserId(u.id);
    setDisplayName(u.displayName || "");
    setUsername(u.username || "");
    setPassword(u.passwordPlainHint || "");
    setEmail(u.email || "");
    setSelectedRoleId(u.roleId || "SUPERADMIN");
    const roleObj = roles.find((r) => r.id === u.roleId);
    if (roleObj) {
      setPerms({
        canCreateQuotes: roleObj.permissions.canCreateQuotes !== false,
        canViewAllQuotes: Boolean(roleObj.permissions.canViewAllQuotes),
        canManageCrm: roleObj.permissions.canManageCrm !== false,
        canViewStock: Boolean(roleObj.permissions.canViewStock),
        canEditInventory: Boolean(roleObj.permissions.canEditInventory),
        canDeleteQuotes: Boolean(roleObj.permissions.canDeleteQuotes),
        canAccessConfig: Boolean(roleObj.permissions.canAccessConfig),
        canManageUsersAndRoles: Boolean(roleObj.permissions.canManageUsersAndRoles),
        canManageDatabase: Boolean(roleObj.permissions.canManageDatabase),
      });
    }
    setShowModal(true);
  }

  async function handleSaveUserWithRole(e: React.FormEvent) {
    e.preventDefault();
    const u = username.trim().toLowerCase();
    const p = password.trim();
    const name = displayName.trim();

    if (!u || !name) {
      toast({
        title: "Campos requeridos",
        description: "Completa el nombre completo y el usuario de acceso.",
        variant: "destructive",
      });
      return;
    }

    if (!editingUserId && !p) {
      toast({
        title: "Contraseña requerida",
        description: "Asigna una contraseña para el nuevo usuario.",
        variant: "destructive",
      });
      return;
    }

    setBusy(true);
    try {
      const selectedRoleObj = roles.find((r) => r.id === selectedRoleId);
      const isSuper = selectedRoleId === "SUPERADMIN";

      const r = await authFetch("/api/interno/roles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "create_user",
          id: editingUserId || undefined,
          username: u,
          password: p || undefined,
          displayName: name,
          email: email.trim(),
          roleId: selectedRoleId,
          // Si no es superadmin, actualizamos/personalizamos los permisos del cargo inline
          customRole: !isSuper && selectedRoleObj ? {
            id: selectedRoleObj.id,
            name: selectedRoleObj.name,
            description: selectedRoleObj.description,
            permissions: perms,
          } : undefined,
        }),
      });

      const d = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(d.error || "Error al guardar usuario y credenciales");

      setUsers(d.users || []);
      if (d.roles) setRoles(d.roles);

      toast({
        title: editingUserId ? "Usuario y credenciales actualizados" : "Usuario y credenciales guardados",
        description: editingUserId
          ? `Se han actualizado las credenciales y el perfil de @${u}.`
          : `Se ha habilitado la cuenta de @${u} con su cargo y matriz de permisos configurada.`,
      });

      setShowModal(false);
      onDone();
    } catch (err: any) {
      toast({
        title: "No se pudo guardar el usuario",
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
      toast({ title: `Usuario @${u.username} eliminado del sistema` });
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
      {/* ── Directorio Principal de Usuarios & Credenciales ── */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--card)] p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[var(--border-subtle)] pb-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[var(--primary,#1d4ed8)]" />
              <h2 className="font-display text-lg font-bold text-[var(--text-main)]">
                Usuarios y Credenciales de Acceso
              </h2>
              <span className="rounded-full bg-blue-500/10 border border-blue-500/20 px-2.5 py-0.5 text-xs font-bold text-[var(--primary,#1d4ed8)]">
                {users.length} {users.length === 1 ? "usuario" : "usuarios"}
              </span>
            </div>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Directorio de personal autorizado. Gestiona cuentas, cargos corporativos y niveles de autorización técnica o comercial.
            </p>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] px-4 py-2.5 text-xs font-bold text-white transition shadow-xs cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Crear Nuevo Usuario</span>
          </button>
        </div>

        {/* Directorio de Cuentas Existentes */}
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
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => openEditModal(u)}
                        disabled={busy}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] hover:bg-[var(--card-hover)] px-2.5 py-1 text-xs font-semibold text-[var(--text-main)] transition cursor-pointer"
                        title="Editar credenciales y nombre del Superadministrador"
                      >
                        <Edit2 className="h-3.5 w-3.5 text-[var(--primary,#1d4ed8)]" />
                        <span>Editar</span>
                      </button>
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/12 border border-emerald-500/30 px-3 py-1 text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                        <Lock className="h-3.5 w-3.5" />
                        Superadministrador
                      </span>
                    </div>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => openEditModal(u)}
                        disabled={busy}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] hover:bg-[var(--card-hover)] px-2.5 py-1 text-xs font-semibold text-[var(--text-main)] transition cursor-pointer"
                        title="Editar usuario y credenciales"
                      >
                        <Edit2 className="h-3.5 w-3.5 text-[var(--primary,#1d4ed8)]" />
                        <span>Editar</span>
                      </button>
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

      {/* ── VENTANA EMERGENTE (MODAL) PARA CREAR NUEVO USUARIO CON SU CARGO Y PERMISOS ── */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 overflow-y-auto animate-in fade-in duration-200">
          <div className="relative w-full max-w-2xl rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-bg,#121214)] p-6 shadow-2xl space-y-5 my-8 max-h-[90vh] overflow-y-auto">
            {/* Cabecera del Modal */}
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-500/15 border border-blue-500/25 text-[var(--primary,#1d4ed8)]">
                  <KeyRound className="h-4 w-4" />
                </div>
                <div>
                  <h3 className="font-display text-base font-bold text-[var(--text-main)]">
                    {editingUserId ? "Editar Usuario y Credenciales" : "Crear Nuevo Usuario y Asignar Permisos"}
                  </h3>
                  <p className="text-xs text-[var(--text-muted)]">
                    {editingUserId
                      ? "Modifica el nombre, usuario, contraseña, cargo o permisos de esta cuenta."
                      : "Define las credenciales de inicio de sesión, su cargo y ajusta los permisos específicos."}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="rounded-lg p-1.5 text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--card)] transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveUserWithRole} className="space-y-5">
              {/* Bloque 1: Credenciales básicas */}
              <div className="grid gap-4 sm:grid-cols-2">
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
                  <label className={labelCls}>
                    {editingUserId ? "Nueva Contraseña (dejar en blanco para mantener)" : "Contraseña de Acceso *"}
                  </label>
                  <input
                    type="text"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={editingUserId ? "Dejar en blanco para no cambiarla" : "Mínimo 4 caracteres"}
                    className={inputCls}
                    required={!editingUserId}
                  />
                </div>

                <div>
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

              {/* Bloque 2: Selección del Cargo Corporativo */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <label className={labelCls}>Cargo / Nivel de Autorización *</label>
                  <span className="text-[11px] text-[var(--text-muted)]">
                    Carga los permisos recomendados automáticamente
                  </span>
                </div>
                <select
                  value={selectedRoleId}
                  onChange={(e) => handleRoleChange(e.target.value)}
                  className={`${inputCls} font-bold text-sm bg-[var(--surface-bg)]`}
                >
                  {roles.map((r) => (
                    <option key={r.id} value={r.id}>
                      {r.name}
                    </option>
                  ))}
                </select>

                {roles.find((r) => r.id === selectedRoleId)?.description && (
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed italic">
                    {roles.find((r) => r.id === selectedRoleId)?.description}
                  </p>
                )}
              </div>

              {/* Bloque 3: Matriz de Permisos con checkboxes seleccionables */}
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-4 space-y-3">
                <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                    <ShieldCheck className="h-3.5 w-3.5 text-[var(--primary,#1d4ed8)]" />
                    Matriz de Permisos Asignados al Usuario
                  </span>
                  {selectedRoleId === "SUPERADMIN" ? (
                    <span className="text-[10px] font-bold text-emerald-500">
                      Permisos Totales Fijos
                    </span>
                  ) : (
                    <span className="text-[10px] text-[var(--text-muted)]">
                      Marca o desmarca según las funciones del cargo
                    </span>
                  )}
                </div>

                <div className="grid gap-2.5 sm:grid-cols-2">
                  {PERMISSION_DEFINITIONS.map((perm) => {
                    const isSuper = selectedRoleId === "SUPERADMIN";
                    const isChecked = isSuper ? true : Boolean(perms[perm.key]);

                    return (
                      <label
                        key={perm.key}
                        className={`flex items-start gap-2.5 p-2.5 rounded-xl border transition ${
                          isChecked
                            ? "bg-blue-500/5 border-blue-500/25"
                            : "bg-[var(--surface-bg)] border-[var(--border-subtle)] opacity-75"
                        } ${isSuper ? "cursor-not-allowed" : "cursor-pointer hover:border-blue-500/40"}`}
                      >
                        <input
                          type="checkbox"
                          checked={isChecked}
                          disabled={isSuper}
                          onChange={(e) => {
                            if (isSuper) return;
                            setPerms((prev) => ({
                              ...prev,
                              [perm.key]: e.target.checked,
                            }));
                          }}
                          className="mt-0.5 rounded accent-blue-600 h-4 w-4 shrink-0"
                        />
                        <div>
                          <p className="font-bold text-xs text-[var(--text-main)] leading-tight">
                            {perm.label}
                          </p>
                          <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug">
                            {perm.desc}
                          </p>
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Botones de acción del Modal */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--border-subtle)]">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] px-4 py-2 text-xs font-semibold text-[var(--text-muted)] hover:text-[var(--text-main)] transition cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--primary,#1d4ed8)] hover:bg-[var(--primary-hover,#1e40af)] px-5 py-2.5 text-xs font-bold text-white transition shadow-xs cursor-pointer disabled:opacity-50"
                >
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  <span>Guardar Usuario y Permisos</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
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
