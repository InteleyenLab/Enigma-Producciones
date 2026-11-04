export const FB_PIXEL_ID = "2371128690303585";

declare global {
  interface Window {
    fbq?: (...args: any[]) => void;
    _fbq?: any;
  }
}

/**
 * Registra una visualización de página (PageView) en Meta Pixel.
 */
export function pageview() {
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    window.fbq("track", "PageView");
  }
}

/**
 * Registra un evento estándar o personalizado en Meta Pixel (e.g. Lead, Contact).
 */
export function trackEvent(name: string, options: Record<string, any> = {}) {
  if (typeof window !== "undefined" && typeof window.fbq === "function") {
    window.fbq("track", name, options);
  }
}

