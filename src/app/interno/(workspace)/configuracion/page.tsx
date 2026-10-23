import { redirect } from "next/navigation";
import { requireSession } from "@/lib/interno-auth";
import {
  loadPublicUsers,
  loadRoles,
  resolveUserWithRole,
} from "@/lib/interno-users";
import { ConfigPanel } from "@/components/interno/config-panel";
import { loadSettings } from "@/lib/interno-settings";

export const dynamic = "force-dynamic";

export default async function ConfiguracionPage({
  searchParams,
}: {
  searchParams?: Promise<{ s?: string; tab?: string }>;
}) {
  const sp = searchParams ? await searchParams : {};
  const username = await requireSession(sp?.s);
  const { role } = await resolveUserWithRole(username);

  if (!role.permissions.canAccessConfig) {
    redirect(
      sp?.s
        ? `/interno/dashboard?s=${encodeURIComponent(sp.s)}`
        : "/interno/dashboard"
    );
  }

  const [settings, roles, users] = await Promise.all([
    loadSettings(),
    loadRoles(),
    loadPublicUsers(),
  ]);

  return (
    <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-6">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="font-display text-2xl font-bold tracking-tight text-[var(--text-main)] sm:text-3xl">
            Configuración Global
          </h1>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 px-2.5 py-0.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
            MySQL Conectado
          </span>
        </div>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Administración centralizada de la plataforma, parámetros comerciales de emisión y gestión de accesos corporativos.
        </p>
      </div>

      <ConfigPanel
        defaultTab={sp?.tab || "roles"}
        initialRoles={roles}
        initialUsers={users}
        settings={{
          terms_default: settings.raw.terms_default ?? "",
          iva_rate: String(settings.raw.iva_rate ?? "19"),
          validity_days: String(settings.raw.validity_days ?? "15"),
          company_name: settings.raw.company_name ?? "",
          company_manager: settings.raw.company_manager ?? "",
          company_role: settings.raw.company_role ?? "",
          company_phone: settings.raw.company_phone ?? "",
          company_email: settings.raw.company_email ?? "",
          company_web: settings.raw.company_web ?? "",
          company_city: settings.raw.company_city ?? "",
        }}
      />
    </main>
  );
}
