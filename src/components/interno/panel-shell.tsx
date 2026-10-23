"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { InternalSidebar } from "./internal-sidebar";
import { InternalTopbar } from "./internal-topbar";

interface SidebarContextType {
  collapsed: boolean;
  setCollapsed: (c: boolean) => void;
  toggleCollapsed: () => void;
}

const SidebarContext = createContext<SidebarContextType>({
  collapsed: false,
  setCollapsed: () => {},
  toggleCollapsed: () => {},
});

export function useSidebar() {
  return useContext(SidebarContext);
}

export function PanelShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("enigma-sidebar-collapsed");
      if (saved === "true") setCollapsed(true);
    } catch {}
  }, []);

  const toggleCollapsed = () => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("enigma-sidebar-collapsed", String(next));
      } catch {}
      return next;
    });
  };

  // NUNCA envolver la hoja de impresión del PDF (/interno/cotizaciones/[id]/pdf)
  // para conservar exactamente el tamaño Oficio (216x356mm) y estilos de impresión
  if (pathname?.includes("/pdf")) {
    return <>{children}</>;
  }

  return (
    <SidebarContext.Provider value={{ collapsed, setCollapsed, toggleCollapsed }}>
      <div className="min-h-screen flex w-full bg-[var(--surface-bg)] text-[var(--text-main)] font-sans antialiased">
        <InternalSidebar />
        <div
          className={`flex-1 flex flex-col min-w-0 transition-all duration-200 ${
            collapsed ? "lg:pl-[72px]" : "lg:pl-[240px]"
          }`}
        >
          <InternalTopbar />
          <div className="flex-1 flex flex-col min-w-0">
            {children}
          </div>
        </div>
      </div>
    </SidebarContext.Provider>
  );
}
