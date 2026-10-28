import type { Metadata } from "next";
import { CotizadorContent } from "@/components/site/cotizador-content";

export const metadata: Metadata = {
  title: "Cotizador Interactivo de Eventos 2026 | Presupuesto Inmediato",
  description:
    "Calcula y personaliza en 5 pasos la cotización técnica para tu boda, graduación, XV años o evento corporativo en Cartagena de Indias con ENIGMA Producciones.",
  alternates: {
    canonical: "/cotizador",
  },
  openGraph: {
    title: "Cotizador Interactivo de Eventos 2026 | ENIGMA Producciones",
    description:
      "Calcula de forma transparente e inmediata los requerimientos técnicos de tu evento en Cartagena.",
    url: "https://enigmaproducciones.com/cotizador",
    images: ["/images/gallery/portafolio_p3_0.jpg"],
  },
};

export default function CotizadorPage() {
  return <CotizadorContent />;
}
