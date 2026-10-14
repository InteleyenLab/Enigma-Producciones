// Descarga REAL del PDF: GET /interno/panel/<id>/download[?mode=layers]
//
// 1. Imprime la hoja (/interno/panel/<id>/pdf) con Chromium headless
//    (scripts/print-quote.mjs) respetando el diseño exacto de la hoja.
// 2. modo «full» (POR DEFECTO): el PDF sale con todas las descripciones
//    completas — legible en cualquier visor (WhatsApp, iPhone, Chrome).
//    modo «layers»: post-proceso (scripts/expand_pdf.py) que convierte cada
//    «mostrar más...» en una capa OCG; SOLO se activa en Adobe Acrobat
//    Reader / Foxit de escritorio (versión experimental).
// 3. Devuelve el archivo con el nombre «Cliente · Cotización #1586.pdf».
//
// Si el post-proceso falla, se entrega el PDF impreso tal cual (degradación
// elegante); si falla la impresión, error 500 con mensaje claro.

import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, rmSync } from "node:fs";
import path from "node:path";
import { db } from "@/lib/db";
import { apiSession, SESSION_COOKIE } from "@/lib/interno-auth";
import { pdfFileName } from "@/lib/share";

export const dynamic = "force-dynamic";

// ⚠️ NUNCA dentro del proyecto: el antiguo <cwd>/.pdf-tmp era vigilado por el
// watcher de Turbopack y un error de permisos sobre él tumbaba el sitio entero
// (panic «Failed to write app endpoint /page»). /tmp queda fuera del árbol
// vigilado → imposible que el watcher lo toque.
const TMP = path.join(process.env.TMPDIR || "/tmp", "enigma-pdf");

/** Ejecuta un proceso hijo SIN bloquear el event loop (spawnSync lo congelaría
 *  y el Chromium que imprime no podría pedir la página a este mismo server). */
function run(
  cmd: string,
  args: string[],
  timeoutMs: number,
): Promise<{ code: number | null; stdout: string; stderr: string }> {
  return new Promise((resolve) => {
    const child = spawn(cmd, args);
    let stdout = "";
    let stderr = "";
    let done = false;
    const timer = setTimeout(() => {
      if (!done) {
        done = true;
        child.kill("SIGKILL");
        resolve({ code: null, stdout, stderr: stderr + "\n[timeout]" });
      }
    }, timeoutMs);
    child.stdout.on("data", (d) => (stdout += String(d)));
    child.stderr.on("data", (d) => (stderr += String(d)));
    child.on("error", (e) => {
      if (!done) {
        done = true;
        clearTimeout(timer);
        resolve({ code: -1, stdout, stderr: stderr + String(e) });
      }
    });
    child.on("close", (code) => {
      if (!done) {
        done = true;
        clearTimeout(timer);
        resolve({ code, stdout, stderr });
      }
    });
  });
}

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const user = await apiSession();
  if (!user) {
    return new Response("Sesión expirada: vuelve a iniciar sesión en /interno.", { status: 401 });
  }
  const { id } = await ctx.params;
  const quote = await db.quote.findUnique({ where: { id } }).catch(() => null);
  if (!quote) return new Response("Cotización no encontrada.", { status: 404 });

  const url = new URL(req.url);
  // «full» (texto completo universal) es el modo POR DEFECTO; «layers» es la
  // variante interactiva experimental y hay que pedirla explícitamente.
  const mode = url.searchParams.get("mode") === "layers" ? "layers" : "full";
  const filename = pdfFileName(quote.clientName, quote.number);

  // Nombre ASCII de respaldo para visores antiguos (el moderno usa filename*).
  const ascii =
    filename
      .normalize("NFKD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^A-Za-z0-9 .-]/g, "")
      .replace(/\s+/g, "-")
      .replace(/-+/g, "-")
      .replace(/^[-.]+|[-.]+$/g, "") || "cotizacion";

  mkdirSync(TMP, { recursive: true });
  const base = path.join(TMP, `${id}-${mode}-${Date.now()}`);
  const raw = `${base}-raw.pdf`;
  const out = `${base}-out.pdf`;
  const payload = `${base}.json`;

  try {
    const port = process.env.PORT || "3000";
    // full → la hoja por defecto ya es texto completo; layers → vista previa
    // de la variante interactiva (?layers=1).
    const pageUrl = `http://127.0.0.1:${port}/interno/panel/${id}/pdf${mode === "layers" ? "?layers=1" : ""}`;
    const match = (req.headers.get("cookie") ?? "").match(new RegExp(`${SESSION_COOKIE}=([^;]+)`));
    const cookiePair = match ? `${SESSION_COOKIE}=${match[1]}` : "";

    // 1) Impresión Chromium de la hoja
    const print = await run(
      "node",
      [path.join(process.cwd(), "scripts", "print-quote.mjs"), pageUrl, raw, payload, cookiePair],
      120_000,
    );
    if (print.code !== 0 || !existsSync(raw)) {
      console.error("[download] falló la impresión:\n", print.stdout, "\n", print.stderr);
      // Degradación clara: en hostings sin Chromium (p. ej. Node.js compartido de
      // Hostinger) la descarga por servidor no está disponible; el flujo oficial
      // es la página PDF + Imprimir/Guardar como PDF del navegador.
      return Response.json(
        {
          error:
            "La descarga por servidor requiere Chromium (no disponible en este hosting). Usa la página PDF → botón Imprimir → «Guardar como PDF».",
          hint: "/interno/panel/" + id + "/pdf",
        },
        { status: 503 },
      );
    }

    // 2) Post-proceso: capas OCG (solo modo interactivo)
    let bytes: Buffer;
    if (mode === "layers") {
      const expand = await run(
        "python3",
        [
          path.join(process.cwd(), "scripts", "expand_pdf.py"),
          raw,
          out,
          payload,
          path.join(process.cwd(), "scripts", "fonts"),
        ],
        60_000,
      );
      if (expand.code !== 0 || !existsSync(out)) {
        console.error(
          "[download] falló el post-proceso — entrego el PDF sin capas:\n",
          expand.stdout,
          "\n",
          expand.stderr,
        );
        bytes = readFileSync(raw);
      } else {
        bytes = readFileSync(out);
      }
    } else {
      bytes = readFileSync(raw);
    }

    // 3) Entrega con el nombre «Cliente · Cotización #1586.pdf»
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="${ascii}.pdf"; filename*=UTF-8''${encodeURIComponent(filename)}.pdf`,
        "Cache-Control": "no-store",
      },
    });
  } finally {
    for (const f of [raw, out, payload]) {
      try {
        rmSync(f, { force: true });
      } catch {
        /* limpieza best-effort */
      }
    }
  }
}
