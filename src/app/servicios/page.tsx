import type { Metadata } from "next";
import { ServiciosContent } from "@/components/site/servicios-content";

export const metadata: Metadata = {
  title: "Servicios de Producción Técnica para Eventos en Cartagena",
  description:
    "Catálogo oficial de servicios técnicos de ENIGMA Producciones: sonido profesional, iluminación robótica y decorativa, pantallas LED, tarimas, efectos especiales y DJs en Cartagena.",
  alternates: {
    canonical: "/servicios",
  },
  openGraph: {
    title: "Servicios de Producción Técnica para Eventos en Cartagena | ENIGMA",
    description:
      "Sonido profesional line array, iluminación de vanguardia, pantallas LED de alta resolución y efectos especiales en Cartagena.",
    url: "https://enigmaproducciones.com/servicios",
  },
};

export default function ServiciosPage() {
  return <ServiciosContent />;
}
