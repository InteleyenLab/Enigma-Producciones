# Verifica el PDF generado: tamaño de página, enlaces incrustados y texto.
import fitz  # PyMuPDF

doc = fitz.open("/home/z/my-project/download/prueba-pdf-generado.pdf")
print("Páginas:", len(doc))
page = doc[0]
w, h = page.rect.width, page.rect.height
print(f"Tamaño: {w:.0f} x {h:.0f} pt (oficio = 612 x 1009)")

links = page.get_links()
print("Enlaces incrustados:", len(links))
for l in links:
    print("  →", l.get("uri"), "| zona y:", round(l["from"].y0), "-", round(l["from"].y1))

text = page.get_text()
print("Tiene 'mostrar más...':", "mostrar más" in text)
print("Tiene 'Cotización No.#1586':", "No.#1586" in text)
print("Tiene 'Carlos Puello':", "Carlos Puello" in text)
# La descripción larga NO debe salir completa
print("Descripción completa visible (NO debería):", "mejor calidad" in text)
# Muestra el fragmento de la fila RCF
import re
m = re.search(r"4 opciones[^\n]*", text)
print("Fila RCF:", m.group(0) if m else "—")
doc.close()
