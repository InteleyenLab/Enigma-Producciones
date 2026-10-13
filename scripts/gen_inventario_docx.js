// Generador del documento Word EDITABLE: "Inventario de equipos — ENIGMA Producciones".
// Sigue el skill docx: portada receta R1 (calcTitleLayout + calcCoverSpacing +
// wrapper 16838 exact + allNoBorders), tablas con márgenes, ShadingType.CLEAR,
// tableHeader/cantSplit/keepNext, numeración arábiga desde el cuerpo.
// Paleta: escala de grises (negro/gris/blanco) — petición del cliente Ronda 7.

const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, PageNumber, NumberFormat, AlignmentType, HeadingLevel,
  WidthType, BorderStyle, ShadingType, SectionType, TableLayoutType,
} = require("docx");
const fs = require("fs");
const { CATS } = require("./inventario_data.js");

// ── Paleta escala de grises (sin colores) ──
const P = {
  bg: "1A1A1A",           // fondo portada
  titleColor: "FFFFFF",
  subtitleColor: "C9C9C9",
  metaColor: "9E9E9E",
  footerColor: "7A7A7A",
  accent: "A6A6A6",       // líneas grises
  primary: "1A1A1A",      // encabezados cuerpo
  body: "262626",
  secondary: "6B6B6B",
  surface: "F2F2F2",      // filas alternas
  line: "D0D0D0",
};

const GRAY_FONTS = { ascii: "Calibri", eastAsia: "Calibri" };

// ── Utilidades del skill (design-system.md) ──
const allNoBorders = {
  top: { style: BorderStyle.NONE }, bottom: { style: BorderStyle.NONE },
  left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
  insideHorizontal: { style: BorderStyle.NONE }, insideVertical: { style: BorderStyle.NONE },
};

function splitTitleLines(title, charsPerLine) {
  if (title.length <= charsPerLine) return [title];
  const breakAfter = new Set([..."，。、；：！？", ..."的与和及之在于为", ..."-_—–·/", ..." \t"]);
  const lines = [];
  let remaining = title;
  while (remaining.length > charsPerLine) {
    let breakAt = -1;
    for (let i = charsPerLine; i >= Math.floor(charsPerLine * 0.6); i--) {
      if (i < remaining.length && breakAfter.has(remaining[i - 1])) { breakAt = i; break; }
    }
    if (breakAt === -1) {
      const limit = Math.min(remaining.length, Math.ceil(charsPerLine * 1.3));
      for (let i = charsPerLine + 1; i < limit; i++) {
        if (breakAfter.has(remaining[i - 1])) { breakAt = i; break; }
      }
    }
    if (breakAt === -1) breakAt = charsPerLine;
    lines.push(remaining.slice(0, breakAt).trim());
    remaining = remaining.slice(breakAt).trim();
  }
  if (remaining) lines.push(remaining);
  if (lines.length > 1 && lines[lines.length - 1].length <= 2) {
    const last = lines.pop();
    lines[lines.length - 1] += last;
  }
  return lines;
}

function calcTitleLayout(title, maxWidthTwips, preferredPt = 40, minPt = 24) {
  const charWidth = (pt) => pt * 20;
  const charsPerLine = (pt) => Math.floor(maxWidthTwips / charWidth(pt));
  let titlePt = preferredPt;
  let lines;
  while (titlePt >= minPt) {
    const cpl = charsPerLine(titlePt);
    if (cpl < 2) { titlePt -= 2; continue; }
    lines = splitTitleLines(title, cpl);
    if (lines.length <= 3) break;
    titlePt -= 2;
  }
  if (!lines || lines.length > 3) {
    lines = splitTitleLines(title, charsPerLine(minPt));
    titlePt = minPt;
  }
  return { titlePt, titleLines: lines };
}

function calcCoverSpacing(params) {
  const {
    titleLineCount = 1, titlePt = 36, hasSubtitle = false,
    hasEnglishLabel = false, metaLineCount = 0,
    fixedHeight = 800, pageHeight = 16838, marginTop = 0, marginBottom = 0,
  } = params;
  const SAFETY = 1200;
  const usableHeight = pageHeight - marginTop - marginBottom - SAFETY;
  const titleHeight = titleLineCount * (titlePt * 23 + 200);
  const subtitleHeight = hasSubtitle ? (12 * 23 + 600) : 0;
  const englishLabelHeight = hasEnglishLabel ? (9 * 23 + 600) : 0;
  const metaHeight = metaLineCount * (10 * 23 + 100);
  const implicitParaHeight = 3 * 300;
  const contentHeight = titleHeight + subtitleHeight + englishLabelHeight + metaHeight + fixedHeight + implicitParaHeight;
  const safeRemaining = Math.max(usableHeight - contentHeight, 400);
  const FOOTER_MIN = 800;
  const rawTop = Math.floor(safeRemaining * 0.45);
  const rawBottom = Math.floor(safeRemaining * 0.45);
  const bottomSpacing = Math.max(rawBottom, FOOTER_MIN);
  const topSpacing = Math.max(rawTop - Math.max(0, FOOTER_MIN - rawBottom), 400);
  const midSpacing = Math.max(safeRemaining - topSpacing - bottomSpacing, 0);
  return { topSpacing, midSpacing, bottomSpacing };
}

// ── Portada — Receta R1 (Pure Paragraph Left), fondo gris oscuro ──
function buildCoverR1(config) {
  const padL = 1200, padR = 800;
  const availableWidth = 11906 - padL - padR - 300;
  const { titlePt, titleLines } = calcTitleLayout(config.title, availableWidth, 40, 24);
  const titleSize = titlePt * 2;
  const spacing = calcCoverSpacing({
    titleLineCount: titleLines.length, titlePt,
    hasSubtitle: !!config.subtitle, hasEnglishLabel: !!config.englishLabel,
    metaLineCount: (config.metaLines || []).length,
    fixedHeight: 400,
  });
  const accentLeft = { style: BorderStyle.SINGLE, size: 8, color: P.accent, space: 12 };
  const children = [];

  children.push(new Paragraph({ spacing: { before: spacing.topSpacing } }));

  if (config.englishLabel) {
    children.push(new Paragraph({
      indent: { left: padL, right: padR }, spacing: { after: 500 },
      border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: P.accent, space: 8 } },
      children: [new TextRun({
        text: config.englishLabel.split("").join("  "),
        size: 18, color: P.subtitleColor, font: GRAY_FONTS, characterSpacing: 40,
      })],
    }));
  }

  for (let i = 0; i < titleLines.length; i++) {
    children.push(new Paragraph({
      indent: { left: padL },
      spacing: { after: i < titleLines.length - 1 ? 100 : 300, line: Math.ceil(titlePt * 23), lineRule: "atLeast" },
      children: [new TextRun({ text: titleLines[i], size: titleSize, bold: true, color: P.titleColor, font: GRAY_FONTS })],
    }));
  }

  if (config.subtitle) {
    children.push(new Paragraph({
      indent: { left: padL }, spacing: { after: 800 },
      children: [new TextRun({ text: config.subtitle, size: 24, color: P.subtitleColor, font: GRAY_FONTS })],
    }));
  }

  for (const line of (config.metaLines || [])) {
    children.push(new Paragraph({
      indent: { left: padL + 200 }, spacing: { after: 80 },
      border: { left: accentLeft },
      children: [new TextRun({ text: line, size: 24, color: P.metaColor, font: GRAY_FONTS })],
    }));
  }

  children.push(new Paragraph({ spacing: { before: spacing.bottomSpacing } }));

  children.push(new Paragraph({
    indent: { left: padL, right: padR },
    border: { top: { style: BorderStyle.SINGLE, size: 2, color: P.accent, space: 8 } },
    spacing: { before: 200 },
    children: [
      new TextRun({ text: config.footerLeft || "", size: 16, color: P.footerColor, font: GRAY_FONTS }),
      new TextRun({ text: "                                        " }),
      new TextRun({ text: config.footerRight || "", size: 16, color: P.footerColor, font: GRAY_FONTS }),
    ],
  }));

  return [new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    layout: TableLayoutType.FIXED,
    borders: allNoBorders,
    rows: [new TableRow({
      height: { value: 16838, rule: "exact" },
      children: [new TableCell({
        shading: { type: ShadingType.CLEAR, fill: P.bg },
        borders: allNoBorders,
        children,
      })],
    })],
  })];
}

// ── Componentes del cuerpo ──
function h1(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_1,
    spacing: { before: 360, after: 160, line: 312 },
    children: [new TextRun({ text, bold: true, size: 30, color: P.primary, font: GRAY_FONTS })],
  });
}
function h2(text) {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 280, after: 120, line: 312 },
    children: [new TextRun({ text, bold: true, size: 25, color: P.primary, font: GRAY_FONTS })],
  });
}
function body(text, opts = {}) {
  return new Paragraph({
    alignment: AlignmentType.JUSTIFIED,
    spacing: { after: 120, line: 312 },
    children: [new TextRun({ text, size: 22, color: P.body, font: GRAY_FONTS, italics: !!opts.italics })],
  });
}
function cellPara(text, o = {}) {
  return new Paragraph({
    spacing: { after: o.after || 0, line: 276 },
    alignment: AlignmentType.LEFT,
    children: [new TextRun({
      text: text || "", size: o.size || 18, bold: !!o.bold, italics: !!o.italics,
      color: o.color || P.body, font: GRAY_FONTS,
    })],
  });
}

const CELL_MARGINS = { top: 60, bottom: 60, left: 120, right: 120 };

function headerCell(text, widthPct, align) {
  return new TableCell({
    shading: { type: ShadingType.CLEAR, fill: P.bg },
    margins: CELL_MARGINS,
    width: { size: widthPct, type: WidthType.PERCENTAGE },
    children: [new Paragraph({
      alignment: align || AlignmentType.LEFT,
      spacing: { line: 276 },
      children: [new TextRun({ text, bold: true, size: 18, color: "FFFFFF", font: GRAY_FONTS })],
    })],
  });
}

function specCell(specs, widthPct) {
  return new TableCell({
    margins: CELL_MARGINS,
    width: { size: widthPct, type: WidthType.PERCENTAGE },
    children: specs.map((s, i) => new Paragraph({
      spacing: { after: i === specs.length - 1 ? 0 : 40, line: 276 },
      alignment: AlignmentType.LEFT,
      children: [
        new TextRun({ text: "•  ", size: 18, color: P.secondary, font: GRAY_FONTS }),
        new TextRun({ text: s, size: 18, color: P.body, font: GRAY_FONTS }),
      ],
    })),
  });
}

const tableBorders = {
  top: { style: BorderStyle.SINGLE, size: 4, color: P.primary },
  bottom: { style: BorderStyle.SINGLE, size: 4, color: P.primary },
  left: { style: BorderStyle.NONE }, right: { style: BorderStyle.NONE },
  insideHorizontal: { style: BorderStyle.SINGLE, size: 2, color: P.line },
  insideVertical: { style: BorderStyle.NONE },
};

// Tabla de detalle por categoría
function categoryTable(cat) {
  const rows = [
    new TableRow({
      tableHeader: true, cantSplit: true,
      children: [
        headerCell("Código", 9),
        headerCell("Ítem", 17),
        headerCell("Referencia / modelo", 21),
        headerCell("Especificaciones técnicas", 45),
        headerCell("Cant.", 8, AlignmentType.CENTER),
      ],
    }),
  ];
  cat.items.forEach((it, idx) => {
    const shade = idx % 2 === 1 ? P.surface : "FFFFFF";
    const code = `${cat.code}-${String(idx + 1).padStart(2, "0")}`;
    const pend = it.status === "pend";
    rows.push(new TableRow({
      cantSplit: true,
      children: [
        new TableCell({
          shading: { type: ShadingType.CLEAR, fill: shade }, margins: CELL_MARGINS,
          width: { size: 9, type: WidthType.PERCENTAGE },
          children: [cellPara(code, { bold: true, color: P.secondary })],
        }),
        new TableCell({
          shading: { type: ShadingType.CLEAR, fill: shade }, margins: CELL_MARGINS,
          width: { size: 17, type: WidthType.PERCENTAGE },
          children: [cellPara(it.name, { bold: true, size: 19 })],
        }),
        new TableCell({
          shading: { type: ShadingType.CLEAR, fill: shade }, margins: CELL_MARGINS,
          width: { size: 21, type: WidthType.PERCENTAGE },
          children: [
            cellPara(it.ref),
            ...(pend ? [cellPara("Estado: por confirmar", { italics: true, color: P.secondary, size: 16, after: 0 })] : []),
          ],
        }),
        specCell(it.specs, 45),
        new TableCell({
          shading: { type: ShadingType.CLEAR, fill: shade }, margins: CELL_MARGINS,
          width: { size: 8, type: WidthType.PERCENTAGE },
          children: [new Paragraph({ spacing: { line: 276 }, children: [] })],
        }),
      ],
    }));
  });
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: tableBorders,
    rows,
  });
}

// Tabla resumen
function summaryTable() {
  const rows = [
    new TableRow({
      tableHeader: true, cantSplit: true,
      children: [
        headerCell("Código", 12),
        headerCell("Categoría", 30),
        headerCell("Ítems", 10, AlignmentType.CENTER),
        headerCell("Contenido", 48),
      ],
    }),
  ];
  CATS.forEach((c, idx) => {
    const shade = idx % 2 === 1 ? P.surface : "FFFFFF";
    rows.push(new TableRow({
      cantSplit: true,
      children: [
        new TableCell({ shading: { type: ShadingType.CLEAR, fill: shade }, margins: CELL_MARGINS, width: { size: 12, type: WidthType.PERCENTAGE }, children: [cellPara(c.code, { bold: true, color: P.secondary })] }),
        new TableCell({ shading: { type: ShadingType.CLEAR, fill: shade }, margins: CELL_MARGINS, width: { size: 30, type: WidthType.PERCENTAGE }, children: [cellPara(c.label, { bold: true })] }),
        new TableCell({ shading: { type: ShadingType.CLEAR, fill: shade }, margins: CELL_MARGINS, width: { size: 10, type: WidthType.PERCENTAGE }, children: [new Paragraph({ alignment: AlignmentType.CENTER, spacing: { line: 276 }, children: [new TextRun({ text: String(c.items.length), size: 18, color: P.body, font: GRAY_FONTS })] })] }),
        new TableCell({ shading: { type: ShadingType.CLEAR, fill: shade }, margins: CELL_MARGINS, width: { size: 48, type: WidthType.PERCENTAGE }, children: [cellPara(c.note)] }),
      ],
    }));
  });
  return new Table({
    width: { size: 100, type: WidthType.PERCENTAGE },
    borders: tableBorders,
    rows,
  });
}

// ── Cuerpo del documento ──
const totalItems = CATS.reduce((n, c) => n + c.items.length, 0);
const totalPend = CATS.reduce((n, c) => n + c.items.filter((i) => i.status === "pend").length, 0);

const bodyChildren = [
  h1("1. Cómo usar este registro"),
  body(
    "Este documento es el registro de trabajo del inventario técnico de ENIGMA Producciones. Recoge los " + totalItems + " ítems que están cargados hoy en el cotizador interno, organizados en las mismas " + CATS.length + " categorías del sistema, y los completa con las referencias de marca y modelo detectadas y con sus especificaciones técnicas. La información proviene de dos fuentes: las especificaciones que la empresa ya publica en su página web y la investigación de fichas oficiales de fabricante (RCF, AudioCenter, Shure, LD Systems, Sennheiser, Obsidian Control Systems y otras) realizada en octubre de 2026."
  ),
  body(
    "El documento es completamente editable: puede escribir directamente sobre cualquier celda de las tablas. La columna «Cant.» quedó vacía a propósito para que usted registre la cantidad de unidades propias de cada ítem; si desea agregar columnas (serial, fecha de compra, estado físico), puede insertarlas desde Word con Tabla » Insertar columnas a la derecha. Cada ítem tiene un código fijo (por ejemplo MON-03 para el in-ear Sennheiser G4): utilice esos códigos al enviarnos correcciones, porque así identificamos sin ambigüedad el ítem dentro del cotizador y de la página web."
  ),
  body(
    "Los ítems marcados con «Estado: por confirmar» (" + totalPend + " de " + totalItems + ") son referencias que figuraban en el registro interno con nombres informales o datos incompletos, y que no pudieron verificarse con certeza contra una ficha de fabricante. En esas filas la columna de referencia indica qué dato falta (marca, modelo, potencia o medidas). Confirmar esos puntos —aunque sea una lista corta escrita a mano sobre este mismo archivo— es el único insumo que necesitamos para la siguiente ronda de edición, en la que actualizaremos la sección de servicios de la página web con este inventario ya depurado."
  ),

  h1("2. Resumen del inventario"),
  new Paragraph({
    keepNext: true,
    spacing: { after: 80 },
    children: [new TextRun({ text: "Tabla 1. Categorías del inventario y número de ítems por categoría.", size: 18, color: P.secondary, italics: true, font: GRAY_FONTS })],
  }),
  summaryTable(),
  new Paragraph({ spacing: { after: 160 }, children: [] }),

  h1("3. Detalle por categoría"),
  body(
    "Las tablas siguientes conservan el orden de las categorías tal como aparecen en el cotizador interno. La columna «Referencia / modelo» contiene la referencia de marca identificada (o la anotación de lo que falta por confirmar) y la columna «Especificaciones técnicas» resume los datos técnicos de fabricante o, cuando la especificación ya está publicada en la web, la especificación oficial de ENIGMA indicada con «spec. web». Las especificaciones de los efectos especiales, las pantallas LED, las tarimas, el backdrop y la cabina de DJ corresponden a lo que la empresa ya comunica a sus clientes en la sección de servicios."
  ),
];

CATS.forEach((cat, i) => {
  bodyChildren.push(h2(`3.${i + 1} ${cat.label} (${cat.code})`));
  bodyChildren.push(new Paragraph({
    keepNext: true,
    spacing: { after: 80 },
    children: [new TextRun({ text: `Tabla ${i + 2}. ${cat.label} — ${cat.items.length} ítem(s). ${cat.note}`, size: 18, color: P.secondary, italics: true, font: GRAY_FONTS })],
  }));
  bodyChildren.push(categoryTable(cat));
  bodyChildren.push(new Paragraph({ spacing: { after: 120 }, children: [] }));
});

// ── Documento ──
const doc = new Document({
  styles: {
    default: {
      document: {
        run: { font: GRAY_FONTS, size: 22, color: P.body },
        paragraph: { spacing: { line: 312 } },
      },
      heading1: {
        run: { font: GRAY_FONTS, size: 30, bold: true, color: P.primary },
        paragraph: { spacing: { before: 360, after: 160, line: 312 } },
      },
      heading2: {
        run: { font: GRAY_FONTS, size: 25, bold: true, color: P.primary },
        paragraph: { spacing: { before: 280, after: 120, line: 312 } },
      },
    },
  },
  sections: [
    {
      properties: {
        page: { size: { width: 11906, height: 16838 }, margin: { top: 0, bottom: 0, left: 0, right: 0 } },
      },
      children: buildCoverR1({
        title: "Inventario de Equipos",
        subtitle: "Registro editable de referencias y especificaciones técnicas",
        englishLabel: "ENIGMA PRODUCCIONES",
        metaLines: [
          "Empresa: ENIGMA Producciones · Cartagena, Colombia",
          "Alcance: " + totalItems + " ítems en " + CATS.length + " categorías (cotizador interno)",
          "Fuentes: registro interno + fichas de fabricante (octubre 2026)",
          "Versión: 1.0 · Documento de trabajo editable en Word",
        ],
        footerLeft: "ENIGMA Producciones",
        footerRight: "Inventario técnico v1.0",
      }),
    },
    {
      properties: {
        type: SectionType.NEXT_PAGE,
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1440, bottom: 1440, left: 1701, right: 1417 },
          pageNumbers: { start: 1, formatType: NumberFormat.DECIMAL },
        },
      },
      headers: {
        default: new Header({
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: "Inventario de equipos · ENIGMA Producciones", size: 16, color: P.secondary, font: GRAY_FONTS })],
          })],
        }),
      },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ children: [PageNumber.CURRENT], size: 18, color: P.secondary, font: GRAY_FONTS })],
          })],
        }),
      },
      children: bodyChildren,
    },
  ],
});

const OUT = "/home/z/my-project/download/Inventario de equipos - ENIGMA Producciones.docx";
Packer.toBuffer(doc).then((buf) => {
  fs.mkdirSync("/home/z/my-project/download", { recursive: true });
  fs.writeFileSync(OUT, buf);
  console.log("OK docx:", OUT, Math.round(buf.length / 1024) + " KB");
});
