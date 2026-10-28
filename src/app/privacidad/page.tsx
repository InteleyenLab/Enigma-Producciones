import type { Metadata } from "next";
import { SiteHeader } from "@/components/site/header";
import { SiteFooter } from "@/components/site/footer";
import { PageHero } from "@/components/site/page-hero";

export const metadata: Metadata = {
  title: "Política de Privacidad y Tratamiento de Datos Personales",
  description:
    "Política de tratamiento de datos personales de ENIGMA Producciones conforme a la Ley 1581 de 2012 de la República de Colombia.",
  alternates: {
    canonical: "/privacidad",
  },
};

export default function PrivacidadPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <SiteHeader />
      <main className="flex-1">
        <PageHero
          kicker="Legal & Transparencia"
          title="Política de Privacidad"
          subtitle="Tratamiento y protección de datos personales conforme a la Ley 1581 de 2012 de la República de Colombia."
          image="/images/gallery/portafolio_p3_0.jpg"
          backHref="/"
          backLabel="Volver al inicio"
        />
        <section className="container mx-auto max-w-4xl px-4 py-16 sm:py-24 space-y-8 text-foreground/80 leading-relaxed">
          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">1. Responsable del Tratamiento de Datos</h2>
            <p>
              <strong>ENIGMA Producciones</strong>, con sede principal en Cartagena de Indias, Colombia, es el responsable del tratamiento de los datos personales suministrados por prospectos, clientes y usuarios a través de este sitio web, cotizaciones y canales digitales directos.
            </p>
            <p>
              Representante legal: Carlos Antonio Puello Castellón.<br />
              Líneas de atención: (+57) 320 535 1642 · (+57) 305 878 3187.<br />
              Correo para ejercicio de derechos: contacto@enigmaproducciones.com
            </p>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">2. Finalidad del Tratamiento de la Información</h2>
            <p>
              Los datos personales solicitados (nombre, teléfono móvil, correo electrónico, fecha y locación estimada del evento) son recolectados con las siguientes finalidades legítimas:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Elaborar y remitir propuestas técnico-económicas personalizadas de producción de eventos (bodas, XV Años, grados y corporativos).</li>
              <li>Establecer contacto directo vía WhatsApp o llamada telefónica para coordinar visitas técnicas, requerimientos de montaje y formalización contractual.</li>
              <li>Cumplir con las obligaciones legales, contables y tributarias derivadas de la prestación de servicios en Colombia.</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">3. Derechos de los Titulares (Habeas Data)</h2>
            <p>
              De conformidad con el artículo 8 de la Ley Estatutaria 1581 de 2012 y el Decreto 1377 de 2013, usted tiene derecho a:
            </p>
            <ul className="list-disc pl-6 space-y-2">
              <li>Conocer, actualizar y rectificar sus datos personales frente a ENIGMA Producciones.</li>
              <li>Solicitar prueba de la autorización otorgada para el tratamiento de sus datos.</li>
              <li>Ser informado respecto del uso que se le ha dado a sus datos personales.</li>
              <li>Revocar la autorización o solicitar la supresión del dato cuando en el tratamiento no se respeten los principios, derechos y garantías constitucionales.</li>
            </ul>
          </div>

          <div className="space-y-4">
            <h2 className="font-display text-2xl font-semibold text-foreground">4. Canales para Peticiones, Quejas y Reclamos (PQR)</h2>
            <p>
              Para ejercer cualquiera de sus derechos de consulta, actualización o supresión de datos, puede enviar una solicitud formal al correo <strong>contacto@enigmaproducciones.com</strong> o comunicarse a nuestras líneas oficiales (+57 320 535 1642 · +57 305 878 3187). Su requerimiento será atendido en un plazo máximo de quince (15) días hábiles.
            </p>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
