import type { Metadata } from "next";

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
      <footer className="mt-auto border-t border-[var(--border-subtle)] py-4 text-center text-[11px] font-medium tracking-wide text-[var(--text-muted)] print:hidden">
        <span>ENIGMA Producciones · Workspace de Gestión</span>
      </footer>
    </InternoThemeProvider>
  );
}
