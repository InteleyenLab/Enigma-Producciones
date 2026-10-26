import type { Metadata } from "next";

// Versión interactiva para clientes (/cotizacion/<token>): misma tipografía del
// PDF (Poppins + Inter con fallbacks del sistema) para que se vea idéntica a la hoja de cotización.

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function CotizacionLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      className="min-h-screen"
      style={
        {
          "--font-pop": "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
          "--font-int": "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        } as React.CSSProperties
      }
    >
      {children}
    </div>
  );
}
