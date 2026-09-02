// Tipografías seleccionables desde el panel Diseño.
// La primera de cada lista es la fuente actual del sitio (no requiere carga externa).

export interface FontOption {
  value: string; // id guardado en SiteSetting
  label: string; // nombre visible
  family: string; // font-family CSS
  google?: string; // familia para la URL de Google Fonts (si aplica)
}

export const DISPLAY_FONTS: FontOption[] = [
  { value: "playfair", label: "Playfair Display (actual)", family: "Playfair Display" },
  { value: "cormorant", label: "Cormorant Garamond", family: "Cormorant Garamond", google: "Cormorant+Garamond" },
  { value: "dmserif", label: "DM Serif Display", family: "DM Serif Display", google: "DM+Serif+Display" },
  { value: "marcellus", label: "Marcellus", family: "Marcellus", google: "Marcellus" },
  { value: "baskerville", label: "Libre Baskerville", family: "Libre Baskerville", google: "Libre+Baskerville" },
  { value: "outfit", label: "Outfit", family: "Outfit", google: "Outfit" },
];

export const BODY_FONTS: FontOption[] = [
  { value: "jost", label: "Jost (actual)", family: "Jost" },
  { value: "inter", label: "Inter", family: "Inter", google: "Inter" },
  { value: "montserrat", label: "Montserrat", family: "Montserrat", google: "Montserrat" },
  { value: "worksans", label: "Work Sans", family: "Work Sans", google: "Work+Sans" },
  { value: "lato", label: "Lato", family: "Lato", google: "Lato" },
];

export function findFont(list: FontOption[], value: string | undefined): FontOption | undefined {
  return list.find((f) => f.value === value);
}

/** URL de Google Fonts para las familias elegidas (solo las no por defecto). */
export function googleFontsUrl(display: FontOption | undefined, body: FontOption | undefined): string | null {
  const fams: string[] = [];
  if (display?.google) fams.push(`family=${display.google}:wght@400;500;600;700`);
  if (body?.google) fams.push(`family=${body.google}:wght@300;400;500;600;700`);
  if (fams.length === 0) return null;
  return `https://fonts.googleapis.com/css2?${fams.join("&")}&display=swap`;
}
