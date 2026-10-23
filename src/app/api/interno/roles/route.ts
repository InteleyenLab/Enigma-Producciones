// API de Gestión de Roles y Usuarios (Exclusivo para Superadministrador)
import { NextRequest, NextResponse } from "next/server";
import { apiSession } from "@/lib/interno-auth";
import {
  getUserProfileByUsername,
  loadInternalRoles,
  saveInternalRoles,
  loadInternalUsers,
  saveInternalUsers,
  loadPublicUsers,
  hashPassword,
  normalizePermissions,
  type InternalRole,
  type InternalUser,
} from "@/lib/interno-users";

export const dynamic = "force-dynamic";

async function requireSuperAdmin(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) return null;
  const profile = await getUserProfileByUsername(username);
  if (
    !profile.permissions.canManageUsersAndRoles &&
    !profile.permissions.canManageUsers &&
    profile.role.id !== "SUPERADMIN"
  ) {
    return null;
  }
  return profile;
}

export async function GET(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ error: "No autorizado" }, { status: 401 });
  }
  const profile = await getUserProfileByUsername(username);
  const [roles, users] = await Promise.all([
    loadInternalRoles(),
    loadPublicUsers(),
  ]);

  const canManage =
    profile.permissions.canManageUsersAndRoles ||
    profile.permissions.canManageUsers ||
    profile.role.id === "SUPERADMIN";

  return NextResponse.json({
    ok: true,
    currentUser: {
      username: profile.user.username,
      displayName: profile.user.displayName,
      roleId: profile.role.id,
      roleName: profile.role.name,
      permissions: profile.permissions,
    },
    roles,
    users: users.map((u) => ({
      ...u,
      passwordPlainHint: canManage ? u.passwordPlainHint || "" : undefined,
    })),
  });
}

export async function POST(req: NextRequest) {
  const admin = await requireSuperAdmin(req);
  if (!admin) {
    return NextResponse.json(
      { error: "Acceso restringido exclusivamente al Superadministrador." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const action = body?.action;

    // 1. Crear o actualizar un Rol
    if (action === "upsert_role") {
      const roles = await loadInternalRoles();
      const roleName = String(body?.name || "").trim().slice(0, 80);
      if (!roleName) {
        return NextResponse.json(
          { error: "El nombre del rol es obligatorio." },
          { status: 400 }
        );
      }
      const roleId =
        body?.id && typeof body.id === "string"
          ? body.id
          : `ROLE_${roleName
              .toUpperCase()
              .normalize("NFD")
              .replace(/[\u0300-\u036f]/g, "")
              .replace(/[^A-Z0-9]+/g, "_")}_${Date.now()
              .toString(36)
              .toUpperCase()}`;

      if (roleId === "SUPERADMIN") {
        return NextResponse.json(
          {
            error:
              "El rol de Superadministrador tiene permisos máximos fijos.",
          },
          { status: 400 }
        );
      }

      const permissions = normalizePermissions(body?.permissions);

      const existingIdx = roles.findIndex((r) => r.id === roleId);
      const roleEntry: InternalRole = {
        id: roleId,
        name: roleName,
        description: String(body?.description || "").trim().slice(0, 300),
        permissions,
        createdAt:
          existingIdx >= 0
            ? roles[existingIdx].createdAt
            : new Date().toISOString(),
      };

      if (existingIdx >= 0) {
        roles[existingIdx] = roleEntry;
      } else {
        roles.push(roleEntry);
      }

      await saveInternalRoles(roles);
      return NextResponse.json({ ok: true, roles, role: roleEntry });
    }

    // 2. Eliminar un Rol
    if (action === "delete_role") {
      const roleId = String(body?.roleId || "");
      if (!roleId || roleId === "SUPERADMIN") {
        return NextResponse.json(
          { error: "No se puede eliminar el rol de Superadministrador." },
          { status: 400 }
        );
      }
      const roles = await loadInternalRoles();
      const filtered = roles.filter((r) => r.id !== roleId);
      await saveInternalRoles(filtered);
      return NextResponse.json({ ok: true, roles: filtered });
    }

    // 3. Crear o actualizar un Usuario (create_user / upsert_user)
    if (action === "create_user" || action === "upsert_user") {
      const users = await loadInternalUsers();
      const rawUsername = String(body?.username || "")
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, "");
      const displayName = String(body?.displayName || "").trim().slice(0, 120);
      const email = String(body?.email || "").trim().slice(0, 160);
      let roleId = String(body?.roleId || "SUPERADMIN");
      const plainPassword = String(body?.password || "").trim();

      // Si se enviaron permisos personalizados o un nuevo rol inline
      if (body?.customRole && typeof body.customRole === "object") {
        const roles = await loadInternalRoles();
        const customName = String(body.customRole.name || "").trim() || "Cargo Personalizado";
        const customId = body.customRole.id && body.customRole.id !== "SUPERADMIN"
          ? body.customRole.id
          : `ROLE_${customName.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^A-Z0-9]+/g, "_")}_${Date.now().toString(36).toUpperCase()}`;
        
        const customPerms = normalizePermissions(body.customRole.permissions);
        const rIdx = roles.findIndex((r) => r.id === customId);
        const newRoleEntry: InternalRole = {
          id: customId,
          name: customName,
          description: String(body.customRole.description || "").trim() || `Configuración para ${displayName || customName}`,
          permissions: customPerms,
          createdAt: rIdx >= 0 ? roles[rIdx].createdAt : new Date().toISOString(),
        };

        if (rIdx >= 0) {
          roles[rIdx] = newRoleEntry;
        } else {
          roles.push(newRoleEntry);
        }
        await saveInternalRoles(roles);
        roleId = customId;
      }

      if (!rawUsername || !displayName) {
        return NextResponse.json(
          {
            error:
              "El nombre de usuario y el nombre completo son obligatorios.",
          },
          { status: 400 }
        );
      }

      const existingIdx = users.findIndex(
        (u) => u.id === body?.id || u.username.toLowerCase() === rawUsername
      );

      if (existingIdx < 0 && !plainPassword) {
        return NextResponse.json(
          { error: "Debes asignar una contraseña para el nuevo usuario." },
          { status: 400 }
        );
      }

      const prev = existingIdx >= 0 ? users[existingIdx] : null;
      const isMainSuper =
        prev?.id === "usr_superadmin_enigma" || rawUsername === "enigma";

      const nextUser: InternalUser = {
        id:
          prev?.id ||
          `usr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        username: rawUsername,
        displayName,
        email,
        roleId: isMainSuper ? "SUPERADMIN" : roleId,
        active: isMainSuper ? true : body?.active !== false,
        passwordHash: plainPassword
          ? hashPassword(plainPassword)
          : prev!.passwordHash,
        passwordPlainHint: plainPassword
          ? plainPassword
          : prev?.passwordPlainHint,
        createdAt: prev?.createdAt || new Date().toISOString(),
      };

      if (existingIdx >= 0) {
        users[existingIdx] = nextUser;
      } else {
        users.push(nextUser);
      }

      await saveInternalUsers(users);
      const publicUsers = await loadPublicUsers();
      const updatedRoles = await loadInternalRoles();
      return NextResponse.json({
        ok: true,
        user: nextUser,
        users: publicUsers,
        roles: updatedRoles,
      });
    }

    // 4. Actualizar estado / rol de un Usuario existente (update_user)
    if (action === "update_user") {
      const userId = String(body?.userId || "");
      const users = await loadInternalUsers();
      const idx = users.findIndex((u) => u.id === userId);
      if (idx < 0) {
        return NextResponse.json(
          { error: "Usuario no encontrado." },
          { status: 404 }
        );
      }
      const target = users[idx];
      if (target.username === "enigma" || target.id === "usr_superadmin_enigma") {
        return NextResponse.json(
          {
            error:
              "La cuenta principal del Superadministrador siempre permanece activa.",
          },
          { status: 400 }
        );
      }
      users[idx] = {
        ...target,
        active:
          typeof body?.active === "boolean" ? body.active : target.active,
        roleId:
          typeof body?.roleId === "string" && body.roleId
            ? body.roleId
            : target.roleId,
      };
      await saveInternalUsers(users);
      const publicUsers = await loadPublicUsers();
      return NextResponse.json({ ok: true, users: publicUsers });
    }

    // 5. Eliminar un Usuario
    if (action === "delete_user") {
      const userId = String(body?.userId || "");
      const users = await loadInternalUsers();
      const target = users.find((u) => u.id === userId);
      if (
        !target ||
        target.id === "usr_superadmin_enigma" ||
        target.username === "enigma"
      ) {
        return NextResponse.json(
          {
            error:
              "No se puede eliminar la cuenta principal del Superadministrador.",
          },
          { status: 400 }
        );
      }
      const next = users.filter((u) => u.id !== userId);
      await saveInternalUsers(next);
      const publicUsers = await loadPublicUsers();
      return NextResponse.json({ ok: true, users: publicUsers });
    }

    return NextResponse.json({ error: "Acción no reconocida" }, { status: 400 });
  } catch (e) {
    console.error("POST /api/interno/roles", e);
    return NextResponse.json(
      { error: "Error guardando roles o usuarios" },
      { status: 500 }
    );
  }
}
