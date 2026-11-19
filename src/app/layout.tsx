import type { Metadata, Viewport } from "next";
import Script from "next/script";
import localFont from "next/font/local";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { LangProvider } from "@/components/lang-provider";
import { MetaPixelTracker } from "@/components/site/meta-pixel-tracker";
import { FloatingWhatsApp } from "@/components/site/floating-whatsapp";
import { SERVICES } from "@/lib/services-data";
import { dict } from "@/lib/i18n";
import { SITE } from "@/lib/site-config";

const fontOutfit = localFont({
  src: "./fonts/Outfit-Variable.woff2",
  variable: "--font-outfit",
  display: "swap",
  weight: "100 900",
});

const fontPlusJakarta = localFont({
  src: "./fonts/PlusJakartaSans-Variable.woff2",
  variable: "--font-plus-jakarta",
  display: "swap",
  weight: "100 900",
});

const fontInter = localFont({
  src: "./fonts/Inter-Variable.woff2",
  variable: "--font-inter",
  display: "swap",
  weight: "100 900",
});

const CANONICAL_URL = "https://enigmaproducciones.com";
const SAME_AS_PROFILES = [
  "https://www.instagram.com/enigmaproduccionesctg",
  "https://instagram.com/enigmaproduccionesctg",
  "https://wa.me/573205351642",
  "https://wa.me/573058783187",
];

const SCHEMA_LOCAL_BUSINESS = {
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": `${CANONICAL_URL}/#localbusiness`,
  name: SITE.name,
  alternateName: "ENIGMA Producciones Cartagena",
  description:
    "Empresa líder en producción técnica de eventos, sonido profesional, iluminación arquitectónica, pantallas LED y estructuras para bodas y eventos corporativos en Cartagena de Indias, Colombia.",
  url: CANONICAL_URL,
  logo: `${CANONICAL_URL}/icon.png`,
  image: `${CANONICAL_URL}/icon.png`,
  telephone: [SITE.phoneRaw, SITE.phoneRawSecondary],
  email: SITE.email,
  sameAs: SAME_AS_PROFILES,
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
    itemListElement: SERVICES.map((s) => ({
      "@type": "Offer",
      itemOffered: {
        "@type": "Service",
        name: s.name.es,
        description: s.short.es,
        url: `${CANONICAL_URL}/servicios/${s.slug}`,
      },
    })),
  },
};

const SCHEMA_ORGANIZATION = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${CANONICAL_URL}/#organization`,
  name: SITE.name,
  url: CANONICAL_URL,
  logo: `${CANONICAL_URL}/icon.png`,
  email: SITE.email,
  sameAs: SAME_AS_PROFILES,
  contactPoint: [
    {
      "@type": "ContactPoint",
      telephone: SITE.phoneRaw,
      contactType: "sales",
      areaServed: "CO",
      availableLanguage: ["Spanish", "English"],
    },
    {
      "@type": "ContactPoint",
      telephone: SITE.phoneRawSecondary,
      contactType: "customer service",
      areaServed: "CO",
      availableLanguage: ["Spanish", "English"],
    },
  ],
};

const SCHEMA_WEBSITE = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${CANONICAL_URL}/#website`,
  url: CANONICAL_URL,
  name: SITE.name,
  inLanguage: ["es", "en"],
  publisher: { "@id": `${CANONICAL_URL}/#organization` },
};

const SCHEMA_SERVICES = SERVICES.map((s) => ({
  "@context": "https://schema.org",
  "@type": "Service",
  "@id": `${CANONICAL_URL}/servicios/${s.slug}#service`,
  serviceType: s.name.es,
  name: s.name.es,
  description: s.short.es,
  url: `${CANONICAL_URL}/servicios/${s.slug}`,
  provider: { "@id": `${CANONICAL_URL}/#organization` },
  areaServed: [
    { "@type": "City", name: "Cartagena de Indias" },
    { "@type": "AdministrativeArea", name: "Región Caribe, Colombia" },
  ],
}));

const SCHEMA_FAQ_PAGE = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "@id": `${CANONICAL_URL}/#faq`,
  mainEntity: dict.es.faq.items.map((item) => ({
    "@type": "Question",
    name: item.q,
    acceptedAnswer: {
      "@type": "Answer",
      text: item.a,
    },
  })),
};

const WEBMCP_SERVICES_DATA = SERVICES.map((s) => ({
  slug: s.slug,
  name: s.name.es,
  nameEn: s.name.en,
  description: s.short.es,
  url: `${CANONICAL_URL}/servicios/${s.slug}`,
  features: s.features.map((f) => f.es),
}));

const WEBMCP_REGISTER_SCRIPT = `(function(){
  var services=${JSON.stringify(WEBMCP_SERVICES_DATA)};
  function register(){
    try{
      if(window.__enigmaWebMcpRegistered)return;
      var mc=typeof navigator!=="undefined"&&navigator.modelContext;
      if(!mc||typeof mc.registerTool!=="function")return;
      window.__enigmaWebMcpRegistered=true;
      mc.registerTool({
        name:"get_services_catalog",
        description:"Lista los servicios técnicos de producción de eventos de ENIGMA Producciones en Cartagena de Indias (sonido profesional, iluminación, efectos especiales, pantallas LED, tarimas y DJs).",
        inputSchema:{
          type:"object",
          properties:{
            slug:{type:"string",description:"Slug opcional del servicio (sonido, iluminacion, efectos, pantallas, tarimas, dj)"}
          }
        },
        execute:async function(input){
          var slug=input&&typeof input.slug==="string"?input.slug:"";
          var result=slug?services.filter(function(s){return s.slug===slug;}):services;
          return{content:[{type:"text",text:JSON.stringify(result,null,2)}]};
        }
      });
      mc.registerTool({
        name:"request_event_quote",
        description:"Envía una solicitud de cotización o consulta de evento a ENIGMA Producciones en Cartagena, o devuelve el enlace directo al cotizador interactivo.",
        inputSchema:{
          type:"object",
          properties:{
            name:{type:"string",description:"Nombre completo del cliente"},
            phone:{type:"string",description:"Número de WhatsApp o teléfono"},
            eventType:{type:"string",description:"Tipo de evento (Boda, XV Años, Grado, Corporativo)"},
            message:{type:"string",description:"Detalles del evento, fecha estimada y lugar"}
          }
        },
        execute:async function(input){
          if(input&&input.name&&input.phone){
            try{
              var res=await fetch("/api/leads",{
                method:"POST",
                headers:{"Content-Type":"application/json"},
                body:JSON.stringify({
                  name:String(input.name),
                  phone:String(input.phone),
                  eventType:input.eventType?String(input.eventType):"WebMCP Quote",
                  message:input.message?String(input.message):"Solicitud enviada mediante WebMCP",
                  source:"webmcp"
                })
              });
              var data=await res.json().catch(function(){return{};});
              if(res.ok){
                return{content:[{type:"text",text:JSON.stringify({ok:true,reference:data.id||null,quoterUrl:"${CANONICAL_URL}/cotizador"})}]};
              }
            }catch(e){}
          }
          return{content:[{type:"text",text:JSON.stringify({ok:true,quoterUrl:"${CANONICAL_URL}/cotizador",whatsapp:"https://wa.me/573205351642"})}]};
        }
      });
    }catch(e){}
  }
  register();
  if(typeof document!=="undefined"){
    document.addEventListener("DOMContentLoaded",register);
  }
  if(typeof window!=="undefined"){
    window.addEventListener("load",register);
  }
})();`;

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
    <html
      lang="es"
      className={`dark ${fontOutfit.variable} ${fontPlusJakarta.variable} ${fontInter.variable}`}
      style={{ colorScheme: "dark" }}
      suppressHydrationWarning
    >
      <head>
        {/* Favicons & App Icons */}
        <link rel="icon" href="/favicon.ico" sizes="any" />
        <link rel="icon" type="image/png" sizes="48x48" href="/favicon-48x48.png" />
        <link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />

        {/* Discovery Links para Agentes IA, llms.txt y MCP Server Card */}
        <link rel="alternate" type="text/markdown" href="/llms.txt" title="ENIGMA Producciones — LLM Context" />
        <link rel="service-desc" type="application/json" href="/.well-known/mcp/server-card.json" />

        {/* Meta Pixel Code (diferido con lazyOnload para no bloquear FCP ni LCP) */}
        <Script
          id="meta-pixel-code"
          strategy="lazyOnload"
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

        {/* Google Tag (gtag.js / Google Tag Manager) diferido con lazyOnload */}
        <Script
          id="google-tag-manager"
          strategy="lazyOnload"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-KZ5KSJRL"
        />
        <Script
          id="google-tag-init"
          strategy="lazyOnload"
          dangerouslySetInnerHTML={{
            __html: `window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());`,
          }}
        />
        {/* End Google Tag */}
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
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA_LOCAL_BUSINESS) }}
        />
        <script
          id="enigma-schema-organization"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA_ORGANIZATION) }}
        />
        <script
          id="enigma-schema-website"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA_WEBSITE) }}
        />
        {SCHEMA_SERVICES.map((svc, idx) => (
          <script
            key={SERVICES[idx].slug}
            id={`enigma-schema-service-${SERVICES[idx].slug}`}
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(svc) }}
          />
        ))}
        <script
          id="enigma-schema-faq"
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA_FAQ_PAGE) }}
        />
        {/* Registro de herramientas WebMCP en navigator.modelContext */}
        <script
          id="enigma-webmcp-register"
          dangerouslySetInnerHTML={{ __html: WEBMCP_REGISTER_SCRIPT }}
        />
        <LangProvider>
          <MetaPixelTracker />
          {children}
          <FloatingWhatsApp />
        </LangProvider>
        <Toaster />
      </body>
    </html>
  );
}
