import type { Metadata } from "next";
import { Inter, Poppins } from "next/font/google";

// Versión interactiva para clientes (/cotizacion/<token>): misma tipografía del
// PDF (Poppins + Inter) para que se vea idéntica a la hoja de cotización.
const poppins = Poppins({
  variable: "--font-pop",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  variable: "--font-int",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function CotizacionLayout({ children }: { children: React.ReactNode }) {
  return <div className={`${poppins.variable} ${inter.variable} min-h-screen`}>{children}</div>;
}
