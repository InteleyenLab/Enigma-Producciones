"""Extrae las fotos reales del portafolio ENIGMA (PDF) para usarlas en la webapp."""
import fitz  # PyMuPDF
import os

PDF = "/home/z/my-project/upload/Portafolio enigma 2026_compressed.pdf"
OUT = "/home/z/my-project/public/images/gallery"
os.makedirs(OUT, exist_ok=True)

doc = fitz.open(PDF)
count = 0
seen = set()
for page_num in range(len(doc)):
    page = doc[page_num]
    for img_index, img in enumerate(page.get_images(full=True)):
        xref = img[0]
        if xref in seen:
            continue
        seen.add(xref)
        pix = fitz.Pixmap(doc, xref)
        if pix.n - pix.alpha > 3:  # CMYK -> RGB
            pix = fitz.Pixmap(fitz.csRGB, pix)
        # Filtrar imágenes muy pequeñas (logos, iconos)
        if pix.width < 300 or pix.height < 300:
            continue
        name = f"portafolio_p{page_num+1}_{img_index}.jpg"
        path = os.path.join(OUT, name)
        pix.save(path)
        kb = os.path.getsize(path) // 1024
        print(f"OK {name}  {pix.width}x{pix.height}  {kb}KB")
        count += 1
print(f"\nTotal extraidas: {count}")
