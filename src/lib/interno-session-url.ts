// Helper universal para URLs internas de ENIGMA.
// Retorna la ruta limpia sin adjuntar tokens sensibles a la query string (?s=)
// para proteger el historial de navegación, logs de proxy y cabeceras Referer.

export function withInternalSession(path: string, _explicitToken?: string | null): string {
  if (!path) return "/interno";
  try {
    const [pathname, search] = path.split("?");
    if (!search) return pathname;
    const sp = new URLSearchParams(search);
    if (sp.has("s")) {
      sp.delete("s");
    }
    const qs = sp.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  } catch {
    return path;
  }
}
