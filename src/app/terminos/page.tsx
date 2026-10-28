import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { PageHero } from "@/components/site/page-hero";

export const metadata: Metadata = {
  title: "Términos y Condiciones de Contratación",
  description:
    "Términos comerciales y operativos para la cotización y contratación de servicios de producción técnica con ENIGMA Producciones en Cartagena.",
  alternates: {
    canonical: "/terminos",
  },
};

export default function TerminosPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          kicker="Legal & Condiciones"
          title="Términos y Condiciones"
          subtitle="Términos comerciales y operativos para la cotización y contratación de servicios de ENIGMA Producciones."
          image="/images/gallery/portafolio_p3_0.jpg"
          backHref="/"
          backLabel="Volver al inicio"
        />
        <section className="container mx-auto max-w-4xl px-4 py-16 sm:py-24 space-y-8 text-foreground/80 leading-relaxed">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">1. Objeto y Alcance del Servicio</h2>
            <p>
              El presente documento regula las condiciones de uso de la plataforma web y la prestación de servicios de producción técnica integral para eventos sociales y corporativos (audio profesional, iluminación arquitectónica y robótica, pantallas LED, estructuras truss, tarimas y efectos especiales) por parte de <strong>ENIGMA Producciones</strong> en Cartagena de Indias y la Región Caribe colombiana.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">2. Validez de Cotizaciones y Reservas</h2>
            <p>
              Los estimados generados a través de nuestro cotizador interactivo tienen carácter meramente orientativo. Toda propuesta económica formal tendrá una validez de quince (15) días calendario a partir de su emisión. La reserva definitiva de fecha y bloqueo de equipos en inventario se perfecciona únicamente con la suscripción del contrato de prestación de servicios y el pago del anticipo acordado.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">3. Operación Técnica y Seguridad</h2>
            <p>
              Los equipos de ENIGMA Producciones son operados y supervisados exclusivamente por personal técnico certificado de la empresa. Por estrictas normas de seguridad industrial, no se permite la manipulación de sistemas de rigging, consolas de audio o tableros de potencia por parte de terceros sin previa autorización escrita de la dirección técnica.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">4. Atención y Contacto</h2>
            <p>
              Para cualquier consulta relativa a términos de contratación o garantías de servicio, puede contactarnos a través del correo <strong>contacto@enigmaproducciones.com</strong> o a nuestras líneas oficiales (+57 320 535 1642 · +57 305 878 3187).
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
