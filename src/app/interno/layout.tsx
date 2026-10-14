import type { Metadata } from "next";
import Image from "next/image";

// App interna PRIVADA: sin indexación en buscadores.
export const metadata: Metadata = {
  title: "ENIGMA · App interna",
  robots: { index: false, follow: false, nocache: true },
};

export default function InternoLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col bg-[#0b0a08] text-[#f4efe4] [--gold:#c9a227] [--gold-light:#e3c25b] [--card:#16130e] [--line:rgba(201,162,39,0.22)]">
      {children}
      <footer className="mt-auto border-t border-[var(--line)] py-4 text-center text-[11px] tracking-wide text-[#f4efe4]/40 print:hidden">
        <span className="inline-flex items-center gap-2">
          <Image src="/images/logo-e.png" alt="" width={16} height={16} className="opacity-60" />
          App interna de ENIGMA Producciones · Acceso restringido
        </span>
      </footer>
    </div>
  );
}
