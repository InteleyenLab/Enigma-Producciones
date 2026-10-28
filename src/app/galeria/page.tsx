import type { Metadata } from "next";
import { GaleriaContent } from "@/components/site/galeria-content";

export const metadata: Metadata = {
  title: "Galería de Eventos y Montajes Reales en Cartagena",
  description:
    "Explora la galería de montajes reales de ENIGMA Producciones en Cartagena: bodas en baluartes coloniales, eventos corporativos, graduaciones y XV años con sonido profesional, iluminación y pantallas LED.",
  alternates: {
    canonical: "/galeria",
  },
  openGraph: {
    title: "Galería de Eventos y Montajes Reales en Cartagena | ENIGMA",
    description:
      "Fotografías y fichas técnicas de eventos reales producidos en Cartagena de Indias por ENIGMA Producciones.",
    url: "https://enigmaproducciones.com/galeria",
    images: ["/images/gallery/portafolio_p1_0.jpg"],
  },
};

export default function GaleriaPage() {
  return <GaleriaContent />;
}
