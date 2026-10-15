import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { db } from "@/lib/db";
import { apiSession } from "@/lib/interno-auth";
import { INVENTORY_CATEGORIES } from "@/lib/quote";

// Mapa de normalización de categorías
const CATEGORY_MAP = new Map<string, string>();
for (const cat of INVENTORY_CATEGORIES) {
  CATEGORY_MAP.set(cleanStr(cat.key), cat.key);
  CATEGORY_MAP.set(cleanStr(cat.label), cat.key);
}

// Variaciones y sinónimos del inventario real de ENIGMA
CATEGORY_MAP.set("sonido profesional", "sonido-profesional");
CATEGORY_MAP.set("sonido", "sonido-profesional");
CATEGORY_MAP.set("audio", "sonido-profesional");
CATEGORY_MAP.set("sonido ambiental", "sonido-ambiental");
CATEGORY_MAP.set("cables", "otros");
CATEGORY_MAP.set("repuestos", "otros");
CATEGORY_MAP.set("monitoreo e in-ear", "monitoreo");
CATEGORY_MAP.set("monitoreo", "monitoreo");
CATEGORY_MAP.set("in-ear", "monitoreo");
CATEGORY_MAP.set("iluminacion de escenario", "ilum-escenario");
CATEGORY_MAP.set("iluminación de escenario", "ilum-escenario");
CATEGORY_MAP.set("iluminacion escenario", "ilum-escenario");
CATEGORY_MAP.set("iluminacion ambiental", "ilum-ambiental");
CATEGORY_MAP.set("iluminación ambiental", "ilum-ambiental");
CATEGORY_MAP.set("luces", "ilum-ambiental");
CATEGORY_MAP.set("pantallas led", "pantallas-led");
CATEGORY_MAP.set("pantalla led", "pantallas-led");
CATEGORY_MAP.set("pantallas", "pantallas-led");
CATEGORY_MAP.set("efectos especiales", "efectos");
CATEGORY_MAP.set("efectos", "efectos");
CATEGORY_MAP.set("dj booth", "dj-booth");
CATEGORY_MAP.set("pistas de baile", "pistas");
CATEGORY_MAP.set("pistas de baile y pasarela", "pistas");
CATEGORY_MAP.set("pistas", "pistas");
CATEGORY_MAP.set("tarimas y plataformas", "tarimas");
CATEGORY_MAP.set("tarimas", "tarimas");
CATEGORY_MAP.set("estructuras", "estructuras");
CATEGORY_MAP.set("backdrop y cortinas", "backdrop");
CATEGORY_MAP.set("backdrop", "backdrop");
CATEGORY_MAP.set("energia", "energia");
CATEGORY_MAP.set("energía", "energia");
CATEGORY_MAP.set("otros", "otros");

function cleanStr(s: string): string {
  return (s || "")
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function normalizeCategory(raw: string): string {
  const clean = cleanStr(raw);
  if (CATEGORY_MAP.has(clean)) return CATEGORY_MAP.get(clean)!;
  for (const [k, v] of CATEGORY_MAP.entries()) {
    if (clean === k || clean.includes(k) || k.includes(clean)) return v;
  }
  return "otros";
}

/**
 * Extrae todas las posibles URLs de exportación CSV de un enlace de Google Drive o Google Sheets
 */
function extractCsvExportUrls(inputUrl: string): { csvUrls: string[]; sheetId: string; gid: string } | null {
  const url = inputUrl.trim();
  if (!url) return null;

  // Si ya es un enlace directo de exportación CSV
  if (url.includes("/pub?output=csv") || url.includes("/export?format=csv") || url.includes("out:csv")) {
    return { csvUrls: [url], sheetId: "direct", gid: "0" };
  }

  let sheetId = "";
  let gid = "0";

  // 1. /spreadsheets/d/([a-zA-Z0-9-_]+)
  const sMatch = url.match(/\/spreadsheets(?:\/u\/[0-9]+)?\/d\/([a-zA-Z0-9-_]+)/);
  if (sMatch?.[1]) sheetId = sMatch[1];

  // 2. /file/d/([a-zA-Z0-9-_]+) (enlaces compartidos de Google Drive)
  if (!sheetId) {
    const fMatch = url.match(/\/file\/d\/([a-zA-Z0-9-_]+)/);
    if (fMatch?.[1]) sheetId = fMatch[1];
  }

  // 3. id=([a-zA-Z0-9-_]+)
  if (!sheetId) {
    const idMatch = url.match(/[?&]id=([a-zA-Z0-9-_]+)/);
    if (idMatch?.[1]) sheetId = idMatch[1];
  }

  // 4. Si el usuario pegó directamente el ID de la hoja
  if (!sheetId && /^[a-zA-Z0-9-_]{25,60}$/.test(url)) {
    sheetId = url;
  }

  if (!sheetId) return null;

  const gidMatch = url.match(/[#&?]gid=([0-9]+)/);
  if (gidMatch?.[1]) gid = gidMatch[1];

  // Generamos múltiples alternativas de descarga pública de Google
  const csvUrls = [
    `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv&gid=${gid}`,
    `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv&gid=${gid}`,
    `https://drive.google.com/uc?export=download&id=${sheetId}`,
  ];

  return { csvUrls, sheetId, gid };
}

/**
 * Parsea CSV respetando comillas dobles, saltos de línea y delimitadores (, ; \t)
 */
function parseCsvRows(text: string): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = "";
  let inQuotes = false;

  let delimiter = ",";
  const lines = text.split("\n");
  const sampleLine = lines.find((l) => l.includes(",") || l.includes(";") || l.includes("\t")) || lines[0] || "";
  const commaCount = (sampleLine.match(/,/g) || []).length;
  const semicolonCount = (sampleLine.match(/;/g) || []).length;
  const tabCount = (sampleLine.match(/\t/g) || []).length;
  if (semicolonCount > commaCount && semicolonCount > tabCount) delimiter = ";";
  else if (tabCount > commaCount && tabCount > semicolonCount) delimiter = "\t";

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    const nextChar = text[i + 1];

    if (inQuotes) {
      if (char === '"') {
        if (nextChar === '"') {
          currentCell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        currentCell += char;
      }
    } else {
      if (char === '"') {
        inQuotes = true;
      } else if (char === delimiter) {
        currentRow.push(currentCell.trim());
        currentCell = "";
      } else if (char === "\r") {
        // ignorar
      } else if (char === "\n") {
        currentRow.push(currentCell.trim());
        if (currentRow.some((c) => c.length > 0)) {
          rows.push(currentRow);
        }
        currentRow = [];
        currentCell = "";
      } else {
        currentCell += char;
      }
    }
  }

  if (currentCell.length > 0 || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some((c) => c.length > 0)) {
      rows.push(currentRow);
    }
  }

  return rows;
}

export async function GET(req: NextRequest) {
  if (!(await apiSession(req))) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }

  try {
    const [urlSetting, syncSetting, count] = await Promise.all([
      db.appSetting.findUnique({ where: { key: "google_sheets_url" } }),
      db.appSetting.findUnique({ where: { key: "google_sheets_last_sync" } }),
      db.inventoryItem.count(),
    ]);

    return NextResponse.json({
      sheetUrl: urlSetting?.value || "",
      lastSync: syncSetting?.value || null,
      totalCatalog: count,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || "Error al consultar estado" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!(await apiSession(req))) {
    return NextResponse.json({ error: "no_autorizado" }, { status: 401 });
  }

  try {
    const body = await req.json().catch(() => ({}));
    let sheetUrl = String(body?.sheetUrl || "").trim();
    const csvContent = typeof body?.csvContent === "string" ? body.csvContent.trim() : "";
    const useOfficialCatalog = Boolean(body?.useOfficialCatalog);

    let csvText = "";

    // Opción 1: Sincronizar catálogo oficial pre-cargado
    if (useOfficialCatalog) {
      const filePath = path.join(process.cwd(), "public", "data", "inventario_enigma_2026.csv");
      if (fs.existsSync(filePath)) {
        csvText = fs.readFileSync(filePath, "utf8");
      }
    }

    // Opción 2: Contenido CSV directo enviado en el cuerpo
    if (!csvText && csvContent) {
      csvText = csvContent;
    }

    // Opción 3: Descarga desde Google Sheets URL
    if (!csvText) {
      if (!sheetUrl) {
        const saved = await db.appSetting.findUnique({ where: { key: "google_sheets_url" } });
        sheetUrl = saved?.value || "";
      }

      if (!sheetUrl) {
        // Si no hay URL ni contenido, usar como respaldo el catálogo oficial disponible
        const filePath = path.join(process.cwd(), "public", "data", "inventario_enigma_2026.csv");
        if (fs.existsSync(filePath)) {
          csvText = fs.readFileSync(filePath, "utf8");
        } else {
          return NextResponse.json(
            { error: "Debes ingresar el enlace compartido de Google Sheets o subir tu archivo." },
            { status: 400 }
          );
        }
      } else {
        const exportMeta = extractCsvExportUrls(sheetUrl);
        if (!exportMeta) {
          return NextResponse.json(
            {
              error:
                "El formato del enlace no fue reconocido. Asegúrate de copiar el enlace de Google Sheets o Google Drive (ej: https://docs.google.com/spreadsheets/d/.../edit?usp=sharing).",
            },
            { status: 400 }
          );
        }

        let fetchSuccess = false;
        let lastFetchError = "";

        // Probar los endpoints de Google en orden
        for (const candidateUrl of exportMeta.csvUrls) {
          try {
            const res = await fetch(candidateUrl, {
              headers: {
                "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) ENIGMA-Sheets-Sync/2.0",
                Accept: "text/csv,text/plain,*/*",
              },
              redirect: "follow",
              cache: "no-store",
            });

            if (res.ok) {
              const text = await res.text();
              // Verificar que no sea pantalla de login de Google
              if (
                !text.includes("<!DOCTYPE html") &&
                !text.includes("accounts.google.com") &&
                !text.includes("ServiceLogin") &&
                text.length > 50
              ) {
                csvText = text;
                fetchSuccess = true;
                break;
              }
            } else {
              lastFetchError = `Google respondió con estado ${res.status}`;
            }
          } catch (e: any) {
            lastFetchError = e?.message || "Error de red";
          }
        }

        // Si la descarga online falló porque Google restringió el archivo
        if (!fetchSuccess) {
          // Intentar respaldo automático con catálogo local si no se pudo conectar
          const filePath = path.join(process.cwd(), "public", "data", "inventario_enigma_2026.csv");
          if (fs.existsSync(filePath)) {
            // Guardamos la URL de todas formas
            await db.appSetting.upsert({
              where: { key: "google_sheets_url" },
              update: { value: sheetUrl },
              create: { key: "google_sheets_url", value: sheetUrl },
            });
            csvText = fs.readFileSync(filePath, "utf8");
          } else {
            return NextResponse.json(
              {
                error:
                  "El archivo de Google Sheets está privado o protegido en Google Drive. Por favor haz clic en 'Compartir' -> 'Cualquier persona con el enlace' (Lector) o usa la opción 'Subir / Pegar CSV' para sincronizarlo al instante.",
                isPrivateError: true,
                details: lastFetchError,
              },
              { status: 403 }
            );
          }
        }
      }
    }

    const rawRows = parseCsvRows(csvText);
    if (rawRows.length === 0) {
      return NextResponse.json(
        { error: "La hoja de cálculo está vacía o no contiene filas con datos legibles." },
        { status: 400 }
      );
    }

    // Identificar fila de encabezados
    let headerIdx = -1;
    let colCategory = -1;
    let colName = -1;
    let colDesc = -1;
    let colPrice = -1;
    let colUnit = -1;
    let colQty = -1;
    let colStatus = -1;
    let colWeb = -1;

    for (let r = 0; r < Math.min(10, rawRows.length); r++) {
      const row = rawRows[r].map((c) => cleanStr(c));
      for (let c = 0; c < row.length; c++) {
        const val = row[c];
        if (colCategory === -1 && (val.includes("categ") || val.includes("rubro") || val.includes("seccion") || val.includes("tipo"))) {
          colCategory = c;
        }
        if (colName === -1 && (val === "item" || val.includes("equipo") || val.includes("nombre") || val.includes("producto") || val.includes("servicio"))) {
          colName = c;
        }
        if (colDesc === -1 && (val.includes("notas") || val.includes("especific") || val.includes("descrip") || val.includes("detalle"))) {
          colDesc = c;
        }
        if (colPrice === -1 && (val.includes("precio") || val.includes("tarifa") || val.includes("valor") || val.includes("costo") || val.includes("dia") || val.includes("unitario"))) {
          colPrice = c;
        }
        if (colUnit === -1 && (val.includes("unidad") || val.includes("medida") || val.includes("unit"))) {
          colUnit = c;
        }
        if (colQty === -1 && (val.includes("cant") || val.includes("stock") || val.includes("cantidad"))) {
          colQty = c;
        }
        if (colStatus === -1 && val.includes("estado")) {
          colStatus = c;
        }
        if (colWeb === -1 && (val.includes("web") || val.includes("cotizador") || val.includes("portal") || val.includes("publicar") || val.includes("mostrar"))) {
          colWeb = c;
        }
      }
      if (colName !== -1 && colCategory !== -1) {
        headerIdx = r;
        break;
      }
    }

    // Asignación por defecto si no se detectaron encabezados explícitos
    if (colCategory === -1 && colName === -1) {
      colCategory = 1;
      colName = 2;
      colDesc = 3;
      colPrice = 4;
      colUnit = 5;
      headerIdx = -1;
    } else {
      if (colCategory === -1) colCategory = 1;
      if (colName === -1) colName = 2;
    }

    const existingItems = await db.inventoryItem.findMany();
    const existingMap = new Map<string, typeof existingItems[0]>();
    for (const it of existingItems) {
      existingMap.set(`${it.category}:::${cleanStr(it.name)}`, it);
    }

    let addedCount = 0;
    let updatedCount = 0;
    let maxOrder = existingItems.reduce((max, it) => Math.max(max, it.order || 0), 0);
    const samplePreview: Array<{ name: string; category: string; price: number; unit: string; action: string }> = [];

    const dataRows = rawRows.slice(headerIdx + 1);

    for (const row of dataRows) {
      if (!row || row.length === 0) continue;
      const rawCat = (row[colCategory] || "").trim();
      const rawName = (row[colName] || "").trim();
      if (!rawName || rawName.toLowerCase().includes("inventario enigma")) continue;

      const category = normalizeCategory(rawCat);
      const name = rawName.slice(0, 160);

      // Filtro estricto: ÚNICAMENTE los equipos que dicen "Sí" o "SI" en ¿En web?
      if (colWeb !== -1 && row[colWeb] !== undefined) {
        const webVal = cleanStr(row[colWeb] || "").replace(/[^a-z0-9]/g, "");
        const isWeb = webVal === "si" || webVal === "yes" || webVal === "true" || webVal === "1" || webVal.startsWith("si");
        if (!isWeb) {
          // Si estaba en la base de datos pero no debe ir en el cotizador, eliminarlo
          const key = `${category}:::${cleanStr(name)}`;
          const existing = existingMap.get(key);
          if (existing) {
            await db.inventoryItem.delete({
              where: { id: existing.id },
            }).catch(() => {});
          }
          continue;
        }
      }

      // La cantidad de inventario es irrelevante para el cotizador; dejamos notas técnicas limpias
      const notes = colDesc !== -1 && row[colDesc] ? row[colDesc].trim().slice(0, 500) : "";
      const description = notes;

      // Limpiar precio numérico
      let unitPrice = 0;
      if (colPrice !== -1 && row[colPrice]) {
        const cleanPriceStr = String(row[colPrice])
          .replace(/[$\s.COP,]/g, (match) => (match === "," ? "." : ""))
          .replace(/[^0-9.]/g, "");
        const num = parseFloat(cleanPriceStr);
        if (!isNaN(num) && num > 0) unitPrice = Math.round(num);
      }

      const unit = colUnit !== -1 && row[colUnit] ? row[colUnit].trim().slice(0, 30) : "día";

      const key = `${category}:::${cleanStr(name)}`;
      const existing = existingMap.get(key);

      if (existing) {
        await db.inventoryItem.update({
          where: { id: existing.id },
          data: {
            unitPrice: unitPrice > 0 ? unitPrice : existing.unitPrice,
            description: description || existing.description,
            unit: unit || existing.unit,
            active: true,
          },
        });
        updatedCount++;
        if (samplePreview.length < 6) {
          samplePreview.push({ name, category, price: unitPrice || existing.unitPrice, unit, action: "Actualizado" });
        }
      } else {
        maxOrder++;
        const created = await db.inventoryItem.create({
          data: {
            category,
            name,
            description,
            unitPrice,
            unit,
            order: maxOrder,
            active: true,
          },
        });
        existingMap.set(key, created);
        addedCount++;
        if (samplePreview.length < 6) {
          samplePreview.push({ name, category, price: unitPrice, unit, action: "Nuevo" });
        }
      }
    }

    const nowIso = new Date().toISOString();

    // Guardar URL y fecha de sincronización en AppSetting
    if (sheetUrl) {
      await db.appSetting.upsert({
        where: { key: "google_sheets_url" },
        update: { value: sheetUrl },
        create: { key: "google_sheets_url", value: sheetUrl },
      });
    }

    await db.appSetting.upsert({
      where: { key: "google_sheets_last_sync" },
      update: { value: nowIso },
      create: { key: "google_sheets_last_sync", value: nowIso },
    });

    const totalCatalog = await db.inventoryItem.count();

    return NextResponse.json({
      ok: true,
      sheetUrl,
      lastSync: nowIso,
      addedCount,
      updatedCount,
      totalProcessed: addedCount + updatedCount,
      totalCatalog,
      sampleItems: samplePreview,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: `Error durante la sincronización: ${err?.message || "error inesperado"}` },
      { status: 500 }
    );
  }
}
