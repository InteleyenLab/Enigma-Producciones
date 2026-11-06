import type { Metadata, Viewport } from "next";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { LangProvider } from "@/components/lang-provider";
import { MetaPixelTracker } from "@/components/site/meta-pixel-tracker";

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
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/favicon-48x48.png", sizes: "48x48", type: "image/png" },
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
      { url: "/icon.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [
      { url: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
  },
  manifest: "/site.webmanifest",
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
        {/* Google Tag (gtag.js / Google Tag Manager) */}
        <script
          async
          src="https://www.googletagmanager.com/gtm.js?id=GTM-KZ5KSJRL"
        />
        <script
          id="google-tag-init"
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
          }}
        />
        {/* End Google Tag */}

        {/* Favicons & App Icons */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />

        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

        {/* Meta Pixel Code */}
        <script
          id="meta-pixel-code"
          dangerouslySetInnerHTML={{
            __html: `!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '2371128690303585');
fbq('track', 'PageView');`,
          }}
        />
        <noscript>
          <img
            height="1"
            width="1"
            style={{ display: "none" }}
            src="https://www.facebook.com/tr?id=2371128690303585&ev=PageView&noscript=1"
            alt=""
          />
        </noscript>
        {/* End Meta Pixel Code */}
      </head>
      <body
        suppressHydrationWarning
        className="antialiased bg-background text-foreground min-h-screen flex flex-col"
      >
        {/* Google Tag Manager (noscript fallback) */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-KZ5KSJRL"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>
        {/* End Google Tag Manager (noscript) */}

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
        <LangProvider>
          <MetaPixelTracker />
          {children}
        </LangProvider>
        <Toaster />
      </body>
    </html>
  );
}
