import { cookies } from "next/headers";
import type { Metadata } from "next";
import { ADMIN_COOKIE, adminToken } from "@/lib/admin-auth";
import { EditorLogin } from "@/components/editor/editor-login";
import { EditorDashboard } from "@/components/editor/editor-dashboard";

export const metadata: Metadata = {
  title: "Editor del sitio · ENIGMA Producciones",
  robots: { index: false, follow: false },
};

// La ventana del editor comprueba la sesión en el servidor: si la cookie
// admin está vigente entra directo al panel; si no, muestra el login.
export default async function EditorPage() {
  const jar = await cookies();
  const authed = jar.get(ADMIN_COOKIE)?.value === adminToken();

  if (!authed) return <EditorLogin />;
  return <EditorDashboard />;
}
