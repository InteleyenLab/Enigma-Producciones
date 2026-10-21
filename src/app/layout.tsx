import type { Metadata, Viewport } from "next";
import { Outfit, Plus_Jakarta_Sans, Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { LangProvider } from "@/components/lang-provider";

const display = Outfit({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800", "900"],
});

const body = Plus_Jakarta_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ENIGMA Producciones | Eventos inolvidables en Cartagena",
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
      {/* suppressHydrationWarning en html y body: evita falsos positivos de
          hidratación causados por extensiones del navegador del visitante
          (traductores, modo oscuro, gestores de contraseñas) que alteran el
          HTML antes de que React hidrate. */}
      <body
        suppressHydrationWarning
        className={`${display.variable} ${body.variable} ${inter.variable} antialiased bg-background text-foreground min-h-screen flex flex-col`}
      >
        {/* Modo oscuro permanente para ENIGMA Producciones */}
        <script
          id="enigma-theme-script"
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var d=document.documentElement;d.classList.remove("light");d.classList.add("dark");d.style.colorScheme="dark";localStorage.setItem("enigma-theme","dark");}catch(e){}})();`,
          }}
        />
        <LangProvider>{children}</LangProvider>
        <Toaster />
      </body>
    </html>
  );
}
