// Utilidades para animaciones generadas por IA.
// El modelo devuelve CSS con la clase base `.eax-ai` y keyframes con el
// prefijo `eax-ai-kf-`; el servidor los renombra con el id real para que
// cada animación tenga clases únicas y no colisionen entre sí.

export const AI_ANIMATION_SYSTEM_PROMPT = `Eres un diseñador de motion graphics experto en CSS. Creas animaciones web elegantes y premium para un sitio de producción de eventos de lujo (negro y dorado).

Responde ÚNICAMENTE con código CSS (sin explicaciones, sin bloques markdown \`\`\`). Reglas obligatorias:
1. Define los @keyframes con nombres que empiecen por "eax-ai-kf-" (ej: eax-ai-kf-shine).
2. Define UNA sola clase llamada exactamente ".eax-ai" que contenga la propiedad animation (con nombre de keyframes, duración entre 0.4s y 3s, timing function y animation-fill-mode: both).
3. Puedes añadir pseudo-elementos (::before, ::after) partiendo de .eax-ai si la animación lo requiere (brillos, bordes, overlays).
4. NO uses: url(), javascript, position:fixed, @import, <style>, selectores que afecten a todo el sitio (body, *, html), ni propiedades ajenas a animación (margin/padding grandes, widths fijas).
5. La animación debe ser auto-contenida: solo transforma/estiliza el elemento y sus pseudo-elementos.
6. Debe verse bien repetida en loop o ejecutada una vez según se pida. Si piden loop, usa animation-iteration-count: infinite en .eax-ai.

Ejemplo de estructura esperada:
@keyframes eax-ai-kf-ejemplo { 0% { opacity: 0; transform: translateY(20px); } 100% { opacity: 1; transform: none; } }
.eax-ai { animation: eax-ai-kf-ejemplo 0.9s ease-out both; }`;

/** Validación + normalización del CSS devuelto por la IA. */
export function sanitizeAnimationCss(raw: string): string | null {
  let css = raw.trim();
  // Quita bloques markdown si vinieran
  css = css.replace(/^```(?:css)?\s*/i, "").replace(/```\s*$/i, "").trim();

  if (css.length < 20 || css.length > 8000) return null;
  if (!css.includes("@keyframes")) return null;
  if (!/\.eax-ai\b/.test(css)) return null;

  // Seguridad básica: nada de URLs externas, scripts ni selectores globales
  const forbidden = [
    /url\s*\(/i,
    /javascript\s*:/i,
    /@import/i,
    /<\s*script/i,
    /expression\s*\(/i,
    /(?:^|[\s,{}])\*\s*\{/,
    /(?:^|[\s,{}])body\s*\{/i,
    /(?:^|[\s,{}])html\s*\{/i,
    /position\s*:\s*fixed/i,
  ];
  for (const re of forbidden) {
    if (re.test(css)) return null;
  }

  // Balance de llaves
  let depth = 0;
  for (const ch of css) {
    if (ch === "{") depth++;
    if (ch === "}") depth--;
    if (depth < 0) return null;
  }
  if (depth !== 0) return null;

  // Normaliza saltos de línea excesivos
  css = css.replace(/\n{3,}/g, "\n\n");
  return css;
}

/** Renombra keyframes "eax-ai-kf-x" → "eax-ai-<id>-kf-x" (por si el caller lo necesita). */
export function namespaceKeyframes(css: string, id: string): string {
  return css.replace(/eax-ai-kf-/g, `eax-ai-${id}-kf-`);
}
