// Helper de autenticación para el panel interno de ENIGMA.
// Diseñado para soportar cookies normales Y entornos dentro de iframes (como el
// preview de AI Studio y Cloud Run) donde las cookies de terceros se bloquean.

const TOKEN_KEY = "enigma_token";

export function getClientSessionToken(): string | null {
  if (typeof window === "undefined") return null;

  // 1. URL search params actual (?s=...)
  try {
    const sp = new URLSearchParams(window.location.search);
    const s = sp.get("s");
    if (s) {
      saveClientSessionToken(s);
      return s;
    }
  } catch {}

  // 2. localStorage
  try {
    const s = localStorage.getItem(TOKEN_KEY);
    if (s) return s;
  } catch {}

  // 3. sessionStorage
  try {
    const s = sessionStorage.getItem(TOKEN_KEY);
    if (s) return s;
  } catch {}

  // 4. document.cookie no-httpOnly fallback
  try {
    const match = document.cookie.match(/enigma_token=([^;]+)/);
    if (match?.[1]) return decodeURIComponent(match[1]);
  } catch {}

  return null;
}

export function saveClientSessionToken(token: string) {
  if (typeof window === "undefined" || !token) return;
  try {
    localStorage.setItem(TOKEN_KEY, token);
    sessionStorage.setItem(TOKEN_KEY, token);
    // Guarda cookie legible por el cliente por 7 días
    document.cookie = `enigma_token=${encodeURIComponent(token)}; path=/; max-age=604800; SameSite=Lax`;
  } catch {}
}

export function clearClientSessionToken() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    document.cookie = "enigma_token=; path=/; max-age=0";
  } catch {}
}

/** Devuelve la URL interna adjuntando ?s=<token> si no lo tiene. */
export function withInternalSession(path: string, explicitToken?: string | null): string {
  const token = explicitToken || getClientSessionToken();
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

/** fetch enriquecido con el token de sesión en cabecera Authorization y parámetro de consulta */
export async function authFetch(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  const token = getClientSessionToken();
  const headers = new Headers(init?.headers || {});

  if (token) {
    if (!headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    if (!headers.has("X-Session-Token")) {
      headers.set("X-Session-Token", token);
    }
  }

  let finalUrl = input;
  if (typeof input === "string" && token && input.startsWith("/api/interno")) {
    try {
      const [path, search] = input.split("?");
      const sp = new URLSearchParams(search || "");
      if (!sp.has("s")) {
        sp.set("s", token);
      }
      finalUrl = `${path}?${sp.toString()}`;
    } catch {}
  }

  return fetch(finalUrl, {
    ...init,
    headers,
    credentials: "include",
  });
}
