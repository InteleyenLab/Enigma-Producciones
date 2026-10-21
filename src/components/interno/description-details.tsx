"use client";

// Bloque «Detalle de las descripciones» (pie de la hoja de cotización):
// · Las descripciones largas viven aquí COMPLETAS, una entrada por ítem.
// · El «mostrar más...» impreso de cada fila es un SALTO INTERNO del PDF a su
//   entrada (href="#det-<fila>") — funciona en todos los visores, incluida la
//   vista previa de WhatsApp — y cada entrada tiene «volver» a su fila.
// · El bloque solo se muestra si al menos una descripción quedó recortada en
//   su fila: las celdas (DescriptionCell) reportan su desborde por contexto.

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";
import type { QuoteItem } from "@/lib/quote";

type OverflowMap = Record<string, boolean>;

interface OverflowRegistry {
  map: OverflowMap;
  setOverflow: (rowId: string, overflows: boolean) => void;
}

const DefaultValue: OverflowRegistry = { map: {}, setOverflow: () => {} };

export const DescriptionOverflowContext = createContext<OverflowRegistry>(DefaultValue);

export function DescriptionOverflowProvider({ children }: { children: React.ReactNode }) {
  const [map, setMap] = useState<OverflowMap>({});
  const setOverflow = useCallback((rowId: string, overflows: boolean) => {
    setMap((prev) => (prev[rowId] === overflows ? prev : { ...prev, [rowId]: overflows }));
  }, []);
  const value = useMemo(() => ({ map, setOverflow }), [map, setOverflow]);
  return (
    <DescriptionOverflowContext.Provider value={value}>{children}</DescriptionOverflowContext.Provider>
  );
}

/** Entrada completa de cada descripción recortada. Solo imprime si hay recortes. */
export function DescriptionDetailsBlock({
  items,
  idPrefix,
  title,
}: {
  items: QuoteItem[];
  idPrefix: string;
  title: string;
}) {
  const { map } = useContext(DescriptionOverflowContext);

  const entries = items
    .map((it, i) => ({ it, rowId: `${idPrefix}-${i}` }))
    .filter((e) => e.it.description.trim() !== "" && map[e.rowId] === true);

  if (entries.length === 0) return null;

  return (
    <div className="relative mt-[6mm]">
      <p
        className="mb-1.5 text-[9px] font-bold uppercase tracking-[0.24em] text-[#374151]"
        style={{ fontFamily: "var(--font-pop), sans-serif" }}
      >
        {title}
      </p>
      <ul className="space-y-2">
        {entries.map(({ it, rowId }) => (
          <li key={rowId} id={`det-${rowId}`} className="flex gap-2 text-[9.5px] leading-relaxed text-[#333]">
            <span className="mt-[4px] h-[5px] w-[5px] shrink-0 rotate-45 bg-[#4b5563]" aria-hidden />
            <span>
              <span className="font-semibold text-[#0b0a08]">{it.itemName || "Ítem"}: </span>
              {it.description}
              <a
                href={`#${rowId}`}
                className="ml-1.5 whitespace-nowrap border-0 bg-transparent p-0 text-[8.5px] font-semibold lowercase tracking-wide text-[#4b5563] underline underline-offset-2"
              >
                volver
              </a>
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
