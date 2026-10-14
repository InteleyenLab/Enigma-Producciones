// print-quote.mjs — Imprime la hoja de cotización con Chromium (media print)
// y extrae el payload JSON que usa el post-proceso de capas (expand_pdf.py).
//
// Uso: node print-quote.mjs <url> <salida.pdf> <salida.json> [cookiePair]
//   <url>        p.ej. http://127.0.0.1:3000/interno/panel/<id>/pdf
//   <cookiePair> p.ej. enigma_interno_session=1712345.abcdef
//
// El payload contiene, por cada fila con descripción recortada:
//   · rowId / full  → id estable y texto completo
//   · line [x,y,w,h] → rectángulo (px) de la línea recortada + «mostrar más...»
//   · cell [x,y,w,h] → rectángulo (px) del área reservada de la celda
//   · bg             → color de fondo de la fila (para la portada al expandir)
//   · fontPx / lineHeightPx / color → tipografía real de la celda
// Además `calib` (rect del título «Cotización») para calibrar px→pt del PDF.

import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
let chromium;
try {
  ({ chromium } = require("playwright"));
} catch {
  // instalación global de playwright (entorno de desarrollo)
  ({ chromium } = require("/home/z/.npm-global/lib/node_modules/playwright/index.js"));
}

const [url, outPdf, outJson, cookiePair] = process.argv.slice(2);
if (!url || !outPdf || !outJson) {
  console.error("uso: node print-quote.mjs <url> <salida.pdf> <salida.json> [cookiePair]");
  process.exit(2);
}

const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1200, height: 1100 } });
  if (cookiePair && cookiePair.includes("=")) {
    const eq = cookiePair.indexOf("=");
    await ctx.addCookies([
      { name: cookiePair.slice(0, eq), value: cookiePair.slice(eq + 1), url: new URL(url).origin },
    ]);
  }
  const page = await ctx.newPage();
  // Media print ANTES de navegar: así la medición coincide exactamente con el
  // layout que se imprime (la hoja es de ancho fijo 216 mm, sin márgenes).
  await page.emulateMedia({ media: "print" });
  await page.goto(url, { waitUntil: "networkidle", timeout: 120000 });
  await page.evaluate(() => document.fonts.ready);
  // margen para los rAF de re-medición de las celdas (DescriptionCell)
  await page.waitForTimeout(500);

  const data = await page.evaluate(() => {
    const rect = (el) => {
      const r = el.getBoundingClientRect();
      return [r.x, r.y, r.width, r.height];
    };
    const cal = document.querySelector("#pdf-calib");
    const rows = [...document.querySelectorAll("[data-row]")]
      .map((el) => {
        const line = el.querySelector("[data-line]");
        if (!line) return null; // variante «full»: no hay línea recortada
        const p = line.querySelector("p");
        if (!p) return null;
        const cs = getComputedStyle(p);
        const tr = el.closest("tr");
        return {
          rowId: el.getAttribute("data-row") || "",
          full: el.getAttribute("data-full") || "",
          overflows: p.scrollWidth - p.clientWidth > 2,
          line: rect(line),
          cell: rect(el),
          bg: tr ? getComputedStyle(tr).backgroundColor : "#ffffff",
          fontPx: parseFloat(cs.fontSize),
          lineHeightPx: parseFloat(cs.lineHeight),
          color: cs.color,
        };
      })
      .filter(Boolean)
      .filter((r) => r.overflows && r.full.trim() !== "");
    return {
      calib: cal ? rect(cal) : null,
      calibText: cal ? (cal.textContent || "").trim().slice(0, 24) : "",
      rows,
      title: document.title,
    };
  });

  await page.pdf({
    path: outPdf,
    printBackground: true,
    preferCSSPageSize: true,
    margin: { top: "0", right: "0", bottom: "0", left: "0" },
  });
  writeFileSync(outJson, JSON.stringify(data, null, 2));
  console.log(`OK impresión: filas desbordadas=${data.rows.length} título="${data.title}"`);
} finally {
  await browser.close();
}
