import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { LangProvider } from "@/components/lang-provider";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://enigmaproducciones.com"),
  alternates: {
    canonical: "./",
  },
  title: {
    default: "ENIGMA Producciones | Eventos inolvidables en Cartagena",
    template: "%s | ENIGMA Producciones",
  },
  description:
    "Producción y servicios de eventos sociales en Cartagena, Colombia: sonido profesional, iluminación, DJs, efectos especiales, pantallas LED y estructuras certificadas. Bodas, XV Años, grados y eventos corporativos.",
  keywords:
    "producción de eventos Cartagena, sonido profesional, iluminación eventos, bodas Cartagena, XV años Cartagena, grados Cartagena, quinceañeras Cartagena, eventos corporativos, ENIGMA Producciones, event production Cartagena Colombia",
  icons: {
    icon: "/images/logo-e.png",
  },
  openGraph: {
    title: "ENIGMA Producciones | Eventos inolvidables en Cartagena",
    description:
      "Sonido profesional, iluminación, DJs, efectos especiales y pantallas LED para bodas, XV Años, grados y eventos corporativos en Cartagena.",
    url: "https://enigmaproducciones.com",
    siteName: "ENIGMA Producciones",
    type: "website",
    locale: "es_CO",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0a08",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className="dark" style={{ colorScheme: "dark" }} suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      </head>
      <body
        suppressHydrationWarning
        className="antialiased bg-background text-foreground min-h-screen flex flex-col"
      >
        <script
          id="enigma-theme-script"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var d=document.documentElement;d.classList.remove("light");d.classList.add("dark");d.style.colorScheme="dark";localStorage.setItem("enigma-theme","dark");}catch(e){}})();`,
          }}
        />
        {/* Datos Estructurados Schema.org (JSON-LD) para Google, Gemini, ChatGPT y Claude */}
        <script
          id="enigma-schema-org"
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "LocalBusiness",
              name: "ENIGMA Producciones",
              alternateName: "ENIGMA Producciones Cartagena",
              description:
                "Empresa líder en producción técnica de eventos, sonido profesional, iluminación arquitectónica, pantallas LED y estructuras para bodas y eventos corporativos en Cartagena de Indias, Colombia.",
              url: "https://www.enigmaproducciones.com",
              logo: "https://www.enigmaproducciones.com/images/logo-e.png",
              image: "https://www.enigmaproducciones.com/images/logo-e.png",
              telephone: ["+573205351642", "+573058783187"],
              email: "contacto@enigmaproducciones.com",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Cartagena de Indias",
                addressRegion: "Bolívar",
                addressCountry: "CO",
              },
              geo: {
                "@type": "GeoCoordinates",
                latitude: 10.3997,
                longitude: -75.5144,
              },
              areaServed: [
                { "@type": "City", name: "Cartagena de Indias" },
                { "@type": "AdministrativeArea", name: "Barú" },
                { "@type": "AdministrativeArea", name: "Islas del Rosario" },
                { "@type": "City", name: "Barranquilla" },
              ],
              priceRange: "$$$",
              openingHoursSpecification: [
                {
                  "@type": "OpeningHoursSpecification",
                  dayOfWeek: [
                    "Monday",
                    "Tuesday",
                    "Wednesday",
                    "Thursday",
                    "Friday",
                    "Saturday",
                    "Sunday",
                  ],
                  opens: "08:00",
                  closes: "20:00",
                },
              ],
              hasOfferCatalog: {
                "@type": "OfferCatalog",
                name: "Servicios Técnicos para Eventos",
                itemListElement: [
                  {
                    "@type": "Offer",
                    itemOffered: {
                      "@type": "Service",
                      name: "Sonido Profesional Line Array",
                      description: "Sistemas acústicos de alta fidelidad para conciertos, bodas y congresos.",
                    },
                  },
                  {
                    "@type": "Offer",
                    itemOffered: {
                      "@type": "Service",
                      name: "Iluminación Robótica & Arquitectónica",
                      description: "Cabezas móviles Beam, bañado de fachadas coloniales y diseño lumínico para bodas.",
                    },
                  },
                  {
                    "@type": "Offer",
                    itemOffered: {
                      "@type": "Service",
                      name: "Pantallas LED de Alta Resolución",
                      description: "Pantallas modulares P2.9 y P3.9 para proyección visual y eventos corporativos.",
                    },
                  },
                  {
                    "@type": "Offer",
                    itemOffered: {
                      "@type": "Service",
                      name: "Tarimas, Techos & Estructuras Truss",
                      description: "Montajes aéreos certificados y tarimas modulares sobre cualquier superficie.",
                    },
                  },
                ],
              },
            }),
          }}
        />
        <LangProvider>{children}</LangProvider>
        <Toaster />
      </body>
    </html>
  );
}
