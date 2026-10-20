// Tabla específica para los adicionales sugeridos con columnas de Valor unitario, IVA (19%) y Total (con IVA incluido).
import { Fragment } from "react";
import { DescriptionCell, type SheetVariant } from "./description-cell";
import { categoryLabel, cop, extraRowCalculations, type QuoteItem } from "@/lib/quote";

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
  "bg-[#0b0a08] px-2.5 py-2.5 text-left text-[8px] font-semibold uppercase tracking-[0.16em] text-white";
const td =
  "border-b border-white px-2.5 py-[7px] align-top text-[10px] leading-snug text-[#222]";
const tdNum = `${td} text-right tabular-nums`;

export function ExtrasTable({
  items,
  emptyLabel,
  idPrefix,
  variant = "layers",
  ivaRate = 19,
}: {
  items: QuoteItem[];
  emptyLabel: string;
  idPrefix?: string;
  variant?: SheetVariant;
  ivaRate?: number;
}) {
  const groups = groupByCategory(items);
  const flatIndex = new Map<QuoteItem, number>(items.map((it, i) => [it, i]));

  return (
    <table className="w-full table-fixed border-collapse">
      <thead>
        <tr>
          <th className="w-[10mm] bg-[#0b0a08] px-1 py-2.5 text-center text-[8px] font-semibold tracking-[0.06em] text-white">
            Cant.
          </th>
          <th className={`${th} w-[34mm]`}>Ítem</th>
          <th className={th}>Descripción</th>
          <th className={`${th} w-[22mm] text-right`}>V. Unitario</th>
          <th className={`${th} w-[18mm] text-right`}>IVA (19%)</th>
          <th className={`${th} w-[24mm] text-right`}>Total</th>
        </tr>
      </thead>
      <tbody>
        {groups.map((g, gi) => (
          <Fragment key={`ext-grp-${g.key || "otros"}-${gi}`}>
            <tr>
              <td
                colSpan={6}
                className="border-b border-white bg-[#e5e5e5] px-2.5 py-[6px] text-center text-[9px] font-bold uppercase tracking-[0.16em] text-[#3f3f3f]"
                style={{ fontFamily: "var(--font-pop), sans-serif" }}
              >
                {g.key ? categoryLabel(g.key) : "Otros adicionales"}
              </td>
            </tr>
            {g.items.map((it, i) => {
              const calc = extraRowCalculations(it, ivaRate);
              return (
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
                  <td className={tdNum}>{cop(calc.unitPrice)}</td>
                  <td className={tdNum}>{cop(calc.rowIva)}</td>
                  <td className={`${tdNum} font-semibold text-[#111]`}>{cop(calc.rowTotal)}</td>
                </tr>
              );
            })}
          </Fragment>
        ))}
        {items.length === 0 && (
          <tr>
            <td colSpan={6} className={`${td} bg-[#f5f5f5] text-center italic text-[#999]`}>
              {emptyLabel}
            </td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
