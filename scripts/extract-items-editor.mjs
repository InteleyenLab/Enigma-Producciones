// Cirugía: mover ItemsEditor fuera de QuoteEditor (fix cursor se sale al escribir)
import { readFileSync, writeFileSync } from "fs";

const F = "/home/z/my-project/src/components/interno/quote-editor.tsx";
let c = readFileSync(F, "utf8");

// 1) Extraer el bloque del ItemsEditor interno (comentario + función completa)
const startMark = "  // ── Editor de filas (ítems o adicionales) ──";
const endMark = "  return (\n    <form onSubmit={save}";
const a = c.indexOf(startMark);
const b = c.indexOf(endMark);
if (a < 0 || b < 0 || b < a) { console.error("marcadores internos no encontrados", { a, b }); process.exit(1); }
const innerBlock = c.slice(a, b);
c = c.slice(0, a) + c.slice(b);

// 2) Del bloque interno, extraer el cuerpo JSX: desde "    return (" hasta "    );"
const bodyMatch = innerBlock.match(/\n(    return \(\n[\s\S]*\n    \);\n)/);
if (!bodyMatch) { console.error("cuerpo JSX no encontrado"); process.exit(1); }
const body = bodyMatch[1]; // incluye return ( ... );

// 3) Insertar el cuerpo en el ItemsEditor de módulo (cerrándolo bien)
const headMark = "  accent?: boolean;\n}) {\n\nexport function QuoteEditor({";
if (!c.includes(headMark)) { console.error("marca del header de módulo no encontrada"); process.exit(1); }
c = c.replace(headMark, "  accent?: boolean;\n}) {\n" + body + "}\n\nexport function QuoteEditor({");

// 4) Pasar inventory e ivaRate a los dos usos
const u1 = '          list={items}\n          setList={setItems}\n        />';
if (!c.includes(u1)) { console.error("uso ítems no encontrado"); process.exit(1); }
c = c.replace(u1, '          list={items}\n          setList={setItems}\n          inventory={inventory}\n          ivaRate={ivaRate}\n        />');

const u2 = '          list={extras}\n          setList={setExtras}\n          accent\n        />';
if (!c.includes(u2)) { console.error("uso adicionales no encontrado"); process.exit(1); }
c = c.replace(u2, '          list={extras}\n          setList={setExtras}\n          inventory={inventory}\n          ivaRate={ivaRate}\n          accent\n        />');

writeFileSync(F, c);
console.log("OK — ItemsEditor extraído a módulo, usos actualizados.");
