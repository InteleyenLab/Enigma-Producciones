import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { PageHero } from "@/components/site/page-hero";

export const metadata: Metadata = {
  title: "Aviso Legal y Titularidad",
  description:
    "Aviso legal, titularidad y derechos de propiedad intelectual de ENIGMA Producciones en Cartagena de Indias, Colombia.",
  alternates: {
    canonical: "/aviso-legal",
  },
};

export default function AvisoLegalPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          kicker="Legal"
          title="Aviso Legal"
          subtitle="Información legal sobre la titularidad y propiedad intelectual de ENIGMA Producciones."
          image="/images/gallery/portafolio_p3_0.jpg"
          backHref="/"
          backLabel="Volver al inicio"
        />
        <section className="container mx-auto max-w-4xl px-4 py-16 sm:py-24 space-y-8 text-foreground/80 leading-relaxed">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">1. Datos Identificativos</h2>
            <p>
              En cumplimiento del deber de información establecido en la legislación colombiana, se informa que <strong>ENIGMA Producciones</strong> es una empresa dedicada a la producción y servicios de eventos sociales y corporativos, con domicilio principal en Cartagena de Indias, Colombia.
            </p>
            <p>
              Representante legal y gerencia: Carlos Antonio Puello Castellón.<br />
              Líneas de atención oficial: (+57) 320 535 1642 · (+57) 305 878 3187.<br />
              Correo electrónico corporativo: contacto@enigmaproducciones.com
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">2. Propiedad Intelectual e Industrial</h2>
            <p>
              Todos los contenidos del sitio web (textos, fotografías, diseño gráfico, logotipos, marcas, iconos, código fuente y software) son propiedad exclusiva de ENIGMA Producciones o de terceros que han autorizado su uso. Queda estrictamente prohibida su reproducción, distribución, modificación o comunicación pública sin autorización previa y por escrito.
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">3. Responsabilidad sobre los Enlaces y Servicios</h2>
            <p>
              ENIGMA Producciones no se hace responsable del contenido, disponibilidad técnica o políticas de privacidad de sitios web de terceros enlazados desde esta plataforma. El cotizador interactivo y los cálculos generados tienen validez oficial únicamente al ser confirmados por la gerencia de la empresa.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
