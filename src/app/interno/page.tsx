import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/interno-auth";
import { cookies } from "next/headers";
import { LoginForm } from "@/components/interno/login-form";

export const dynamic = "force-dynamic";

export default async function InternoLoginPage() {
  // Si ya hay sesión válida, ir directo al panel.
  const store = await cookies();
  if (verifySessionToken(store.get(SESSION_COOKIE)?.value)) {
    redirect("/interno/panel");
  }

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          {/* El logo lleva de vuelta a la página principal de la web */}
          <Link
            href="/"
            className="mx-auto mb-4 block w-fit rounded-lg transition hover:opacity-80"
            aria-label="Ir a la página principal de ENIGMA"
            title="Ir a la página principal"
          >
            <Image
              src="/images/logo-e.png"
              alt="ENIGMA Producciones"
              width={72}
              height={72}
              className="mx-auto"
              priority
            />
          </Link>
          <h1 className="font-serif text-3xl font-semibold tracking-[0.18em] text-[#f4efe4]">ENIGMA</h1>
          <p className="mt-1 text-[11px] uppercase tracking-[0.32em] text-[var(--gold)]">Cotizador interno</p>
          <p className="mt-3 text-xs leading-relaxed text-[#f4efe4]/45">
            Ingresa tus credenciales para gestionar cotizaciones.
          </p>
        </div>
        <div className="rounded-xl border border-[var(--line)] bg-[var(--card)] p-6 shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
