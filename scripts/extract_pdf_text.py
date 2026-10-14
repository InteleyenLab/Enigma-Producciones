"""Extrae texto del PDF del portafolio ENIGMA para identificar equipos y contenido."""
import fitz

doc = fitz.open("/home/z/my-project/upload/Portafolio enigma 2026_compressed.pdf")
out = []
for i, page in enumerate(doc):
    text = page.get_text("text").strip()
    out.append(f"===== PAGINA {i+1} =====\n{text}")

with open("/home/z/my-project/scripts/pdf_text.txt", "w", encoding="utf-8") as f:
    f.write("\n\n".join(out))
print("OK - paginas:", len(doc))
