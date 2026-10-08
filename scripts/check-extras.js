// Chequea el subtotal de la sección Adicionales en el editor abierto
(async () => {
  const sections = [...document.querySelectorAll("section")];
  const extras = sections.find((s) => s.textContent.includes("Adicionales"));
  const m = extras?.textContent.match(/Subtotal Adicionales:\s*([\d.,]+)/);
  const ta = [...document.querySelectorAll('textarea[aria-label="Descripción del ítem 1"]')][1];
  const pi = [...document.querySelectorAll('input[aria-label="Valor unitario del ítem 1"]')][1];
  return JSON.stringify({
    subtotal: m ? m[1] : "no-match",
    taVal: ta?.value ?? null,
    piVal: pi?.value ?? null,
  });
})()
