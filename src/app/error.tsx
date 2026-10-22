"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Route error:", error);
  }, [error]);

  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-[#0b0a08] text-[#f4efe4] px-4 text-center">
      <div className="max-w-md space-y-4">
        <h2 className="font-display text-2xl font-bold text-[#c9a227]">
          Ocurrió un error en la aplicación
        </h2>
        <p className="text-sm text-[#a89c82]">
          {error?.message || "Ha ocurrido un problema al cargar esta página."}
        </p>
        <button
          type="button"
          onClick={() => reset()}
          className="rounded-xl bg-[#c9a227] hover:bg-[#8f7117] text-[#0b0a08] font-bold px-6 py-2.5 text-sm transition cursor-pointer"
        >
          Reintentar
        </button>
      </div>
    </main>
  );
}
