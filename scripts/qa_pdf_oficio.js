// Verifica que el @page size oficio (216×356mm) se aplique al imprimir
// con preferCSSPageSize: true (como hace Chrome al «Guardar como PDF»).
// Uso: bun scripts/qa_pdf_oficio.js <url-pdf> <salida.pdf>
import { chromium } from "playwright";

const url = process.argv[2] || "http://localhost:3000/interno/panel/TEST/pdf";
const out = process.argv[3] || "/home/z/my-project/scripts/shots/qa-cotizacion-oficio-real.pdf";

(async () => {
  const browser = await chromium.launch();
  const ctx = await browser.newContext();
  const page = await ctx.newPage();

  // Reutiliza la cookie de sesión generada en el navegador del QA
  const cookies = [
    {
      name: "enigma_interno_session",
      value: process.env.INT_SESSION || "",
      domain: "localhost",
      path: "/",
      httpOnly: true,
      sameSite: "Lax",
    },
  ];
  await ctx.addCookies(cookies);
  await page.goto(url, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.pdf({
    path: out,
    printBackground: true,
    preferCSSPageSize: true, // ← clave: respeta @page { size: 216mm 356mm }
  });
  await browser.close();
  console.log("PDF generado con preferCSSPageSize →", out);
})();
