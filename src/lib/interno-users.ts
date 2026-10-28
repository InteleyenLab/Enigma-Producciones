// Sistema de Roles, Permisos y Usuarios Internos de ENIGMA Producciones.
// Por instrucción expresa de Dirección:
// - Inicialmente SOLO está activo y creado el perfil de SUPERADMINISTRADOR (usuario: enigma).
// - El módulo de Roles y Usuarios queda 100% listo en Configuración para que el Superadministrador
//   pueda crear nuevos roles (ej. Asesor de Ventas) y usuarios con sus permisos cuando lo desee.

import crypto from "node:crypto";
import { db } from "@/lib/db";

export interface RolePermissions {
  canAccessConfig: boolean;
  canManageUsersAndRoles: boolean;
  canManageDatabase: boolean;
  canViewStock: boolean;
  canEditInventory: boolean;
  canViewAllQuotes: boolean;
  canCreateQuotes: boolean;
  canDeleteQuotes: boolean;
  canManageCrm: boolean;
  // Aliases compatibles
  canViewInventoryStock?: boolean;
  canManageInventory?: boolean;
  canViewAnalytics?: boolean;
  canManageUsers?: boolean;
  canManageSettings?: boolean;
}

export interface InternalRole {
  id: string;
  name: string;
  description: string;
  isSystemSuperAdmin?: boolean;
  isSystem?: boolean;
  permissions: RolePermissions;
  createdAt: string;
}

export interface InternalUser {
  id: string;
  username: string;
  passwordHash: string;
  displayName: string;
  email: string;
  roleId: string;
  active: boolean;
  createdAt: string;
}

export interface InternalUserPublic {
  id: string;
  username: string;
  displayName: string;
  email: string;
  roleId: string;
  active: boolean;
  createdAt: string;
}

const ROLES_KEY = "enigma_internal_roles_v1";
const USERS_KEY = "enigma_internal_users_v1";

export const SUPERADMIN_PERMISSIONS: RolePermissions = {
  canAccessConfig: true,
  canManageUsersAndRoles: true,
  canManageDatabase: true,
  canViewStock: true,
  canEditInventory: true,
  canViewAllQuotes: true,
  canCreateQuotes: true,
  canDeleteQuotes: true,
  canManageCrm: true,
  canViewInventoryStock: true,
  canManageInventory: true,
  canViewAnalytics: true,
  canManageUsers: true,
  canManageSettings: true,
};

export const SALES_ADVISOR_PRESET_PERMISSIONS: RolePermissions = {
  canAccessConfig: false,
  canManageUsersAndRoles: false,
  canManageDatabase: false,
  canViewStock: false,
  canEditInventory: false,
  canViewAllQuotes: false,
  canCreateQuotes: true,
  canDeleteQuotes: false,
  canManageCrm: true,
  canViewInventoryStock: false,
  canManageInventory: false,
  canViewAnalytics: false,
  canManageUsers: false,
  canManageSettings: false,
};

export const DEFAULT_SUPERADMIN_ROLE: InternalRole = {
  id: "SUPERADMIN",
  name: "Gerencia General / Superadministrador",
  description:
    "Nivel máximo de autoridad. Acceso total para crear/editar roles, gestionar usuarios, configurar la plataforma y administrar todas las áreas.",
  isSystemSuperAdmin: true,
  isSystem: true,
  permissions: SUPERADMIN_PERMISSIONS,
  createdAt: "2026-01-01T00:00:00.000Z",
};

export const DEFAULT_ROLES_LIST: InternalRole[] = [
  DEFAULT_SUPERADMIN_ROLE,
  {
    id: "DIR_PRODUCCION",
    name: "Director de Producción Técnica",
    description: "Gestión de catálogo de equipos, supervisión técnica, elaboración de propuestas y control logístico.",
    isSystem: false,
    permissions: {
      canAccessConfig: false,
      canManageUsersAndRoles: false,
      canManageDatabase: false,
      canViewStock: true,
      canEditInventory: true,
      canViewAllQuotes: true,
      canCreateQuotes: true,
      canDeleteQuotes: false,
      canManageCrm: true,
    },
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "ASESOR_VENTAS",
    name: "Ejecutivo Comercial / Asesor de Eventos",
    description: "Creación y seguimiento de cotizaciones para clientes, atención de prospectos y gestión de cartera comercial.",
    isSystem: false,
    permissions: {
      canAccessConfig: false,
      canManageUsersAndRoles: false,
      canManageDatabase: false,
      canViewStock: false,
      canEditInventory: false,
      canViewAllQuotes: false,
      canCreateQuotes: true,
      canDeleteQuotes: false,
      canManageCrm: true,
    },
    createdAt: "2026-01-01T00:00:00.000Z",
  },
  {
    id: "COORDINADOR_LOGISTICA",
    name: "Coordinador de Logística y Montajes",
    description: "Consulta de fichas técnicas de eventos, inventario disponible para montajes y hojas de ruta.",
    isSystem: false,
    permissions: {
      canAccessConfig: false,
      canManageUsersAndRoles: false,
      canManageDatabase: false,
      canViewStock: true,
      canEditInventory: false,
      canViewAllQuotes: true,
      canCreateQuotes: false,
      canDeleteQuotes: false,
      canManageCrm: false,
    },
    createdAt: "2026-01-01T00:00:00.000Z",
  },
];

export function normalizePermissions(raw: Partial<RolePermissions> | undefined | null): RolePermissions {
  const r = raw || {};
  const canViewStock = Boolean(r.canViewStock ?? r.canViewInventoryStock);
  const canEditInventory = Boolean(r.canEditInventory ?? r.canManageInventory);
  const canAccessConfig = Boolean(r.canAccessConfig ?? r.canManageSettings);
  const canManageUsersAndRoles = Boolean(r.canManageUsersAndRoles ?? r.canManageUsers);
  const canManageDatabase = Boolean(r.canManageDatabase ?? r.canManageSettings);

  return {
    canAccessConfig,
    canManageUsersAndRoles,
    canManageDatabase,
    canViewStock,
    canEditInventory,
    canViewAllQuotes: Boolean(r.canViewAllQuotes),
    canCreateQuotes: r.canCreateQuotes !== false,
    canDeleteQuotes: Boolean(r.canDeleteQuotes),
    canManageCrm: r.canManageCrm !== false,
    canViewInventoryStock: canViewStock,
    canManageInventory: canEditInventory,
    canViewAnalytics: Boolean(r.canViewAnalytics ?? r.canViewAllQuotes),
    canManageUsers: canManageUsersAndRoles,
    canManageSettings: canAccessConfig,
  };
}

export function hashPassword(plain: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derivedKey = crypto.scryptSync(plain.trim(), salt, 64);
  return `scrypt:${salt}:${derivedKey.toString("hex")}`;
}

export function verifyPassword(plain: string, storedHash: string): boolean {
  if (!plain || !storedHash) return false;
  const p = plain.trim();

  // Formato moderno: scrypt:salt:hash
  if (storedHash.startsWith("scrypt:")) {
    const parts = storedHash.split(":");
    if (parts.length !== 3) return false;
    const [, salt, originalHex] = parts;
    try {
      const derivedKey = crypto.scryptSync(p, salt, 64);
      const a = Buffer.from(derivedKey.toString("hex"), "hex");
      const b = Buffer.from(originalHex, "hex");
      if (a.length !== b.length) return false;
      return crypto.timingSafeEqual(a, b);
    } catch {
      return false;
    }
  }

  // Compatibilidad con hash legacy previo (sha256)
  const legacyHash = crypto.createHash("sha256").update(`enigma_salt_2026_${p}`).digest("hex");
  const a = Buffer.from(legacyHash);
  const b = Buffer.from(storedHash);
  if (a.length === b.length && crypto.timingSafeEqual(a, b)) {
    return true;
  }

  return false;
}

function getDefaultSuperAdminUser(): InternalUser {
  const defaultUsername = (process.env.APP_USER || "").trim().toLowerCase();
  const defaultPass = (process.env.APP_PASSWORD || "").trim();
  const hasValidCreds = Boolean(defaultUsername && defaultPass);

  return {
    id: "usr_superadmin_enigma",
    username: defaultUsername || "superadmin",
    passwordHash: hasValidCreds ? hashPassword(defaultPass) : "",
    displayName: "Carlos Antonio Puello Castellón",
    email: "contacto@enigmaproducciones.com",
    roleId: "SUPERADMIN",
    active: hasValidCreds,
    createdAt: "2026-01-01T00:00:00.000Z",
  };
}

/** Carga los roles configurados. Si la lista solo tiene superadmin o está vacía, provee los 4 roles corporativos */
export async function loadInternalRoles(): Promise<InternalRole[]> {
  const row = await db.appSetting.findUnique({ where: { key: ROLES_KEY } }).catch(() => null);
  if (!row?.value) {
    return DEFAULT_ROLES_LIST;
  }
  try {
    const parsed = JSON.parse(row.value);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_ROLES_LIST;
    
    // Si la lista guardada solo tenía SUPERADMIN, completamos con los roles corporativos por defecto
    const existingIds = new Set(parsed.map((r: any) => r?.id));
    const merged = [...parsed];
    for (const def of DEFAULT_ROLES_LIST) {
      if (!existingIds.has(def.id)) {
        merged.push(def);
      }
    }

    const list: InternalRole[] = merged.map((r) =>
      r.id === "SUPERADMIN"
        ? {
            ...DEFAULT_SUPERADMIN_ROLE,
            name: r.name || DEFAULT_SUPERADMIN_ROLE.name,
            permissions: SUPERADMIN_PERMISSIONS,
          }
        : {
            ...r,
            permissions: normalizePermissions(r.permissions),
          }
    );
    return list;
  } catch {
    return DEFAULT_ROLES_LIST;
  }
}

export const loadRoles = loadInternalRoles;

export async function saveInternalRoles(roles: InternalRole[]): Promise<void> {
  const hasSuper = roles.some((r) => r.id === "SUPERADMIN");
  const normalized = hasSuper ? roles : [DEFAULT_SUPERADMIN_ROLE, ...roles];
  const value = JSON.stringify(normalized);
  await db.appSetting.upsert({
    where: { key: ROLES_KEY },
    create: { key: ROLES_KEY, value },
    update: { value },
  });
}

/** Carga los usuarios configurados. Inicialmente solo está activo el Superadministrador. */
export async function loadInternalUsers(): Promise<InternalUser[]> {
  const superUser = getDefaultSuperAdminUser();
  const row = await db.appSetting.findUnique({ where: { key: USERS_KEY } }).catch(() => null);
  if (!row?.value) {
    return [superUser];
  }
  try {
    const parsed = JSON.parse(row.value);
    if (!Array.isArray(parsed) || parsed.length === 0) return [superUser];
    const hasSuper = parsed.some(
      (u) => u.id === superUser.id || u.username?.toLowerCase() === superUser.username
    );
    if (!hasSuper) {
      return [superUser, ...parsed];
    }
    return parsed.map((u) =>
      u.id === superUser.id || u.username?.toLowerCase() === superUser.username
        ? { ...u, roleId: "SUPERADMIN", active: true }
        : u
    );
  } catch {
    return [superUser];
  }
}

export async function loadPublicUsers(): Promise<InternalUserPublic[]> {
  const users = await loadInternalUsers();
  return users.map((u) => ({
    id: u.id,
    username: u.username,
    displayName: u.displayName,
    email: u.email,
    roleId: u.roleId,
    active: u.active,
    createdAt: u.createdAt,
  }));
}

export async function saveInternalUsers(users: InternalUser[]): Promise<void> {
  const superUser = getDefaultSuperAdminUser();
  const hasSuper = users.some(
    (u) => u.id === superUser.id || u.username?.toLowerCase() === superUser.username
  );
  const normalized = hasSuper ? users : [superUser, ...users];
  const value = JSON.stringify(normalized);
  await db.appSetting.upsert({
    where: { key: USERS_KEY },
    create: { key: USERS_KEY, value },
    update: { value },
  });
}

/** Autentica un usuario por username y contraseña contra la base de datos interna. */
export async function authenticateInternalUser(
  rawUsername: unknown,
  rawPassword: unknown
): Promise<{ user: InternalUser; role: InternalRole } | null> {
  const u = typeof rawUsername === "string" ? rawUsername.trim().toLowerCase() : "";
  const p = typeof rawPassword === "string" ? rawPassword.trim() : "";
  if (!u || !p) return null;

  const [users, roles] = await Promise.all([loadInternalUsers(), loadInternalRoles()]);

  const matchedUser = users.find((candidate) => {
    if (!candidate.active) return false;
    if (candidate.username.toLowerCase() !== u) return false;
    return verifyPassword(p, candidate.passwordHash);
  });

  if (!matchedUser) return null;

  const role =
    roles.find((r) => r.id === matchedUser.roleId) ||
    (matchedUser.roleId === "SUPERADMIN" ? DEFAULT_SUPERADMIN_ROLE : roles[0]);

  return { user: matchedUser, role };
}

/** Obtiene el perfil y permisos completos a partir del username guardado en la sesión. */
export async function getUserProfileByUsername(username: string): Promise<{
  user: InternalUser;
  role: InternalRole;
  permissions: RolePermissions;
}> {
  const [users, roles] = await Promise.all([loadInternalUsers(), loadInternalRoles()]);
  const clean = (username || "enigma").trim().toLowerCase();
  const foundUser =
    users.find((u) => u.username.toLowerCase() === clean) || getDefaultSuperAdminUser();
  const foundRole =
    roles.find((r) => r.id === foundUser.roleId) || DEFAULT_SUPERADMIN_ROLE;

  const permissions =
    foundRole.isSystemSuperAdmin || foundRole.id === "SUPERADMIN"
      ? SUPERADMIN_PERMISSIONS
      : normalizePermissions(foundRole.permissions);

  return {
    user: foundUser,
    role: {
      ...foundRole,
      permissions,
    },
    permissions,
  };
}

export const resolveUserWithRole = getUserProfileByUsername;
