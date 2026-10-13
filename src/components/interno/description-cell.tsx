"use client";

// Celda de descripción para las tablas de la cotización (v5 — el texto completo
// se despliega DENTRO del PDF, en su propio cuadro, por capas OCG):
// · En pantalla la descripción ocupa UNA línea (recortada con «…») y el botón
//   «mostrar más...» queda en la misma línea; al pulsar se despliega el texto
//   completo con «mostrar menos» para volver (igual que siempre).
// · En el PDF interactivo (variante «layers») la celda RESERVA el alto del
//   texto completo: el párrafo entero se imprime invisible (solo dimensiona la
//   fila) y encima, en absoluto, la línea recortada con «mostrar más...». El
//   post-proceso (scripts/expand_pdf.py) convierte ese «mostrar más...» en una
//   acción SetOCGState que ACTIVA la capa oculta con el texto completo dentro
//   de su propio cuadro — sin enlaces, sin saltos, sin salir de la tabla.
// · En la variante «full» el PDF sale con el texto completo visible (universal:
//   legible en cualquier visor sin hacer clic).

import { useCallback, useEffect, useRef, useState } from "react";

const btnCls =
  "shrink-0 cursor-pointer border-0 bg-transparent p-0 text-[9px] font-semibold lowercase tracking-wide text-[#52525b] underline underline-offset-2 print:hidden whitespace-nowrap";

// Enlace impreso (solo PDF interactivo): existe para que Chromium genere una
// anotación de enlace sobre «mostrar más...», que el post-proceso convierte en
// el interruptor de la capa OCG de su fila.
const linkCls =
  "hidden shrink-0 border-0 bg-transparent p-0 text-[9px] font-semibold lowercase tracking-wide text-[#52525b] underline underline-offset-2 whitespace-nowrap print:inline";

export type SheetVariant = "layers" | "full";

export function DescriptionCell({
  text,
  className = "",
  rowId,
  variant = "layers",
}: {
  text: string;
  className?: string;
  /** Id estable de la fila (ej. «d-3»): lo usa el post-proceso de capas OCG. */
  rowId?: string;
  variant?: SheetVariant;
}) {
  const [open, setOpen] = useState(false);
  const [overflow, setOverflowState] = useState(false);
  const ref = useRef<HTMLParagraphElement>(null);

  const check = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    if (open) {
      // Expandido: conservamos el botón «mostrar menos» siempre visible.
      setOverflowState(true);
      return;
    }
    // Una sola línea: el desborde se mide en horizontal (scrollWidth).
    setOverflowState(el.scrollWidth - el.clientWidth > 2);
  }, [open]);

  useEffect(() => {
    // medición dentro de rAF (después del pintado; evita setState síncrono en el efecto)
    const raf = requestAnimationFrame(check);
    // vuelve a medir cuando terminan de cargar las fuentes
    if (typeof document !== "undefined" && (document as Document & { fonts?: FontFaceSet }).fonts) {
      (document as Document & { fonts: FontFaceSet }).fonts.ready.then(check).catch(() => {});
    }
    window.addEventListener("resize", check);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", check);
    };
  }, [check, text]);

  if (!text) return <span className="italic opacity-50">—</span>;

  const layers = variant === "layers";

  return (
    <div className={`relative ${className}`} id={rowId} data-row={layers ? rowId : undefined} data-full={text}>
      {/* PDF interactivo: el texto completo (invisible) RESERVA el alto de la
          celda para que la capa expandida quepa en su propio cuadro. El
          padding inferior extra deja sitio a «mostrar menos...» cuando el
          texto llena toda la reserva. */}
      {layers && (
        <p aria-hidden className="hidden print:block print:invisible print:pb-[14px]">
          {text}
        </p>
      )}

      {/* Línea visible: en pantalla es el flujo normal; en el PDF interactivo
          se superpone arriba de la celda (data-line lo marca para el
          post-proceso, que cubre esta línea al activar la capa). */}
      <div
        data-line={layers ? "" : undefined}
        className={`flex items-baseline gap-1.5 ${layers ? "print:absolute print:inset-x-0 print:top-0" : ""}`}
      >
        <p
          ref={ref}
          className={`min-w-0 flex-1 ${
            variant === "full"
              ? "print:whitespace-normal print:overflow-visible print:text-clip"
              : "print:truncate"
          } ${open ? "" : "truncate"}`}
        >
          {text}
        </p>
        {!open && overflow && (
          <button type="button" onClick={() => setOpen(true)} className={btnCls} aria-expanded={false}>
            mostrar más...
          </button>
        )}
        {layers && overflow && rowId && (
          <a href={`#det-${rowId}`} className={linkCls} aria-label="Desplegar la descripción completa">
            mostrar más...
          </a>
        )}
      </div>

      {open && overflow && (
        <button type="button" onClick={() => setOpen(false)} className={btnCls + " mt-0.5"} aria-expanded={true}>
          mostrar menos
        </button>
      )}
    </div>
  );
}
