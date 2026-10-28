import type { Metadata } from "next";
import { HomeContent } from "@/components/site/home-content";

export const metadata: Metadata = {
  title: "Producción Técnica de Eventos en Cartagena | Sonido, Iluminación y Pantallas LED",
  description:
    "Producción integral de eventos en Cartagena de Indias: sonido profesional line array, iluminación inteligente, pantallas LED y efectos especiales para bodas, eventos corporativos y celebraciones.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "ENIGMA Producciones | Eventos inolvidables en Cartagena",
    description:
      "Sonido profesional line array, iluminación robótica, DJs, pantallas LED y efectos especiales en Cartagena.",
    url: "https://enigmaproducciones.com",
    images: ["/images/gallery/portafolio_p1_0.jpg"],
  },
};

export default function Home() {
  return <HomeContent />;
}
