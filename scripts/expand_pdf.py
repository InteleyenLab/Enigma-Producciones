#!/usr/bin/env python3
# expand_pdf.py — Convierte el PDF «plano» de la hoja de cotización en un PDF
# INTERACTIVO por capas (OCG, Optional Content Groups):
#
#   · Cada fila con descripción recortada reserva en la hoja el alto de su
#     texto completo (lo deja el HTML al imprimir).
#   · Este script dibuja el texto completo DENTRO de ese espacio como una
#     CAPA OCULTA, cubre la línea recortada con el color de la fila y añade
#     «mostrar menos...» al final.
#   · El «mostrar más...» impreso se convierte en una acción SetOCGState que
#     ACTIVA la capa (aparece el texto completo en su propio cuadro, sin
#     enlaces ni saltos); «mostrar menos...» la DESACTIVA.
#
# La geometría de cada fila se toma del PROPIO PDF (la etiqueta «mostrar
# más...» se localiza con búsqueda de texto), así que pequeñas diferencias de
# maquetación entre el navegador y el PDF no afectan la posición.
#
# Uso: python3 expand_pdf.py <raw.pdf> <out.pdf> <payload.json> <dir_fuentes>

import json
import sys

import fitz  # PyMuPDF

PT = 0.75  # 1 px CSS (96 dpi) = 0.75 pt

GOLD = (0xA8 / 255, 0x84 / 255, 0x1C / 255)  # #a8841c (enlaces)
INK = (0x22 / 255, 0x22 / 255, 0x22 / 255)  # #222222 (texto celdas)

MAS = "mostrar más..."
MENOS = "mostrar menos..."


def parse_color(value, fallback):
    """Convierte '#rrggbb' o 'rgb(r, g, b)' a tupla 0-1."""
    s = (value or "").strip().lower()
    try:
        if s.startswith("#"):
            h = s[1:]
            if len(h) == 3:
                h = "".join(c * 2 for c in h)
            return tuple(int(h[i : i + 2], 16) / 255 for i in (0, 2, 4))
        if s.startswith("rgb"):
            inner = s[s.index("(") + 1 : s.index(")")]
            parts = [p.strip() for p in inner.split(",")]
            vals = []
            for p in parts[:3]:
                vals.append(float(p[:-1]) / 255 if p.endswith("%") else float(p) / 255)
            return tuple(vals)
    except Exception:
        pass
    return fallback


def add_switch(page, rect, state, ocg, oc_member=False):
    """Crea DIRECTAMENTE la anotación /Link con acción SetOCGState (el
    interruptor de la capa). No depende de enlaces previos del navegador:
    Chromium omite los <a> cuyo ancla no existe, así que la anotación se
    escribe a mano con update_object y se añade a /Annots de la página."""
    doc = page.parent
    xref = doc.get_new_xref()
    H = page.rect.height
    # /Rect usa origen abajo-izquierda: voltear la Y de PyMuPDF (arriba-izq.)
    y_low, y_high = H - rect.y1, H - rect.y0
    rect_arr = f"[{rect.x0:.2f} {min(y_low, y_high):.2f} {rect.x1:.2f} {max(y_low, y_high):.2f}]"
    oc = f" /OC {ocg} 0 R" if oc_member else ""  # «mostrar menos...» se oculta con su capa
    doc.update_object(
        xref,
        f"<< /Type /Annot /Subtype /Link /Rect {rect_arr} /Border [0 0 0] /F 4 "
        f"/A << /S /SetOCGState /State [{state} {ocg} 0 R] >>{oc} >>",
    )
    me = f"{xref} 0 R"
    kind, val = doc.xref_get_key(page.xref, "Annots")
    if kind == "array":
        inner = (val or "").strip()
        if inner.endswith("]") and len(inner) > 1:
            doc.xref_set_key(page.xref, "Annots", f"{inner[:-1].rstrip()} {me}]")
        else:
            doc.xref_set_key(page.xref, "Annots", f"[{me}]")
    elif kind == "xref":
        arr_xref = int((val or "0").split()[0])
        obj = doc.xref_object(arr_xref, compressed=True).strip()
        if obj.endswith("]") and len(obj) > 1:
            doc.update_object(arr_xref, f"{obj[:-1].rstrip()} {me}]")
        else:
            doc.update_object(arr_xref, f"[{me}]")
    else:
        doc.xref_set_key(page.xref, "Annots", f"[{me}]")
    return True


def line_rect_in_pdf(page, hit, cell):
    """Rect real del renglón recortado: une todos los spans del PDF que
    comparten línea con la etiqueta y caen dentro del ancho de la celda."""
    y0, y1 = hit.y0, hit.y1
    for b in page.get_text("dict")["blocks"]:
        for ln in b.get("lines", []):
            for sp in ln["spans"]:
                sy0, sy1 = sp["bbox"][1], sp["bbox"][3]
                if sy1 < hit.y0 - 1.2 or sy0 > hit.y1 + 1.2:  # otro renglón
                    continue
                sx0 = sp["bbox"][0]
                if sx0 < cell.x0 - 4 or sx0 > cell.x1 + 4:  # otra columna
                    continue
                y0 = min(y0, sy0)
                y1 = max(y1, sy1)
    return fitz.Rect(cell.x0, y0, cell.x1, y1)


def _compact_find(page, needle_norm):
    """Búsqueda a nivel de CARÁCTER tolerante al letter-spacing: el tracking
    de CSS parte el texto en el PDF («mostra r má s...») y search_for() no lo
    encuentra. Reconstruye el texto compacto de cada span (sin espacios) y
    mapea la coincidencia de vuelta a los bbox reales de los caracteres."""
    hits = []
    for block in page.get_text("rawdict")["blocks"]:
        for line in block.get("lines", []):
            for span in line.get("spans", []):
                chars = span.get("chars") or []
                if not chars:
                    continue
                compact = []
                keep = []  # char en la misma posición de `compact`
                for ch in chars:
                    if ch["c"].isspace():
                        continue
                    compact.append(ch["c"].lower())
                    keep.append(ch)
                text = "".join(compact)
                start = 0
                while True:
                    i = text.find(needle_norm, start)
                    if i < 0:
                        break
                    first, last = keep[i], keep[i + len(needle_norm) - 1]
                    hits.append(
                        fitz.Rect(
                            min(first["bbox"][0], last["bbox"][0]),
                            min(first["bbox"][1], last["bbox"][1]),
                            max(first["bbox"][2], last["bbox"][2]),
                            max(first["bbox"][3], last["bbox"][3]),
                        )
                    )
                    start = i + len(needle_norm)
    return hits


def find_labels(page):
    """Rects de las etiquetas «mostrar más...» impresas. Vía rápida: búsqueda
    nativa de PyMuPDF; si el letter-spacing la rompe, escaneo compacto."""
    hits = page.search_for(MAS)
    if hits:
        return hits
    return _compact_find(page, MAS.replace(" ", "").replace("...", "").lower())  # «mostrarmás»


def main():
    if len(sys.argv) < 5:
        print("uso: expand_pdf.py <raw.pdf> <out.pdf> <payload.json> <dir_fuentes>")
        return 2
    raw_pdf, out_pdf, payload_json, fonts = sys.argv[1:5]

    with open(payload_json, encoding="utf-8") as fh:
        payload = json.load(fh)
    rows = payload.get("rows") or []

    doc = fitz.open(raw_pdf)
    if doc.page_count == 0 or not rows:
        doc.save(out_pdf, garbage=3, deflate=True)
        print(f"[expand] sin filas que expandir ({doc.page_count} pág.) — PDF copiado tal cual")
        return 0

    fsemi = fitz.Font(fontfile=f"{fonts}/Inter-600.ttf")

    # ── Calibración px→pt (título «Cotización» como referencia). Solo se usa
#    para el eje X y la escala; la Y de cada fila sale del propio PDF. ──
    s, dx = 1.0, 0.0
    calib = payload.get("calib")
    calib_text = (payload.get("calibText") or "").strip()
    if calib and calib_text:
        x, y, w, h = calib
        target = fitz.Rect(x * PT, y * PT, (x + w) * PT, (y + h) * PT)
        hits = doc[0].search_for(calib_text)
        if hits:
            hit = min(hits, key=lambda r: r.y0)  # el título es el de más arriba
            s = hit.width / max(target.width, 0.01)
            if abs(s - 1) > 0.02:
                print(f"[calib] aviso: escala {s:.3f} ≠ 1 — se compensa")
            else:
                s = 1.0
            dx = hit.x0 - target.x0 * s
            print(f"[calib] dx={dx:.2f}pt escala={s:.3f}")
        else:
            print("[calib] no encontré el título — uso offset X 0")

    def to_pt_x(px):
        return px * PT * s + dx

    # Pool de etiquetas «mostrar más...» impresas (todas las páginas).
    label_hits = []
    for pno in range(doc.page_count):
        for r in find_labels(doc[pno]):
            label_hits.append({"pno": pno, "rect": r, "used": False})
    print(f"[expand] etiquetas «{MAS}» en el PDF: {len(label_hits)} · filas en payload: {len(rows)}")

    ok = skipped = 0
    for row in rows:
        x0 = to_pt_x(row["cell"][0])
        x1 = to_pt_x(row["cell"][0] + row["cell"][2])
        h_reserved = row["cell"][3] * PT * s  # alto reservado (del navegador)

        # 1) Etiqueta de esta fila: hit sin usar con mayor solape horizontal,
        #    ignorando la posición Y exacta (la deriva vertical se absorbe aquí).
        best = None
        best_score = 0.0
        for entry in label_hits:
            if entry["used"]:
                continue
            r = entry["rect"]
            lo, hi = max(r.x0, x0), min(r.x1, x1)
            overlap = max(0.0, hi - lo)
            if overlap <= 0:
                continue
            score = overlap
            if best is None or score > best_score:
                best, best_score = entry, score
        if best is None:
            skipped += 1
            print(f"[expand] aviso: sin etiqueta para fila {row['rowId']} — se omite")
            continue
        best["used"] = True
        page = doc[best["pno"]]
        label_rect = fitz.Rect(best["rect"])

        # 2) Rect real del renglón recortado (desde los spans del PDF)
        cell = fitz.Rect(x0, label_rect.y0, x1, label_rect.y1)
        line = line_rect_in_pdf(page, label_rect, cell)

        # 3) Capa OCG de la fila (arranca OCULTA)
        ocg = doc.add_ocg(f"detalle-{row['rowId']}", on=0)
        if not isinstance(ocg, int) or ocg <= 0:
            for xr, info in (doc.get_ocgs() or {}).items():
                if info.get("name") == f"detalle-{row['rowId']}":
                    ocg = xr
                    break

        bg = parse_color(row.get("bg"), (1, 1, 1))
        ink = parse_color(row.get("color"), INK)

        # 4) Portada del color de la fila sobre «línea recortada + mostrar más...»
        cover = fitz.Rect(line.x0 - 2 * s, line.y0 - 1.2 * s, line.x1 + 2 * s, line.y1 + 1.6 * s)
        page.draw_rect(cover, color=None, fill=bg, oc=ocg)

        # 5) Texto completo dentro del espacio reservado de la celda
        fs = float(row["fontPx"]) * PT * s  # 10 px → 7.5 pt
        lh_ratio = (float(row["lineHeightPx"]) * PT * s) / fs  # ≈ 1.375
        one_line = lh_ratio * fs
        trect = fitz.Rect(
            line.x0, line.y0 - 0.6, line.x1, line.y0 - 0.6 + h_reserved + 2 * s
        )
        rc = page.insert_textbox(
            trect,
            row["full"],
            fontname="InterR",
            fontfile=f"{fonts}/Inter-400.ttf",
            fontsize=fs,
            lineheight=lh_ratio,
            color=ink,
            oc=ocg,
        )
        if rc < 0:
            # métricas ligeramente distintas: reintentar con una línea extra
            trect = fitz.Rect(trect.x0, trect.y0, trect.x1, trect.y1 + one_line)
            rc = page.insert_textbox(
                trect,
                row["full"],
                fontname="InterR",
                fontfile=f"{fonts}/Inter-400.ttf",
                fontsize=fs,
                lineheight=lh_ratio,
                color=ink,
                oc=ocg,
            )
        if rc < 0:
            skipped += 1
            print(f"[expand] aviso: el texto de {row['rowId']} no cupo en su reserva")
            continue
        used_h = trect.height - rc

        # 6) «mostrar menos...» tras el texto (pertenece a la misma capa)
        my = trect.y0 + used_h + 0.5
        tl = fsemi.text_length(MENOS, fontsize=fs)
        lrect = fitz.Rect(trect.x0, my, trect.x0 + tl + 6 * s, my + fs * 1.7)
        page.insert_textbox(
            lrect,
            MENOS,
            fontname="InterS",
            fontfile=f"{fonts}/Inter-600.ttf",
            fontsize=fs,
            color=GOLD,
            oc=ocg,
        )
        page.draw_line(
            fitz.Point(trect.x0, lrect.y1 - 1.1 * s),
            fitz.Point(trect.x0 + tl, lrect.y1 - 1.1 * s),
            color=GOLD,
            width=0.45,
            oc=ocg,
        )

        # 7) «mostrar más...» → activa la capa (ON)
        if add_switch(page, label_rect, "/ON", ocg):
            ok += 1
        # 8) «mostrar menos...» → desactiva la capa (OFF) y se oculta con ella
        add_switch(page, lrect, "/OFF", ocg, oc_member=True)

    doc.save(out_pdf, garbage=3, deflate=True)
    doc.close()
    print(f"[expand] filas expandidas={ok} omitidas={skipped} → {out_pdf}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
