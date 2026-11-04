"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, Suspense } from "react";
import { pageview } from "@/lib/meta-pixel";

function MetaPixelTrackerInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const isFirstRender = useRef(true);

  useEffect(() => {
    // Evita duplicar el PageView del render inicial que ya ejecuta el script base en <head>
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    // No rastrear el panel administrativo interno ni cotizaciones tokenizadas privadas
    if (pathname.startsWith("/interno") || pathname.startsWith("/cotizacion/")) {
      return;
    }

    pageview();
  }, [pathname, searchParams]);

  return null;
}

export function MetaPixelTracker() {
  return (
    <Suspense fallback={null}>
      <MetaPixelTrackerInner />
    </Suspense>
  );
}

