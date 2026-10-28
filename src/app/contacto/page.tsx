import type { Metadata } from "next";
import { ContactoContent } from "@/components/site/contacto-content";

export const metadata: Metadata = {
  title: "Contacto y Asesoría Técnica para Eventos en Cartagena",
  description:
    "Comunícate directamente con los directores técnicos de ENIGMA Producciones en Cartagena. Cotizaciones inmediatas por WhatsApp, llamadas y asesoría técnica para bodas y eventos corporativos.",
  alternates: {
    canonical: "/contacto",
  },
  openGraph: {
    title: "Contacto y Asesoría Técnica para Eventos | ENIGMA Cartagena",
    description:
      "Atención directa por WhatsApp y teléfono para cotizar la producción técnica de tu evento en Cartagena de Indias.",
    url: "https://enigmaproducciones.com/contacto",
    images: ["/images/gallery/portafolio_p6_1.jpg"],
  },
};

export default function ContactoPage() {
  return <ContactoContent />;
}
