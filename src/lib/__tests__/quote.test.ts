import { describe, it, expect } from "vitest";
import {
  cop,
  parseCopInput,
  formatCopInput,
  rowSubtotal,
  extraRowCalculations,
  extrasTotals,
  quoteTotals,
  quoteNumberLabel,
  type QuoteItem,
} from "../quote";
import { generateClientCode } from "../client-utils";

describe("Quote Financial & Currency Engine (ENIGMA Producciones)", () => {
  it("debe formatear correctamente valores en pesos colombianos (COP)", () => {
    expect(cop(0)).toBe("0");
    expect(cop(100000)).toBe("100.000");
    expect(cop(1500000)).toBe("1.500.000");
    expect(cop(12345678)).toBe("12.345.678");
  });

  it("debe parsear strings numéricos de COP sin perder precisión", () => {
    expect(parseCopInput("$ 1.500.000")).toBe(1500000);
    expect(parseCopInput("250.000 COP")).toBe(250000);
    expect(parseCopInput("")).toBe(0);
    expect(parseCopInput("abc")).toBe(0);
  });

  it("debe formatear inputs con separador de miles sin símbolo", () => {
    expect(formatCopInput(1500000)).toBe("1.500.000");
    expect(formatCopInput(0)).toBe("");
  });

  it("debe calcular el subtotal de fila (qty * unitPrice)", () => {
    const item1: QuoteItem = { categoryKey: "sonido", itemName: "Item 1", description: "", qty: 1, unitPrice: 500000 };
    const item2: QuoteItem = { categoryKey: "sonido", itemName: "Item 2", description: "", qty: 3, unitPrice: 200000 };
    expect(rowSubtotal(item1)).toBe(500000);
    expect(rowSubtotal(item2)).toBe(600000);
  });

  it("debe calcular el IVA del 19% y Total exacto por fila de adicionales (extraRowCalculations)", () => {
    const item1: QuoteItem = { categoryKey: "extras", itemName: "Extra 1", description: "", qty: 1, unitPrice: 100000 };
    const calc = extraRowCalculations(item1, 19);
    expect(calc.unitPrice).toBe(100000);
    expect(calc.ivaUnit).toBe(19000);
    expect(calc.totalUnit).toBe(119000);
    expect(calc.rowTotal).toBe(119000);
    expect(calc.rowIva).toBe(19000);

    const item2: QuoteItem = { categoryKey: "extras", itemName: "Extra 2", description: "", qty: 2, unitPrice: 250000 };
    const calc2 = extraRowCalculations(item2, 19);
    expect(calc2.unitPrice).toBe(250000);
    expect(calc2.ivaUnit).toBe(47500);
    expect(calc2.totalUnit).toBe(297500);
    expect(calc2.rowTotal).toBe(595000);
    expect(calc2.rowIva).toBe(95000);
  });

  it("debe calcular los totales de adicionales con IVA discriminado (extrasTotals)", () => {
    const items: QuoteItem[] = [
      {
        categoryKey: "sonido",
        itemName: "Micrófono inalámbrico",
        description: "Shure QLXD",
        qty: 2,
        unitPrice: 100000, // Subtotal: 200.000 -> IVA: 38.000 -> Total: 238.000
      },
      {
        categoryKey: "iluminacion",
        itemName: "Luz Beam",
        description: "Beam 7R",
        qty: 1,
        unitPrice: 300000, // Subtotal: 300.000 -> IVA: 57.000 -> Total: 357.000
      },
    ];

    const result = extrasTotals(items, 19);
    expect(result.subtotal).toBe(500000);
    expect(result.iva).toBe(95000); // 19% de 500.000
    expect(result.total).toBe(595000);
  });

  it("debe calcular los totales de la propuesta principal (quoteTotals)", () => {
    const items: QuoteItem[] = [
      {
        categoryKey: "sonido",
        itemName: "Sistema Line Array",
        description: "RCF HDL 20A",
        qty: 1,
        unitPrice: 2000000,
      },
    ];

    const result = quoteTotals(items, 19);
    expect(result.subtotal).toBe(2000000);
    expect(result.iva).toBe(380000);
    expect(result.total).toBe(2380000);
  });

  it("debe generar la etiqueta del consecutivo #1586 en adelante", () => {
    expect(quoteNumberLabel(1586)).toBe("#1586");
    expect(quoteNumberLabel(2000)).toBe("#2000");
  });

  it("debe generar códigos de cliente CL-0001 consecutivos", () => {
    expect(generateClientCode(1)).toBe("CL-0001");
    expect(generateClientCode(42)).toBe("CL-0042");
    expect(generateClientCode(1500)).toBe("CL-1500");
  });
});
