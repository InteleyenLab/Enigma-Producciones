// Helper universal (isomórfico) para adjuntar ?s=<token> a URLs internas de ENIGMA.
// Es seguro invocarlo tanto desde Server Components como desde Client Components.

export function withInternalSession(path: string, explicitToken?: string | null): string {
  let token = explicitToken;
  if (!token && typeof window !== "undefined") {
    try {
      const sp = new URLSearchParams(window.location.search);
      token =
        sp.get("s") ||
        localStorage.getItem("enigma_token") ||
        sessionStorage.getItem("enigma_token");
    } catch {}
  }
  if (!token) return path;

  try {
    const [pathname, search] = path.split("?");
    const sp = new URLSearchParams(search || "");
    if (!sp.has("s")) {
      sp.set("s", token);
    }
    const qs = sp.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  } catch {
    return path;
  }
}
