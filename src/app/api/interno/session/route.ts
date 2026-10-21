import { NextRequest, NextResponse } from "next/server";
import { apiSession } from "@/lib/interno-auth";
import { getUserProfileByUsername } from "@/lib/interno-users";

export const dynamic = "force-dynamic";

/** GET: indica si hay sesión activa del cotizador privado y devuelve el perfil/rol del usuario. */
export async function GET(req: NextRequest) {
  const username = await apiSession(req);
  if (!username) {
    return NextResponse.json({ authenticated: false, user: null });
  }

  const profile = await getUserProfileByUsername(username);
  return NextResponse.json({
    authenticated: true,
    user: {
      username: profile.user.username,
      displayName: profile.user.displayName,
      email: profile.user.email,
      roleId: profile.role.id,
    },
    username: profile.user.username,
    displayName: profile.user.displayName,
    email: profile.user.email,
    roleId: profile.role.id,
    roleName: profile.role.name,
    role: profile.role,
    isSuperAdmin: Boolean(
      profile.role.isSystemSuperAdmin || profile.role.id === "SUPERADMIN"
    ),
    permissions: profile.permissions,
  });
}
