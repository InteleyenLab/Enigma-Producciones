#!/usr/bin/env python3
"""Regenera el Excel entregable del inventario ENIGMA 2025 tras el rollback
que borró download/. Fuente: scripts/inventario_data.js (13 categorías con
ítems, referencias y estado) — la fuente original (upload/*.xlsx) se perdió,
por lo que la columna Cant. queda para que el usuario la rellene si no
conserva la copia que ya descargó."""
import json, subprocess

OUT = "/home/z/my-project/download/ENIGMA_Inventario_2025_por_categorias.xlsx"

# 1) CATS de inventario_data.js → JSON
raw = subprocess.run(
    ["node", "-e",
     "const d=require('/home/z/my-project/scripts/inventario_data.js');"
     "console.log(JSON.stringify({cats:d.CATS}))"],
    capture_output=True, text=True, check=True).stdout
cats = json.loads(raw)["cats"]

STATUS_MAP = {"ok": "Disponible", "pend": "Por confirmar", "comprado": "Comprado", "dañado": "Dañado"}

import openpyxl
from openpyxl.styles import Font, PatternFill, Alignment, Border, Side
from openpyxl.utils import get_column_letter

INK = "0B0A08"      # negro tinta ENIGMA
GOLD = "C9A227"     # dorado champán
CREAM = "F4EFE4"
SOFT = "16130E"

wb = openpyxl.Workbook()

# ── Hoja INVENTARIO ──────────────────────────────────────────
ws = wb.active
ws.title = "INVENTARIO 2025"
headers = ["ID", "Categoría", "Ítem", "Referencia", "Estado", "Cant.",
           "Precio alquiler día (COP)", "Especificaciones / Notas"]
widths = [10, 24, 34, 44, 16, 8, 24, 60]

ws.merge_cells("A1:H1")
c = ws["A1"]
c.value = "ENIGMA Producciones — Inventario 2025 por categorías (v2 regenerada)"
c.font = Font(name="Calibri", size=14, bold=True, color=CREAM)
c.fill = PatternFill("solid", fgColor=INK)
c.alignment = Alignment(horizontal="left", vertical="center", indent=1)
ws.row_dimensions[1].height = 30

ws.merge_cells("A2:H2")
c = ws["A2"]
c.value = ("Llena CANT. (si no conservas la versión anterior) y PRECIO DE ALQUILER POR DÍA. "
           "El resto ya está organizado por categorías del cotizador. Devuélvelo para conectar cotizador + web.")
c.font = Font(size=10, italic=True, color="6D6146")
c.alignment = Alignment(horizontal="left", vertical="center", indent=1, wrap_text=True)
ws.row_dimensions[2].height = 28

hr = 4
thin = Side(style="thin", color="D8CFB8")
border = Border(left=thin, right=thin, top=thin, bottom=thin)
for i, h in enumerate(headers, 1):
    cell = ws.cell(row=hr, column=i, value=h)
    cell.font = Font(bold=True, color=INK, size=10)
    cell.fill = PatternFill("solid", fgColor=GOLD)
    cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
    cell.border = border
    ws.column_dimensions[get_column_letter(i)].width = widths[i - 1]
ws.row_dimensions[hr].height = 26

r = hr + 1
n = 0
for cat in cats:
    for it in cat["items"]:
        n += 1
        estado = STATUS_MAP.get(it.get("status", ""), "Por confirmar")
        specs = " · ".join(it.get("specs", []) or [])
        vals = [f"INV-{n:03d}", cat["label"], it["name"], it.get("ref", ""),
                estado, None, None, specs]
        for i, v in enumerate(vals, 1):
            cell = ws.cell(row=r, column=i, value=v)
            cell.border = border
            cell.font = Font(size=10)
            if i in (1, 5, 6):
                cell.alignment = Alignment(horizontal="center", vertical="center")
            elif i == 7:
                cell.alignment = Alignment(horizontal="right", vertical="center")
                cell.number_format = '"$"#,##0'
                cell.fill = PatternFill("solid", fgColor="FBF6E8")  # columna a llenar
            else:
                cell.alignment = Alignment(vertical="center", wrap_text=(i == 8))
        ws.cell(row=r, column=5).font = Font(size=10, color="8A6B0E")
        r += 1

last = r - 1
ws.auto_filter.ref = f"A{hr}:H{last}"
ws.freeze_panes = f"A{hr+1}"

# ── Hoja RESUMEN ─────────────────────────────────────────────
rs = wb.create_sheet("RESUMEN")
rs.merge_cells("A1:D1")
c = rs["A1"]
c.value = "Resumen por categoría (fórmulas vivas)"
c.font = Font(bold=True, size=13, color=INK)
rs.append([])
rs.append(["Categoría", "Ítems", "Con precio", "% precios completos"])
for i in range(1, 5):
    cell = rs.cell(row=3, column=i)
    cell.font = Font(bold=True, color=INK)
    cell.fill = PatternFill("solid", fgColor=CREAM)
row = 4
for cat in cats:
    rs.cell(row=row, column=1, value=cat["label"])
    rs.cell(row=row, column=2, value=f'=COUNTIF(\'INVENTARIO 2025\'!$B$5:$B${last},A{row})')
    rs.cell(row=row, column=3, value=f"=COUNTIFS('INVENTARIO 2025'!$B$5:$B${last},A{row},'INVENTARIO 2025'!$G$5:$G${last},\"<>\")")
    rs.cell(row=row, column=4, value=f"=IFERROR(C{row}/B{row},0)")
    rs.cell(row=row, column=4).number_format = "0%"
    row += 1
rs.cell(row=row, column=1, value="TOTAL").font = Font(bold=True)
rs.cell(row=row, column=2, value=f"=SUM(B4:B{row-1})").font = Font(bold=True)
rs.cell(row=row, column=3, value=f"=SUM(C4:C{row-1})").font = Font(bold=True)
rs.column_dimensions["A"].width = 30
for col in "BCD":
    rs.column_dimensions[col].width = 12

wb.save(OUT)
print(f"OK → {OUT}")
print(f"Ítems: {n} | Categorías: {len(cats)} | Filas de datos: {hr+1}..{last}")
