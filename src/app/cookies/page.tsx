import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { PageHero } from "@/components/site/page-hero";

export const metadata: Metadata = {
  title: "Política de Cookies y Almacenamiento Local",
  description:
    "Información sobre el uso de tecnologías de almacenamiento local y cookies en la plataforma de ENIGMA Producciones.",
  alternates: {
    canonical: "/cookies",
  },
};

export default function CookiesPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          kicker="Legal & Transparencia"
          title="Política de Cookies"
          subtitle="Información sobre el uso de tecnologías de almacenamiento local y cookies en ENIGMA Producciones."
          image="/images/gallery/portafolio_p3_0.jpg"
          backHref="/"
          backLabel="Volver al inicio"
        />
        <section className="container mx-auto max-w-4xl px-4 py-16 sm:py-24 space-y-8 text-foreground/80 leading-relaxed">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">1. ¿Qué son las cookies?</h2>
            <p>
              Una cookie es un pequeño archivo o fragmento de datos que los sitios web guardan en el navegador de su dispositivo para recordar sus preferencias de navegación y permitir ciertas funcionalidades técnicas.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">2. Uso en el Sitio Público</h2>
            <p>
              El sitio web público de <strong>ENIGMA Producciones</strong> no utiliza cookies invasivas de terceros ni rastreadores publicitarios sin consentimiento.
            </p>
            <p>
              Para recordar sus preferencias visuales (como el modo oscuro o el idioma seleccionado entre español e inglés), utilizamos almacenamiento local en el navegador (<em>localStorage</em>), el cual opera de forma aislada en su dispositivo y no transmite datos personales a servidores externos.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">3. Cookies de Sesión en el Portal Privado</h2>
            <p>
              En el área de administración y cotizaciones (/interno), se emplea una cookie técnica de sesión cifrada (denominada <code>enigma_session</code>). Esta cookie es estrictamente necesaria para validar la identidad de los administradores y coordinadores de producción, garantizando la seguridad de la información.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">4. Gestión y Configuración</h2>
            <p>
              Usted puede en cualquier momento permitir, bloquear o eliminar los datos de navegación instalados en su dispositivo mediante las opciones de configuración de su navegador web (Chrome, Safari, Firefox, Edge). Tenga en cuenta que deshabilitar cookies técnicas puede impedir el funcionamiento del inicio de sesión en el portal privado.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
