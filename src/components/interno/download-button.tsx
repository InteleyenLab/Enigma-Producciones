// Botones de descarga del PDF: piden el archivo REAL al servidor
// (GET /interno/panel/<id>/download), que imprime la hoja con Chromium y la
// entrega con el nombre «Cliente · Cotización #1586.pdf» — sin diálogo de
// impresión: la descarga es directa.
import { Download, FileText } from "lucide-react";

/** Botón principal: PDF de TEXTO COMPLETO. Todas las descripciones quedan
 *  visibles en el documento (sin clics): se lee bien en WhatsApp, iPhone,
 *  Chrome, Acrobat y cualquier visor. Es la versión segura para enviar. */
export function DownloadButton({ href }: { href: string }) {
  return (
    <a
      href={href}
      className="flex items-center gap-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 px-4 py-2 text-xs font-semibold text-white shadow-sm transition active:scale-[0.98]"
    >
      <Download className="h-4 w-4" aria-hidden /> Descargar PDF
    </a>
  );
}

/** Alternativa experimental: PDF interactivo por capas (OCG) — el «mostrar
 *  más...» despliega la descripción dentro de su cuadro, PERO solo funciona
 *  al abrir el archivo en Adobe Acrobat Reader / Foxit de escritorio. En
 *  WhatsApp, Chrome, iPhone y la mayoría de visores queda estático. */
export function DownloadLayersLink({ href }: { href: string }) {
  return (
    <a
      href={href}
      className="flex items-center gap-1.5 text-xs text-[var(--text-muted)] underline-offset-2 transition hover:text-blue-600 dark:hover:text-blue-400 hover:underline"
    >
      <FileText className="h-3.5 w-3.5" aria-hidden /> versión interactiva (solo se activa en Adobe Acrobat)
    </a>
  );
}
