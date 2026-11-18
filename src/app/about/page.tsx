import type { Metadata } from "next";
import { NosotrosContent } from "@/components/site/nosotros-content";

export const metadata: Metadata = {
  title: "About Us — Quiénes Somos | ENIGMA Producciones",
  description:
    "Conoce la trayectoria, solvencia técnica, certificaciones y equipo humano de ENIGMA Producciones. Más de 300 eventos exitosos en Cartagena de Indias y la región Caribe.",
  alternates: {
    canonical: "/nosotros",
  },
  openGraph: {
    title: "About Us — Quiénes Somos | ENIGMA Producciones Cartagena",
    description:
      "Trayectoria, estándares de seguridad y tecnología de vanguardia para eventos sociales y corporativos en Cartagena de Indias.",
    url: "https://enigmaproducciones.com/about",
    images: ["/images/gallery/portafolio_p4_1.jpg"],
  },
};

export default function AboutPage() {
  return <NosotrosContent />;
}
