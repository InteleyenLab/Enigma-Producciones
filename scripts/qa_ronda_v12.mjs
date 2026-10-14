// QA ronda v1.2 — valida los 6 puntos de la nueva ronda de cambios:
// 1) adicionales fuera de la suma (tabla aparte entre Total y Condiciones, sin IVA)
// 2) categorías centradas   3) descripción 1 línea + mostrar más
// 4) columna Cant. angosta  5) valor unitario con puntos de miles automáticos
// 6) adicionales como sugerencia persuasiva + ocultos si no hay
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "fs";

const BASE = "http://localhost:3000";
const SHOTS = "/home/z/my-project/scripts/shots";
mkdirSync(SHOTS, { recursive: true });

let pass = 0, fail = 0;
function ok(name, cond, extra = "") {
  cond ? pass++ : fail++;
  console.log(`${cond ? "PASS" : "FAIL"} | ${name}${extra ? " — " + extra : ""}`);
}

const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 1500, height: 950 } });
const page = await ctx.newPage();
const consoleErrors = [];
page.on("pageerror", (e) => consoleErrors.push("pageerror: " + e));
page.on("console", (m) => { if (m.type() === "error") consoleErrors.push(m.text()); });
page.on("dialog", (d) => d.accept());

// limpieza previa: borra residuos de corridas anteriores
async function cleanupPrev() {
  await page.goto(BASE + "/interno/panel", { waitUntil: "networkidle" });
  for (let i = 0; i < 10; i++) {
    const row = page.locator("tr", { hasText: "QA Ronda v1.2" });
    if ((await row.count()) === 0) break;
    await row.first().locator('button[aria-label^="Eliminar cotización"]').click();
    await page.waitForTimeout(900);
  }
}

// ── 1. Login ──────────────────────────────────────────────────────────────
await page.goto(BASE + "/interno", { waitUntil: "networkidle" });
// Credenciales SOLO por variables de entorno (nunca en el código)
await page.fill('input[placeholder="Usuario"]', process.env.APP_USER ?? "");
await page.fill('input[placeholder="Contraseña"]', process.env.APP_PASSWORD ?? "");
await Promise.all([
  page.waitForURL("**/interno/panel", { timeout: 20000 }),
  page.click('button:has-text("Ingresar")'),
]);
ok("Login interno", page.url().includes("/interno/panel"));

await cleanupPrev();

// ── 2. Nueva cotización ───────────────────────────────────────────────────
await page.goto(BASE + "/interno/panel/nueva", { waitUntil: "networkidle" });
await page.fill("#clientName", "QA Ronda v1.2");
await page.fill("#eventDate", "19 de diciembre de 2026");
await page.fill("#venue", "Casa QA Cartagena");

const LONG_DESC =
  "Montaje completo con cabina consolidada, iluminación arquitectónica en tonos ámbar, " +
  "pantalla LED para contenido audiovisual del evento y acompañamiento técnico durante toda la jornada.";

// elige la primera categoría/ítem con precio > 0 y devuelve el precio formateado
async function pickPricedItem(sec) {
  const cat = sec.locator('select[aria-label="Categoría de la fila 1"]');
  const item = sec.locator('select[aria-label="Ítem de la fila 1"]');
  const price = sec.locator('input[aria-label="Valor unitario de la fila 1"]');
  const catOpts = await cat.locator("option").all();
  for (let ci = 1; ci < catOpts.length; ci++) {
    const cv = await catOpts[ci].getAttribute("value");
    await cat.selectOption(cv);
    await page.waitForTimeout(120);
    const n = await item.locator("option").count();
    if (n <= 2) continue; // sin ítems reales (placeholder + Otro…)
    for (let ii = 1; ii < n - 1; ii++) {
      const ov = await item.locator("option").nth(ii).getAttribute("value");
      await item.selectOption(ov);
      await page.waitForTimeout(120);
      const pv = await price.inputValue();
      if (pv && pv.replace(/\D/g, "") !== "0" && pv !== "") {
        return { catLabel: (await catOpts[ci].textContent()) || "", itemLabel: (await item.locator("option").nth(ii).textContent()) || "", price: pv };
      }
    }
  }
  return null;
}

const secItems = page.locator('section:has(h2:text-is("Ítems de la propuesta"))');
const secExtras = page.locator('section:has(h2:text-is("Adicionales"))');

// ── Ítems: qty 5 × 1.500.000 ─────────────────────────────────────────────
const pickedItems = await pickPricedItem(secItems);
ok("Ítem con precio encontrado (ítems)", !!pickedItems, pickedItems && `${pickedItems.catLabel} / ${pickedItems.itemLabel} / ${pickedItems.price}`);

await secItems.locator('input[aria-label="Cantidad de la fila 1"]').fill("5");
await secItems.locator('textarea[aria-label="Descripción de la fila 1"]').fill(LONG_DESC);

// ── 5. Valor unitario: puntos de miles automáticos ───────────────────────
const priceInput = secItems.locator('input[aria-label="Valor unitario de la fila 1"]');
await priceInput.fill(""); // parte de cero
await priceInput.pressSequentially("1500000", { delay: 35 });
await page.waitForTimeout(120);
const v1 = await priceInput.inputValue();
ok("Formateo automático 1500000 → 1.500.000", v1 === "1.500.000", `valor="${v1}"`);
const caret1 = await priceInput.evaluate((el) => el.selectionStart);
ok("Cursor al final tras escribir", caret1 === v1.length, `caret=${caret1}/${v1.length}`);

// edición al medio: caret tras «1.5» + escribir «2» → 15.200.000
await priceInput.evaluate((el) => el.setSelectionRange(3, 3));
await priceInput.pressSequentially("2", { delay: 35 });
await page.waitForTimeout(120);
const v2 = await priceInput.inputValue();
const caret2 = await priceInput.evaluate((el) => el.selectionStart);
ok("Edición al medio conserva cifra y cursor", v2 === "15.200.000" && caret2 === 4, `valor="${v2}" caret=${caret2} (esperado tras el dígito insertado)`);

// letra suelta no se pega al cuadro
await priceInput.pressSequentially("a", { delay: 35 });
await page.waitForTimeout(120);
const v3 = await priceInput.inputValue();
ok("Carácter inválido se descarta", v3 === "15.200.000", `valor="${v3}"`);

// terminamos con 4 × 1.200.000 → subtotal ítems 4.800.000, IVA 912.000, total 5.712.000
await secItems.locator('input[aria-label="Cantidad de la fila 1"]').fill("4");
await priceInput.fill("");
await priceInput.pressSequentially("1200000", { delay: 35 });
await page.waitForTimeout(120);
const unitFinal = await priceInput.inputValue();
ok("Valor final ítem = 1.200.000", unitFinal === "1.200.000", `valor="${unitFinal}"`);

// ── Adicionales: qty 2 × precio del inventario ───────────────────────────
const pickedExtras = await pickPricedItem(secExtras);
ok("Ítem con precio encontrado (adicionales)", !!pickedExtras, pickedExtras && `${pickedExtras.itemLabel} / ${pickedExtras.price}`);
await secExtras.locator('input[aria-label="Cantidad de la fila 1"]').fill("2");
await secExtras.locator('textarea[aria-label="Descripción de la fila 1"]').fill(LONG_DESC);
const extraUnit = parseInt((await secExtras.locator('input[aria-label="Valor unitario de la fila 1"]').inputValue()).replace(/\D/g, ""), 10) || 0;

const itemsSub = 4 * 1200000;            // 4.800.000
const extrasSub = 2 * extraUnit;         // según inventario
const iva = Math.round(itemsSub * 0.19); // 912.000
const fmt = (n) => new Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 }).format(n);
console.log(`INFO | extras unit=${extraUnit} → extrasSub=${fmt(extrasSub)}`);

// captura del editor con el money input
await secItems.scrollIntoViewIfNeeded();
await page.screenshot({ path: SHOTS + "/qa-v12-editor-money.png" });

// ── Totales del editor (solo ítems; adicionales aparte) ──────────────────
const totalsPanel = page.locator('section:has(p:text-is("Total (ítems + IVA)"))');
const totalsTxt = await totalsPanel.textContent();
ok("Editor: Subtotal (ítems) 4.800.000", totalsTxt.includes(fmt(itemsSub)));
ok("Editor: IVA 912.000", totalsTxt.includes(fmt(iva)));
ok("Editor: Total (ítems+IVA) 5.712.000", totalsTxt.includes(fmt(itemsSub + iva)));
ok("Editor: Adicionales (sin IVA) mostrados aparte", totalsTxt.includes(fmt(extrasSub)));
ok("Editor: nota de adicionales fuera del total", totalsTxt.includes("NO entran en el total"));

// ── Guardar ───────────────────────────────────────────────────────────────
await page.click('button:has-text("Crear cotización")');
await page.waitForURL((u) => /\/interno\/panel\/[a-z0-9]+$/.test(u.pathname) && !u.pathname.endsWith("/nueva"), { timeout: 25000 });
const qid = page.url().split("/").pop();
ok("Cotización creada", /^[a-z0-9]+$/.test(qid) && qid !== "nueva", `id=${qid}`);

// ── 3. PDF: estructura y estilos ─────────────────────────────────────────
await page.goto(`${BASE}/interno/panel/${qid}/pdf`, { waitUntil: "networkidle" });
await page.waitForTimeout(800);

// orden: Total → Adicionales sugeridos → Condiciones
const order = await page.evaluate(() => {
  const els = [...document.querySelectorAll(".sheet p, .sheet span")];
  const idx = (t) => els.findIndex((e) => e.textContent.trim() === t);
  return { total: idx("Total"), extras: idx("Adicionales sugeridos"), cond: idx("Condiciones") };
});
ok("Orden: Total < Adicionales sugeridos < Condiciones",
  order.total > -1 && order.extras > order.total && order.cond > order.extras, JSON.stringify(order));

// resumen solo con ítems
const summaryText = await page.evaluate(() => {
  const totalSpan = [...document.querySelectorAll(".sheet span")].find((e) => e.textContent.trim() === "Total");
  let el = totalSpan;
  while (el && !el.textContent.includes("Subtotal")) el = el.parentElement;
  return el ? el.textContent : "";
});
ok("PDF: resumen subtotal = solo ítems", summaryText.includes(fmt(itemsSub)) && !summaryText.includes(fmt(extrasSub)), summaryText.replace(/\s+/g, " ").slice(0, 120));
ok("PDF: IVA solo sobre ítems", summaryText.includes(fmt(iva)) && summaryText.includes(fmt(itemsSub + iva)));

// categorías centradas
const catAlign = await page.evaluate(() => {
  const tds = [...document.querySelectorAll(".sheet td[colspan='5']")];
  return tds.map((t) => getComputedStyle(t).textAlign);
});
ok("PDF: categorías centradas", catAlign.length >= 2 && catAlign.every((a) => a === "center"), JSON.stringify(catAlign));

// encabezado Cant. angosto
const thInfo = await page.evaluate(() => {
  const th = [...document.querySelectorAll(".sheet th")];
  const cant = th.find((e) => e.textContent.trim() === "Cant.");
  return { exists: !!cant, w: cant ? cant.getBoundingClientRect().width : 0, first: th[0]?.textContent.trim() };
});
ok("PDF: encabezado Cant. angosto", thInfo.exists && thInfo.w < 45, JSON.stringify(thInfo));

// descripción en UNA línea + «mostrar más...» en la misma línea
const descInfo = await page.evaluate(() => {
  const btn = [...document.querySelectorAll(".sheet button")].find((b) => b.textContent.trim() === "mostrar más...");
  if (!btn) return null;
  const flex = btn.closest("div.flex");
  const p = flex.querySelector("p");
  const tr = btn.closest("tr");
  const rb = btn.getBoundingClientRect(), rp = p.getBoundingClientRect(), rr = tr.getBoundingClientRect();
  return { sameLine: Math.abs(rb.top - rp.top) < 5, rowH: rr.height, ws: getComputedStyle(p).whiteSpace, rowCount: document.querySelectorAll(".sheet button").length };
});
ok("PDF: descripción 1 línea + botón en la misma línea",
  !!descInfo && descInfo.sameLine && descInfo.rowH < 34 && descInfo.ws === "nowrap", JSON.stringify(descInfo));

// expandir / colapsar
await page.locator('.sheet button:has-text("mostrar más...")').first().click();
await page.waitForTimeout(200);
const expanded = await page.evaluate(() => {
  const btn = [...document.querySelectorAll(".sheet button")].find((b) => b.textContent.trim() === "mostrar menos");
  const p = [...document.querySelectorAll(".sheet .flex p")].find((x) => x.textContent.includes("cabina consolidada"));
  return { hasLess: !!btn, ws: p ? getComputedStyle(p).whiteSpace : null };
});
ok("PDF: «mostrar más» expande y queda «mostrar menos»", expanded.hasLess && expanded.ws === "normal", JSON.stringify(expanded));
await page.screenshot({ path: SHOTS + "/qa-v12-pdf-expandido.png", fullPage: true });

// colapsar de nuevo
await page.locator('.sheet button:has-text("mostrar menos")').first().click();
await page.waitForTimeout(200);

// persuasive: título + subtítulo sugeridos
const persuasive = await page.evaluate(() => {
  const t = (document.querySelector(".sheet")?.textContent || "").toLowerCase();
  return { title: t.includes("adicionales sugeridos"), sub: t.includes("marcan la diferencia"), note: t.includes("no incluyen iva") };
});
ok("PDF: título/subtítulo persuasivo + nota sin IVA", persuasive.title && persuasive.sub && persuasive.note, JSON.stringify(persuasive));

// condiciones: bullet de adicionales sin IVA
const condTxt = await page.evaluate(() => {
  const cond = [...document.querySelectorAll(".sheet p")].find((e) => e.textContent.trim() === "Condiciones");
  const ul = cond ? cond.parentElement.querySelector("ul") : null;
  return ul ? ul.textContent : "";
});
ok("PDF: condiciones aclaran que adicionales no incluyen IVA", condTxt.includes("no incluyen IVA"));

// impresión: descripción completa, botones ocultos
await page.emulateMedia({ media: "print" });
const printInfo = await page.evaluate(() => {
  const ps = [...document.querySelectorAll(".sheet .flex p")].filter((x) => x.textContent.length > 80);
  const btns = [...document.querySelectorAll(".sheet button")].filter((b) => b.textContent.includes("mostrar"));
  return {
    ws: ps.map((p) => getComputedStyle(p).whiteSpace),
    clipped: ps.map((p) => p.scrollHeight - p.clientHeight),
    btnVisible: btns.filter((b) => b.offsetParent !== null).length,
  };
});
ok("PRINT: descripción sale completa (sin recorte)", printInfo.ws.every((w) => w === "normal") && printInfo.clipped.every((c) => c < 3), JSON.stringify(printInfo));
ok("PRINT: botones «mostrar más/menos» ocultos", printInfo.btnVisible === 0);
await page.emulateMedia({ media: null });

// PDF real tamaño oficio, 1 página
const pdfPath = SHOTS + "/qa-v12-oficio.pdf";
await page.pdf({ path: pdfPath, printBackground: true, preferCSSPageSize: true });
const raw = readFileSync(pdfPath, "latin1");
const nPages = (raw.match(/\/Type\s*\/Page[^s]/g) || []).length;
const mb = raw.match(/MediaBox\s*\[\s*([\d.]+)\s+([\d.]+)\s+([\d.]+)\s+([\d.]+)\s*\]/);
const wPt = mb ? +mb[3] : 0, hPt = mb ? +mb[4] : 0;
ok("PDF impreso: 1 página", nPages === 1, `páginas=${nPages}`);
ok("PDF impreso: tamaño oficio 216×356mm", Math.abs(wPt - 612.28) < 2 && Math.abs(hPt - 1009.13) < 2, `${wPt}×${hPt}pt`);

// captura pantalla de la hoja
await page.screenshot({ path: SHOTS + "/qa-v12-pdf-hoja.png", fullPage: true });

// ── 4. Sin adicionales → la sección no se imprime ────────────────────────
await page.goto(`${BASE}/interno/panel/${qid}`, { waitUntil: "networkidle" });
const secEx2 = page.locator('section:has(h2:text-is("Adicionales"))');
await secEx2.locator('button[aria-label="Eliminar fila 1"]').click();
await page.waitForTimeout(200);
await Promise.all([page.waitForLoadState("networkidle"), page.click('button:has-text("Guardar cambios")')]);
await page.waitForTimeout(1200);
await page.goto(`${BASE}/interno/panel/${qid}/pdf`, { waitUntil: "networkidle" });
await page.waitForTimeout(600);
const noExtras = await page.evaluate(() => {
  const t = (document.querySelector(".sheet")?.textContent || "").toLowerCase();
  return { hasTitle: t.includes("adicionales sugeridos"), hasNote: t.includes("no incluyen iva"), hasSuggest: t.includes("marcan la diferencia") };
});
ok("PDF sin adicionales: sección oculta", !noExtras.hasTitle && !noExtras.hasNote && !noExtras.hasSuggest, JSON.stringify(noExtras));
await page.screenshot({ path: SHOTS + "/qa-v12-pdf-sin-adicionales.png", fullPage: true });

// ── Limpieza: eliminar la cotización de prueba ───────────────────────────
await page.goto(BASE + "/interno/panel", { waitUntil: "networkidle" });
const rowQA = page.locator("tr", { hasText: "QA Ronda v1.2" });
await rowQA.locator('button[aria-label^="Eliminar cotización"]').first().click();
await page.waitForTimeout(1000);
const stillThere = await page.locator("tr", { hasText: "QA Ronda v1.2" }).count();
ok("Limpieza: cotización de prueba eliminada", stillThere === 0);

// sitio público intacto
for (const p of ["/", "/cotizador"]) {
  const r = await page.request.get(BASE + p);
  ok(`Público ${p} = 200`, r.status() === 200, `status=${r.status()}`);
}

const realErrors = consoleErrors.filter((e) => !e.includes("favicon") && !e.includes("Download the React DevTools"));
ok("Consola sin errores", realErrors.length === 0, realErrors.slice(0, 3).join(" | "));

console.log(`\nRESULTADO: ${pass} PASS / ${fail} FAIL`);
await browser.close();
process.exit(fail ? 1 : 0);
