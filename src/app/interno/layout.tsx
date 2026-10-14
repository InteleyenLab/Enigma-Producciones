import type { Metadata } from "next";
import Image from "next/image";

// App interna PRIVADA: sin indexación en buscadores.
export const metadata: Metadata = {
  title: "ENIGMA · App interna",
  robots: { index: false, follow: false, nocache: true },
};

import { InternoThemeProvider } from "@/components/interno/interno-theme-provider";

export default function InternoLayout({ children }: { children: React.ReactNode }) {
  return (
    <InternoThemeProvider>
      {children}
      <footer className="mt-auto border-t border-[var(--border-subtle)] py-4 text-center text-[11px] tracking-wide text-[var(--text-muted)] print:hidden">
        <span className="inline-flex items-center gap-2">
          <Image src="/images/logo-e.png" alt="" width={16} height={16} className="opacity-70" />
          ENIGMA Producciones · Cotizador Comercial
        </span>
      </footer>
    </InternoThemeProvider>
  );
}
