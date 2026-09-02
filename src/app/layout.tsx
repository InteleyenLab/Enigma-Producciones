import type { Metadata, Viewport } from "next";
import { Playfair_Display, Jost } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { LangProvider } from "@/components/lang-provider";

const display = Playfair_Display({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
  style: ["normal", "italic"],
});

const body = Jost({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "ENIGMA Producciones | Eventos inolvidables en Cartagena",
  description:
    "Producción y servicios de eventos sociales en Cartagena, Colombia: sonido profesional, iluminación, DJs, efectos especiales, pantallas LED y estructuras certificadas. Bodas, XV Años, grados y eventos corporativos.",
  keywords: [
    "producción de eventos Cartagena",
    "sonido profesional",
    "iluminación eventos",
    "bodas Cartagena",
    "XV años Cartagena",
    "grados Cartagena",
    "quinceañeras Cartagena",
    "eventos corporativos",
    "ENIGMA Producciones",
    "event production Cartagena Colombia",
  ],
  icons: {
    icon: "/images/logo-e.png",
  },
  openGraph: {
    title: "ENIGMA Producciones | Eventos inolvidables en Cartagena",
    description:
      "Sonido profesional, iluminación, DJs, efectos especiales y pantallas LED para bodas, XV Años, grados y eventos corporativos en Cartagena.",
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
    <html lang="es" suppressHydrationWarning>
      {/* suppressHydrationWarning en html y body: evita falsos positivos de
          hidratación causados por extensiones del navegador del visitante
          (traductores, modo oscuro, gestores de contraseñas) que alteran el
          HTML antes de que React hidrate. */}
      <body
        suppressHydrationWarning
        className={`${display.variable} ${body.variable} antialiased bg-background text-foreground min-h-screen flex flex-col`}
      >
        {/* Aplica el tema guardado ANTES del primer pintado (evita parpadeo) */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem("enigma-theme");var l=t==="light";var d=document.documentElement;d.classList.remove("light","dark");d.classList.add(l?"light":"dark");d.style.colorScheme=l?"light":"dark"}catch(e){}})();`,
          }}
        />
        <LangProvider>{children}</LangProvider>
        <Toaster />
      </body>
    </html>
  );
}
