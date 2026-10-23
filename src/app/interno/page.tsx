import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { verifySessionToken, SESSION_COOKIE } from "@/lib/interno-auth";
import { cookies } from "next/headers";
import { LoginForm } from "@/components/interno/login-form";

export const dynamic = "force-dynamic";

export default async function InternoLoginPage() {
  // Si ya hay sesión válida, ir directo al panel privado.
  const store = await cookies();
  if (verifySessionToken(store.get(SESSION_COOKIE)?.value)) {
    redirect("/interno/dashboard");
  }

  return (
    <main className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-16 bg-[#0b0a08] text-[#f4efe4]">
      {/* Halo ambiental sutil idéntico a la estética de la Página Pública de ENIGMA */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(201,162,39,0.12)_0%,transparent_65%)]"
      />

      <div className="relative z-10 w-full max-w-sm">
        <div className="mb-8 text-center">
          {/* Logo Original de ENIGMA con la estética de la Página Pública */}
          <Link
            href="/"
            className="group mx-auto mb-5 block w-fit transition-transform hover:scale-105"
            aria-label="Ir a la página principal de ENIGMA"
            title="Ir a la página principal"
          >
            <div className="gold-ring-card relative mx-auto flex h-20 w-20 items-center justify-center rounded-2xl bg-[#16130e] shadow-2xl shadow-black/80 p-3 transition">
              <Image
                src="/images/logo-e.png"
                alt="ENIGMA Producciones"
                width={56}
                height={56}
                className="object-contain"
                priority
              />
            </div>
          </Link>

          <h1 className="font-serif text-3xl font-bold tracking-[0.18em] text-gradient-gold">
            ENIGMA
          </h1>
          <p className="mt-1 text-[11px] font-semibold uppercase tracking-[0.26em] text-[#c9a227]">
            PRODUCCIONES · PORTAL PRIVADO
          </p>
          <div className="gold-line mx-auto my-3 w-28" />
          <p className="text-xs leading-relaxed text-[#a89c82]">
            Ingresa tus credenciales privadas para acceder al sistema de cotizaciones, clientes e inventario 2026.
          </p>
        </div>

        {/* Tarjeta del formulario con la paleta y acabado de la Página Pública de ENIGMA */}
        <div className="gold-ring-card rounded-2xl bg-[#16130e]/95 p-6 shadow-2xl shadow-black/90 backdrop-blur-sm">
          <LoginForm />
        </div>
      </div>
    </main>
  );
}
