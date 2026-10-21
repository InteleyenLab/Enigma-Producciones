"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  Layers,
  Maximize2,
  Minimize2,
} from "lucide-react";
import {
  cop,
  categoryLabel,
  quoteTotals,
  extrasTotals,
  extraRowCalculations,
  rowSubtotal,
  type QuoteItem,
} from "@/lib/quote";

interface QuoteCategoryAccordionProps {
  items: QuoteItem[];
  extras: QuoteItem[];
  ivaRate: number;
  terms?: string | null;
  notes?: string | null;
}

export function QuoteCategoryAccordion({
  items,
  extras,
  ivaRate,
  terms,
  notes,
}: QuoteCategoryAccordionProps) {
  // Agrupar ítems principales por categoría
  const groupedItems = items.reduce<Record<string, QuoteItem[]>>((acc, it) => {
    const cat = it.categoryKey || "otros";
    if (!acc[cat]) acc[cat] = [];
    acc[cat].push(it);
    return acc;
  }, {});

  const categoryKeys = Object.keys(groupedItems);

  // Estado de acordeones abiertos
  const [openCategories, setOpenCategories] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = { extras: true };
    categoryKeys.forEach((k) => {
      initial[k] = true;
    });
    return initial;
  });

  const [extrasOpen, setExtrasOpen] = useState(true);

  const toggleCategory = (cat: string) => {
    setOpenCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  const collapseAll = () => {
    const next: Record<string, boolean> = {};
    categoryKeys.forEach((k) => {
      next[k] = false;
    });
    setOpenCategories(next);
    setExtrasOpen(false);
  };

  const expandAll = () => {
    const next: Record<string, boolean> = {};
    categoryKeys.forEach((k) => {
      next[k] = true;
    });
    setOpenCategories(next);
    setExtrasOpen(true);
  };

  // Cálculos financieros
  const proposalTotals = quoteTotals(items, ivaRate);
  const extraTotals = extrasTotals(extras, ivaRate);
  const grandTotal = proposalTotals.total + extraTotals.total;

  // Limpiar descripciones para jamás mostrar "Stock: X" o "X disponibles"
  const cleanDescription = (desc: string) => {
    if (!desc) return "";
    return desc
      .replace(/[\(,\s]*stock[:\s]*\d+[\s\)]*/gi, "")
      .replace(/[\(,\s]*\d+\s*disponibles?[\s\)]*/gi, "")
      .trim();
  };

  return (
    <div className="space-y-4">
      {/* Barra de Controles de Acordeón */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[var(--text-muted)]" />
          <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--text-muted)]">
            Desglose Técnico & Servicios ({items.length} {items.length === 1 ? "ítem" : "ítems"})
          </h2>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={expandAll}
            className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-main)] transition cursor-pointer"
          >
            <Maximize2 className="h-3 w-3" />
            <span>Expandir todo</span>
          </button>
          <span className="text-[var(--border-subtle)]">·</span>
          <button
            type="button"
            onClick={collapseAll}
            className="inline-flex items-center gap-1 text-[var(--text-muted)] hover:text-[var(--text-main)] transition cursor-pointer"
          >
            <Minimize2 className="h-3 w-3" />
            <span>Colapsar todo</span>
          </button>
        </div>
      </div>

      {/* Tarjetas por Categoría */}
      {categoryKeys.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--card)] p-8 text-center text-sm text-[var(--text-muted)]">
          No hay ítems registrados en la propuesta técnica principal.
        </div>
      ) : (
        categoryKeys.map((catKey) => {
          const catItems = groupedItems[catKey] || [];
          const isOpen = openCategories[catKey] ?? true;
          const catSubtotal = catItems.reduce((acc, it) => acc + rowSubtotal(it), 0);
          const catLabel = categoryLabel(catKey);

          return (
            <div
              key={catKey}
              className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] shadow-2xs transition"
            >
              {/* Encabezado del Acordeón */}
              <button
                type="button"
                onClick={() => toggleCategory(catKey)}
                className="flex w-full items-center justify-between bg-[var(--surface-bg)] px-5 py-3.5 text-left transition hover:bg-[var(--card-hover)] cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {isOpen ? (
                    <ChevronDown className="h-4 w-4 text-[var(--text-main)] shrink-0" />
                  ) : (
                    <ChevronRight className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
                  )}
                  <div className="min-w-0">
                    <span className="font-display text-sm font-bold text-[var(--text-main)] truncate">
                      {catLabel}
                    </span>
                    <span className="ml-2 text-xs text-[var(--text-muted)]">
                      ({catItems.length} {catItems.length === 1 ? "equipo" : "equipos"})
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 font-mono text-xs">
                  <span className="text-[var(--text-muted)] hidden sm:inline">Subtotal:</span>
                  <span className="font-bold text-[var(--text-main)] tabular-nums">
                    ${cop(catSubtotal)} COP
                  </span>
                </div>
              </button>

              {/* Contenido de la Tabla de la Categoría */}
              {isOpen && (
                <div className="border-t border-[var(--border-subtle)] overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-[var(--border-subtle)] bg-[var(--card)] text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                        <th className="px-5 py-2.5">Ítem / Equipo</th>
                        <th className="px-4 py-2.5">Descripción Técnica</th>
                        <th className="px-4 py-2.5 text-center">Cant.</th>
                        <th className="px-4 py-2.5 text-right">V. Unitario</th>
                        <th className="px-5 py-2.5 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-subtle)] font-sans">
                      {catItems.map((item, idx) => {
                        const sub = rowSubtotal(item);
                        return (
                          <tr
                            key={`${catKey}-${idx}`}
                            className="hover:bg-[var(--card-hover)] transition-colors"
                          >
                            <td className="px-5 py-3 font-semibold text-[var(--text-main)] align-top whitespace-nowrap">
                              {item.itemName}
                            </td>
                            <td className="px-4 py-3 text-[var(--text-muted)] align-top max-w-md">
                              {cleanDescription(item.description) || "—"}
                            </td>
                            <td className="px-4 py-3 text-center font-mono font-medium text-[var(--text-main)] align-top">
                              {item.qty}
                            </td>
                            <td className="px-4 py-3 text-right font-mono tabular-nums text-[var(--text-muted)] align-top whitespace-nowrap">
                              ${cop(item.unitPrice)}
                            </td>
                            <td className="px-5 py-3 text-right font-mono font-bold tabular-nums text-[var(--text-main)] align-top whitespace-nowrap">
                              ${cop(sub)}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })
      )}

      {/* ─── Acordeón de Adicionales Sugeridos (con IVA 19% Estricto) ─── */}
      <div className="overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] shadow-2xs">
        <button
          type="button"
          onClick={() => setExtrasOpen(!extrasOpen)}
          className="flex w-full items-center justify-between bg-[var(--surface-bg)] px-5 py-3.5 text-left transition hover:bg-[var(--card-hover)] cursor-pointer"
        >
          <div className="flex items-center gap-3 min-w-0">
            {extrasOpen ? (
              <ChevronDown className="h-4 w-4 text-[var(--text-main)] shrink-0" />
            ) : (
              <ChevronRight className="h-4 w-4 text-[var(--text-muted)] shrink-0" />
            )}
            <div className="min-w-0">
              <span className="font-display text-sm font-bold text-[var(--text-main)]">
                Adicionales Sugeridos
              </span>
              <span className="ml-2 text-xs font-semibold text-[var(--text-main)] bg-[var(--card)] px-2 py-0.5 rounded border border-[var(--border-subtle)]">
                IVA (19%) incluido
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0 font-mono text-xs">
            <span className="text-[var(--text-muted)] hidden sm:inline">Total Adicionales:</span>
            <span className="font-bold text-[var(--text-main)] tabular-nums">
              ${cop(extraTotals.total)} COP
            </span>
          </div>
        </button>

        {extrasOpen && (
          <div className="border-t border-[var(--border-subtle)]">
            <div className="px-5 py-2.5 bg-[var(--card)] text-xs text-[var(--text-muted)] border-b border-[var(--border-subtle)]">
              Complementos sugeridos por nuestro equipo para potenciar la experiencia técnica de tu evento en Cartagena.
            </div>

            {extras.length === 0 ? (
              <div className="p-6 text-center text-xs text-[var(--text-muted)]">
                No hay adicionales sugeridos asignados en esta cotización.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--surface-bg)] text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)]">
                      <th className="px-5 py-2.5">Ítem Adicional</th>
                      <th className="px-4 py-2.5">Descripción Técnica</th>
                      <th className="px-4 py-2.5 text-center">Cant.</th>
                      <th className="px-4 py-2.5 text-right">V. Unitario</th>
                      <th className="px-4 py-2.5 text-right">IVA (19%)</th>
                      <th className="px-5 py-2.5 text-right">Total (con IVA)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {extras.map((ex, idx) => {
                      const calc = extraRowCalculations(ex, ivaRate);
                      return (
                        <tr
                          key={`extra-${idx}`}
                          className="hover:bg-[var(--card-hover)] transition-colors"
                        >
                          <td className="px-5 py-3 font-semibold text-[var(--text-main)] align-top whitespace-nowrap">
                            {ex.itemName}
                          </td>
                          <td className="px-4 py-3 text-[var(--text-muted)] align-top max-w-md">
                            {cleanDescription(ex.description) || "—"}
                          </td>
                          <td className="px-4 py-3 text-center font-mono font-medium text-[var(--text-main)] align-top">
                            {ex.qty}
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-[var(--text-muted)] align-top whitespace-nowrap">
                            ${cop(calc.unitPrice)}
                          </td>
                          <td className="px-4 py-3 text-right font-mono tabular-nums text-[var(--text-muted)] align-top whitespace-nowrap font-medium">
                            +${cop(calc.rowIva)}
                          </td>
                          <td className="px-5 py-3 text-right font-mono font-bold tabular-nums text-[var(--text-main)] align-top whitespace-nowrap">
                            ${cop(calc.rowTotal)}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ─── Barra de Cierre Financiero Wayland Totals Bar ─── */}
      <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--card)] p-5 shadow-2xs">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 divide-y md:divide-y-0 md:divide-x divide-[var(--border-subtle)]">
          {/* Subtotal Propuesta */}
          <div className="pt-2 md:pt-0 md:px-4 first:pl-0">
            <span className="text-[11px] font-medium text-[var(--text-muted)]">Subtotal Propuesta</span>
            <p className="mt-1 font-mono text-base font-bold text-[var(--text-main)] tabular-nums">
              ${cop(proposalTotals.subtotal)} <span className="text-[10px] font-sans font-normal text-[var(--text-muted)]">COP</span>
            </p>
            <p className="text-[10px] text-[var(--text-muted)]">Equipos y servicios</p>
          </div>

          {/* Subtotal Adicionales */}
          <div className="pt-2 md:pt-0 md:px-4">
            <span className="text-[11px] font-medium text-[var(--text-muted)]">Subtotal Adicionales</span>
            <p className="mt-1 font-mono text-base font-bold text-[var(--text-main)] tabular-nums">
              ${cop(extraTotals.subtotal)} <span className="text-[10px] font-sans font-normal text-[var(--text-muted)]">COP</span>
            </p>
            <p className="text-[10px] text-[var(--text-muted)]">Opcionales sugeridos</p>
          </div>

          {/* IVA Discriminado */}
          <div className="pt-2 md:pt-0 md:px-4">
            <span className="text-[11px] font-medium text-[var(--text-main)] font-semibold">
              IVA Discriminado ({ivaRate}%)
            </span>
            <p className="mt-1 font-mono text-base font-bold text-[var(--text-main)] tabular-nums">
              ${cop(proposalTotals.iva + extraTotals.iva)} <span className="text-[10px] font-sans font-normal text-[var(--text-muted)]">COP</span>
            </p>
            <p className="text-[10px] text-[var(--text-muted)]">Tributario según ley colombiana</p>
          </div>

          {/* Gran Total */}
          <div className="pt-2 md:pt-0 md:pl-4">
            <span className="text-[11px] font-bold text-[var(--text-main)] uppercase tracking-wider">
              Total Inversión (con IVA)
            </span>
            <p className="mt-1 font-mono text-xl font-bold text-[var(--text-main)] tabular-nums">
              ${cop(grandTotal)} <span className="text-xs font-sans font-semibold text-[var(--text-muted)]">COP</span>
            </p>
            <p className="text-[10px] text-[var(--text-muted)]">Propuesta técnica completa</p>
          </div>
        </div>

        {/* Términos y Notas si existen */}
        {(terms || notes) && (
          <div className="mt-4 pt-4 border-t border-[var(--border-subtle)] grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            {terms && (
              <div>
                <span className="font-bold text-[var(--text-main)] uppercase tracking-wider text-[10px] block mb-1">
                  Condiciones Comerciales
                </span>
                <p className="text-[var(--text-muted)] whitespace-pre-line line-clamp-3 leading-relaxed">
                  {terms}
                </p>
              </div>
            )}
            {notes && (
              <div>
                <span className="font-bold text-[var(--text-main)] uppercase tracking-wider text-[10px] block mb-1">
                  Notas Internas
                </span>
                <p className="text-[var(--text-muted)] whitespace-pre-line line-clamp-3 leading-relaxed">
                  {notes}
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
