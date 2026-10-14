// Tabla de la propuesta compartida por el PDF (/interno/panel/[id]/pdf) y la
// versión interactiva del cliente (/cotizacion/<token>): categorías como filas
// horizontales centradas + columnas Cant. · Ítem · Descripción · Valor
// unitario · Subtotal. Se usa para la propuesta principal Y para los
// adicionales sugeridos.

import { Fragment } from "react";
import { DescriptionCell, type SheetVariant } from "./description-cell";
import { categoryLabel, cop, rowSubtotal, type QuoteItem } from "@/lib/quote";

/** Agrupa los ítems por categoría (orden de primera aparición) para pintar
 *  cada categoría como una FILA HORIZONTAL que atraviesa la tabla. */
function groupByCategory(items: QuoteItem[]) {
  const groups: { key: string; items: QuoteItem[] }[] = [];
  const index = new Map<string, number>();
  for (const it of items) {
    const key = it.categoryKey || "";
    const at = index.get(key);
    if (at !== undefined) {
      groups[at].items.push(it);
    } else {
      index.set(key, groups.length);
      groups.push({ key, items: [it] });
    }
  }
  return groups;
}

const th =
  "bg-[#0b0a08] px-2.5 py-2.5 text-left text-[8.5px] font-semibold uppercase tracking-[0.18em] text-white";
const td =
  "border-b border-white px-2.5 py-[7px] align-top text-[10px] leading-snug text-[#222]";
const tdNum = `${td} text-right tabular-nums`;

export function ProposalTable({
  items,
  emptyLabel,
  idPrefix,
  variant = "layers",
}: {
  items: QuoteItem[];
  emptyLabel: string;
  /** Prefijo para los ids estables de fila (ej. «d» → d-0, d-1…): anclas de
   *  los saltos «mostrar más...» / «volver» dentro del PDF. */
  idPrefix?: string;
  /** Modo de impresión del PDF: «layers» (expansión en el propio cuadro) o
   *  «full» (texto completo siempre visible). */
  variant?: SheetVariant;
}) {
  const groups = groupByCategory(items);
  // Los grupos conservan el orden original, así que cada ítem mantiene su
  // índice plano dentro de `items` → id estable para el ancla del PDF.
  const flatIndex = new Map<QuoteItem, number>(items.map((it, i) => [it, i]));
  return (
    <table className="w-full table-fixed border-collapse">
      <thead>
        <tr>
          {/* Cant. — columna angosta (encabezado abreviado, sin mayúsculas fijas) */}
          <th className="w-[11mm] bg-[#0b0a08] px-1.5 py-2.5 text-center text-[8.5px] font-semibold tracking-[0.06em] text-white">
            Cant.
          </th>
          <th className={`${th} w-[40mm]`}>Ítem</th>
          <th className={th}>Descripción</th>
          <th className={`${th} w-[26mm] text-right`}>Valor unitario</th>
          <th className={`${th} w-[28mm] text-right`}>Subtotal</th>
        </tr>
      </thead>
      <tbody>
        {groups.map((g, gi) => (
          <Fragment key={`grp-${g.key || "otros"}-${gi}`}>
            {/* Fila horizontal de categoría — título centrado en la mitad de la tabla */}
            <tr>
              <td
                colSpan={5}
                className="border-b border-white bg-[#e5e5e5] px-2.5 py-[6px] text-center text-[9px] font-bold uppercase tracking-[0.16em] text-[#3f3f3f]"
                style={{ fontFamily: "var(--font-pop), sans-serif" }}
              >
                {g.key ? categoryLabel(g.key) : "Otros"}
              </td>
            </tr>
            {g.items.map((it, i) => (
              <tr key={`${g.key}-${i}`} className={i % 2 ? "bg-white" : "bg-[#f5f5f5]"}>
                <td className={`${tdNum} text-center font-medium`}>{it.qty}</td>
                <td className={`${td} font-semibold text-[#111]`}>{it.itemName || "—"}</td>
                <td className={td}>
                  <DescriptionCell
                    text={it.description}
                    rowId={idPrefix ? `${idPrefix}-${flatIndex.get(it)}` : undefined}
                    variant={variant}
                  />
                </td>
                <td className={tdNum}>{cop(it.unitPrice)}</td>
                <td className={`${tdNum} font-semibold text-[#111]`}>{cop(rowSubtotal(it))}</td>
              </tr>
            ))}
          </Fragment>
        ))}
        {items.length === 0 && (
          <tr>
            <td colSpan={5} className={`${td} bg-[#f5f5f5] text-center italic text-[#999]`}>
              {emptyLabel}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
