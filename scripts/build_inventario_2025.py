#!/usr/bin/env python3
# build_inventario_2025.py — Genera el Excel entregable del inventario ENIGMA 2025
# organizado por categorías (alineadas al cotizador interno y a la web).
#
# Uso: python3 scripts/build_inventario_2025.py
# Fuente: upload/INVENTARIO 20 NOVIEMBRE 2025.xlsx (hojas Hoja1, pendiente en calle, DAÑADAS)
# Clasificación: scripts/inventario_mapping.json (fila → categoría, nombre sugerido, nota)

import json
import os
import sys

XLSX_SKILL_DIR = "/home/z/my-project/skills/xlsx"
for sub in [XLSX_SKILL_DIR, os.path.join(XLSX_SKILL_DIR, "templates")]:
    if sub not in sys.path:
        sys.path.insert(0, sub)

import base  # noqa: E402  (design tokens + helpers del skill xlsx)
from openpyxl import Workbook  # noqa: E402
from openpyxl.styles import Font, Alignment, PatternFill  # noqa: E402
from openpyxl.worksheet.datavalidation import DataValidation  # noqa: E402
from openpyxl.utils import get_column_letter  # noqa: E402

base.use_palette_explicit("chanel")  # negro tinta + dorado champán = marca ENIGMA
from base import (  # noqa: E402
    FONT_NAME, HEADER_BOLD, PRIMARY, PRIMARY_LIGHT, ACCENT_POSITIVE,
    ACCENT_NEGATIVE, ACCENT_WARNING, NEUTRAL_900, NEUTRAL_600,
    font_body, font_caption, font_subheader, setup_sheet, style_header_row,
    style_data_row, style_total_row,
)

SRC = "/home/z/my-project/upload/INVENTARIO 20 NOVIEMBRE 2025.xlsx"
RAW_JSON = "/tmp/inventario_raw.json"
MAP_JSON = "/home/z/my-project/scripts/inventario_mapping.json"
OUT = "/home/z/my-project/download/ENIGMA_Inventario_2025_por_categorias.xlsx"

# ── Categorías (mismas del cotizador interno) ───────────────────────────────
CAT_ORDER = [
    ("sonido-profesional", "Sonido profesional", "Sonido"),
    ("monitoreo", "Monitoreo e in-ear", "Sonido"),
    ("ilum-escenario", "Iluminación de escenario", "Iluminación"),
    ("ilum-ambiental", "Iluminación ambiental", "Iluminación"),
    ("pantallas-led", "Pantallas LED", "Pantallas"),
    ("efectos", "Efectos especiales", "Efectos"),
    ("dj-booth", "DJ Booth", "DJ"),
    ("pistas", "Pistas de baile y pasarela", "Tarimas y escenario"),
    ("tarimas", "Tarimas y plataformas", "Tarimas y escenario"),
    ("estructuras", "Estructuras", "Tarimas y escenario"),
    ("backdrop", "Backdrop y cortinas", "Tarimas y escenario"),
    ("energia", "Energía", "Soporte técnico"),
    ("otros", "Otros", "Soporte técnico"),
]
CAT_LABEL = {k: lbl for k, lbl, _ in CAT_ORDER}
CAT_WEB = {k: web for k, _, web in CAT_ORDER}
WEB_ORDER = ["Sonido", "Iluminación", "Pantallas", "Efectos", "DJ", "Tarimas y escenario", "Soporte técnico"]

ESTADOS = ["Disponible", "Sin stock", "Dañado", "En calle", "Pendiente", "Por comprar"]

# ── 1) Leer fuente + clasificación ──────────────────────────────────────────
raw = json.load(open(RAW_JSON, encoding="utf-8"))
mapping = json.load(open(MAP_JSON, encoding="utf-8"))

records = []
for it in raw:
    row = str(it["row"])
    cat, norm, nota = mapping.get(row, ("otros", None, "CLASIFICAR A MANO"))
    name = it["name"].strip()
    qty = int(it["qty"] or 0)
    low = name.lower()
    if "(dañ" in low or "dañados" in low or "(mal" in low or "(malos)" in low:
        estado = "Dañado"
    elif "(pendiente" in low:
        estado = "Pendiente"
    else:
        estado = "Disponible" if qty > 0 else "Sin stock"
    records.append({
        "cat": cat, "item": norm or name, "orig": name, "qty": qty,
        "estado": estado, "web": "Sí" if estado == "Disponible" and cat != "otros" else "",
        "nota": nota or "",
    })

# Hoja 'pendiente en calle' → En calle
records += [
    {"cat": "sonido-profesional", "item": "Micrófonos (4) — donde Javier", "orig": "4 microfonos donde javier",
     "qty": 4, "estado": "En calle", "web": "", "nota": "hoja 'pendiente en calle' del original: fuera de bodega"},
    {"cat": "monitoreo", "item": "Monitor Yorkville", "orig": "1 YORKVILLE",
     "qty": 1, "estado": "En calle", "web": "", "nota": "hoja 'pendiente en calle' del original: fuera de bodega"},
    {"cat": "sonido-profesional", "item": "Bajo sencillo JBL (módulo)", "orig": "1 MODULO BAJO JBL SENCILLO",
     "qty": 1, "estado": "En calle", "web": "", "nota": "hoja 'pendiente en calle' del original: fuera de bodega"},
]
# Hoja 'DAÑADAS' (sección COMPRAS) → Por comprar
records += [
    {"cat": "energia", "item": "UPS (reposición)", "orig": "UPS",
     "qty": 1, "estado": "Por comprar", "web": "", "nota": "hoja 'DAÑADAS / COMPRAS' del original"},
    {"cat": "ilum-ambiental", "item": "Cargador tipo C para pin spot", "orig": "CARGADOR TIPO C PARA PIN SPOT",
     "qty": 1, "estado": "Por comprar", "web": "", "nota": "hoja 'DAÑADAS / COMPRAS' del original"},
]

cat_rank = {k: i for i, (k, _, _) in enumerate(CAT_ORDER)}
records.sort(key=lambda r: (cat_rank[r["cat"]],))
print(f"Registros totales: {len(records)}")

# ── 2) Hoja maestra ─────────────────────────────────────────────────────────
wb = Workbook()
ws = wb.active
ws.title = "INVENTARIO 2025"
ws.sheet_properties.tabColor = PRIMARY
LAST_COL = 11  # B..K

setup_sheet(ws, title="Inventario ENIGMA Producciones — 2025 (organizado por categorías)", last_col=LAST_COL)
ws.row_dimensions[3].height = 16
c3 = ws.cell(row=3, column=2,
             value=f"Fuente: 'INVENTARIO 20 NOVIEMBRE 2025.xlsx' · {len(records)} registros · "
                   "Complete las 2 columnas sombreadas: Precio alquiler día (COP) y ¿En web?. "
                   "El nombre original quedó como referencia.")
c3.font = font_caption()

HEADERS = ["ID", "Categoría", "Servicio web", "Ítem (nombre sugerido)", "Nombre original (2025)",
           "Cant.", "Estado", "Precio alquiler día (COP)", "¿En web?", "Notas / especificaciones"]
for col, h in enumerate(HEADERS, 2):
    ws.cell(row=4, column=col, value=h)
style_header_row(ws, 4, 2, LAST_COL)

DATA_START = 5
for i, r in enumerate(records):
    rn = DATA_START + i
    vals = [f"INV-{i+1:03d}", CAT_LABEL[r["cat"]], CAT_WEB[r["cat"]], r["item"], r["orig"],
            r["qty"], r["estado"], None, r["web"], r["nota"]]
    for col, v in enumerate(vals, 2):
        ws.cell(row=rn, column=col, value=v)
    style_data_row(ws, rn, 2, LAST_COL, i)
    # Alineaciones y formatos
    for col, align in [(2, "center"), (7, "center"), (8, "center"), (10, "center")]:
        ws.cell(row=rn, column=col).alignment = Alignment(horizontal=align, vertical="center")
    ws.cell(row=rn, column=9).alignment = Alignment(horizontal="right", vertical="center")
    ws.cell(row=rn, column=9).number_format = '"$"#,##0'
    for col in (5, 6, 11):
        ws.cell(row=rn, column=col).alignment = Alignment(horizontal="left", vertical="center", wrap_text=True)
    # Color del estado según disponibilidad (solo colores de acento)
    est = r["estado"]
    color = {"Disponible": ACCENT_POSITIVE, "Dañado": ACCENT_NEGATIVE,
             "En calle": ACCENT_WARNING, "Por comprar": ACCENT_WARNING,
             "Pendiente": ACCENT_WARNING}.get(est, NEUTRAL_600)
    ws.cell(row=rn, column=8).font = Font(name=FONT_NAME, size=11, color=color, bold=HEADER_BOLD)
    # Categoría destacada
    ws.cell(row=rn, column=3).font = Font(name=FONT_NAME, size=11, color=PRIMARY, bold=HEADER_BOLD)
    # Columnas para diligenciar (fondo champán claro del sistema)
    fill_fill = PatternFill("solid", fgColor=PRIMARY_LIGHT)
    ws.cell(row=rn, column=9).fill = fill_fill
    if not r["web"]:
        ws.cell(row=rn, column=10).fill = fill_fill

DATA_END = DATA_START + len(records) - 1

# Validaciones (listas desplegables)
dv_cat = DataValidation(type="list", formula1='"' + ",".join(lbl for _, lbl, _ in CAT_ORDER) + '"',
                        allow_blank=True, showDropDown=False)
dv_est = DataValidation(type="list", formula1='"' + ",".join(ESTADOS) + '"',
                        allow_blank=True, showDropDown=False)
dv_web = DataValidation(type="list", formula1='"Sí,No"', allow_blank=True, showDropDown=False)
for dv, col in [(dv_cat, "C"), (dv_est, "H"), (dv_web, "J")]:
    ws.add_data_validation(dv)
    dv.add(f"{col}{DATA_START}:{col}{DATA_END}")

# Anchos de columna (A = margen)
for col, w in {"B": 10, "C": 24, "D": 17, "E": 38, "F": 32, "G": 7, "H": 13, "I": 16, "J": 9, "K": 38}.items():
    ws.column_dimensions[col].width = w

ws.freeze_panes = "D5"
ws.auto_filter.ref = f"B4:K{DATA_END}"

# ── 3) Hoja RESUMEN (fórmulas vivas) ────────────────────────────────────────
rs = wb.create_sheet("RESUMEN")
rs.sheet_properties.tabColor = ACCENT_POSITIVE
R_LAST = 8  # B..H
setup_sheet(rs, title="Resumen por categorías (se actualiza solo)", last_col=R_LAST)
R_HEAD = ["Categoría", "Servicio web", "Ítems", "Unidades con stock", "Fuera de servicio",
          "Ítems con precio", "% precios completos"]
for col, h in enumerate(R_HEAD, 2):
    rs.cell(row=4, column=col, value=h)
style_header_row(rs, 4, 2, R_LAST)

SHEET_REF = "'INVENTARIO 2025'"
rng_cat = f"{SHEET_REF}!$C${DATA_START}:$C${DATA_END}"
rng_qty = f"{SHEET_REF}!$G${DATA_START}:$G${DATA_END}"
rng_est = f"{SHEET_REF}!$H${DATA_START}:$H${DATA_END}"
rng_pre = f"{SHEET_REF}!$I${DATA_START}:$I${DATA_END}"

row = 5
for idx, (key, lbl, web) in enumerate(CAT_ORDER):
    rs.cell(row=row, column=2, value=lbl)
    rs.cell(row=row, column=3, value=web)
    rs.cell(row=row, column=4, value=f'=COUNTIF({rng_cat},$B{row})')
    rs.cell(row=row, column=5, value=f'=SUMIF({rng_cat},$B{row},{rng_qty})')
    rs.cell(row=row, column=6, value=(f'=COUNTIFS({rng_cat},$B{row},{rng_est},"Dañado")'
                                      f'+COUNTIFS({rng_cat},$B{row},{rng_est},"Por comprar")'
                                      f'+COUNTIFS({rng_cat},$B{row},{rng_est},"Pendiente")'))
    rs.cell(row=row, column=7, value=f'=COUNTIFS({rng_cat},$B{row},{rng_pre},"<>")')
    rs.cell(row=row, column=8, value=f'=IFERROR($G{row}/$D{row},0)')
    style_data_row(rs, row, 2, R_LAST, idx)
    for col in range(4, 8):
        rs.cell(row=row, column=col).alignment = Alignment(horizontal="center", vertical="center")
        rs.cell(row=row, column=col).number_format = "#,##0"
    rs.cell(row=row, column=8).alignment = Alignment(horizontal="center", vertical="center")
    rs.cell(row=row, column=8).number_format = "0%"
    row += 1

TOT = row
rs.cell(row=TOT, column=2, value="TOTAL")
rs.cell(row=TOT, column=4, value=f"=SUM(D5:D{TOT-1})")
rs.cell(row=TOT, column=5, value=f"=SUM(E5:E{TOT-1})")
rs.cell(row=TOT, column=6, value=f"=SUM(F5:F{TOT-1})")
rs.cell(row=TOT, column=7, value=f"=SUM(G5:G{TOT-1})")
rs.cell(row=TOT, column=8, value=f"=IFERROR($G{TOT}/$D{TOT},0)")
style_total_row(rs, TOT, 2, R_LAST)
for col in range(4, 8):
    rs.cell(row=TOT, column=col).alignment = Alignment(horizontal="center", vertical="center")
    rs.cell(row=TOT, column=col).number_format = "#,##0"
rs.cell(row=TOT, column=8).alignment = Alignment(horizontal="center", vertical="center")
rs.cell(row=TOT, column=8).number_format = "0%"

for col, w in {"B": 26, "C": 19, "D": 9, "E": 19, "F": 17, "G": 15, "H": 19}.items():
    rs.column_dimensions[col].width = w

# ── 4) Hoja GUÍA ────────────────────────────────────────────────────────────
gs = wb.create_sheet("GUÍA")
gs.sheet_properties.tabColor = NEUTRAL_600
G_LAST = 4  # B..D
setup_sheet(gs, title="Cómo completar este archivo", last_col=G_LAST)

r = 4
def section(title_text):
    global r
    gs.merge_cells(start_row=r, start_column=2, end_row=r, end_column=G_LAST)
    cell = gs.cell(row=r, column=2, value=title_text)
    cell.font = font_subheader()
    gs.row_dimensions[r].height = 24
    r += 1

def line(a, b="", c="", idx=0):
    global r
    gs.cell(row=r, column=2, value=a)
    gs.cell(row=r, column=3, value=b)
    gs.cell(row=r, column=4, value=c)
    style_data_row(gs, r, 2, G_LAST, idx)
    for col in (2, 3, 4):
        gs.cell(row=r, column=col).alignment = Alignment(horizontal="left", vertical="top", wrap_text=True)
    r += 1

section("1 · PASOS PARA COMPLETAR (15–20 min)")
line("Paso 1", "Revise la columna Cant. y corrija las cantidades que no coincidan (el original tenía muchas casillas en 0).", "", 0)
line("Paso 2", "Llene la columna Precio alquiler día (COP) de los equipos disponibles: el valor que cobra POR DÍA por unidad. La pantalla LED se puede cotizar por metro.", "", 1)
line("Paso 3", "Marque ¿En web? con Sí en los equipos que QUIERE mostrar públicamente en las páginas de servicios (dejamos Sí sugerido en los disponibles).", "", 2)
line("Paso 4", "Corrija la Categoría si alguna quedó mal (lista desplegable) y use Notas para marca, referencia, potencia o aclaraciones.", "", 3)

section("2 · LEYENDA DE ESTADOS")
line("Disponible", "Está en bodega y se puede alquilar (cantidad > 0).", "", 0)
line("Sin stock", "El equipo existe pero hoy está en 0 en el inventario original.", "", 1)
line("Dañado", "Marcado como dañado/malo en el archivo original (repuesto o reparación).", "", 2)
line("En calle", "Aparece en la hoja 'pendiente en calle': está fuera de la bodega (p. ej. micrófonos donde Javier).", "", 3)
line("Pendiente", "Pendiente de medir/confirmar en el original.", "", 4)
line("Por comprar", "Aparece en la hoja 'DAÑADAS' bajo COMPRAS: reposición pendiente.", "", 5)

section("3 · CATEGORÍAS → SECCIONES DE LA WEB")
line("Categoría", "Sección de la web que alimenta", "Observación", 0)
gs.cell(row=r-1, column=2).font = font_subheader()
i = 1
for key, lbl, web in CAT_ORDER:
    obs = {
        "sonido-profesional": "Line array, bajos, cabinas, micrófonos, consolas",
        "monitoreo": "Monitores de piso, in-ear, plantas de bajo",
        "ilum-escenario": "Robóticas, Optiled, Par LED, consolas de luces",
        "ilum-ambiental": "Canastos, feria, Edison, pin spots, navidad",
        "pantallas-led": "Pantalla por metros, procesadores, accesorios",
        "efectos": "Humo, CO2, láseres, burbujas, volcanes",
        "dj-booth": "Mesas DJ, consolas Pro DJ, controlador",
        "pistas": "Pista de vidrio y tableros",
        "tarimas": "Tableros, tijeras, escaleras",
        "estructuras": "Truss, parales, techos, rigging",
        "backdrop": "Telas negras/blancas de escenario",
        "energia": "Distro, boas, UPS, puentes (no se publica, es soporte)",
        "otros": "Herramientas y varios (no se publica)",
    }[key]
    line(lbl, web, obs, i)
    i += 1

section("4 · QUÉ HAGO MAÑANA CON ESTE ARCHIVO")
line("1", "Me lo comparte de vuelta y exporto el inventario con precios al cotizador interno (/interno) — quedará igual al actual pero con sus precios reales.", "", 0)
line("2", "Actualizo las páginas de servicios de la web con los equipos reales que marcó con Sí en ¿En web?.", "", 1)
line("3", "Ajustamos cotizaciones y catálogo con la información definitiva.", "", 2)

section("5 · NOTAS SOBRE EL ARCHIVO ORIGINAL")
line("•", "El nombre del archivo dice '20 NOVIEMBRE 2025' pero el encabezado interno decía '29 enero de 2025'.", "", 0)
line("•", "El original tenía columnas 1–6 (desglose por ubicación). Se tomó 'Cantidad' como total; el único desglose distinto (Optiled PL4x50W: 2 + 6) quedó en Notas.", "", 1)
line("•", "Los ítems con texto 'por confirmar' en Notas tienen nombre o categoría dudosa: corríjalos si conoce el equipo.", "", 2)
line("•", "No se eliminó ningún registro: los 252 del listado principal + 3 'en calle' + 2 'por comprar' = %d filas." % len(records), "", 3)

for col, w in {"B": 22, "C": 46, "D": 52}.items():
    gs.column_dimensions[col].width = w

# ── 5) Guardar + verificación semántica ─────────────────────────────────────
wb.properties.creator = "Z.ai"
os.makedirs(os.path.dirname(OUT), exist_ok=True)
wb.save(OUT)

src_units = sum(int(x["qty"] or 0) for x in raw)
out_units = sum(r["qty"] for r in records if r["estado"] not in ("Por comprar",))
print(f"OK → {OUT}")
print(f"Filas: {len(records)} (esperado 257) | Unidades fuente: {src_units} | Unidades entregadas (sin 'por comprar'): {out_units}")
per_cat = {}
for rec in records:
    per_cat[rec["cat"]] = per_cat.get(rec["cat"], 0) + 1
for k, lbl, _ in CAT_ORDER:
    print(f"  {lbl:32s} {per_cat.get(k, 0):3d} ítems")
