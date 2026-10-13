import { NextRequest, NextResponse } from "next/server";
import { isAdmin } from "@/lib/admin-auth";
import { AI_ANIMATION_SYSTEM_PROMPT, sanitizeAnimationCss } from "@/lib/anim-ai";

export const runtime = "nodejs";
export const maxDuration = 60;

// POST (admin): genera una animación CSS con IA a partir de una descripción.
// { prompt: "brillo dorado que recorre el texto de izquierda a derecha" }
// Devuelve { name, css } sin guardar; el editor la previsualiza y guarda
// vía POST /api/animations.
export async function POST(req: NextRequest) {
  if (!isAdmin(req)) {
    return NextResponse.json({ ok: false, error: "No autorizado" }, { status: 401 });
  }
  try {
    const { prompt } = await req.json();
    if (typeof prompt !== "string" || prompt.trim().length < 4) {
      return NextResponse.json({ ok: false, error: "Describe la animación con unas pocas palabras" }, { status: 400 });
    }

    const ZAI = (await import("z-ai-web-dev-sdk")).default;
    const zai = await ZAI.create();
    const completion = await zai.chat.completions.create({
      messages: [
        { role: "system", content: AI_ANIMATION_SYSTEM_PROMPT },
        {
          role: "user",
          content: `Crea una animación CSS con esta descripción: "${prompt.trim().slice(0, 400)}". Recuerda: solo CSS, clase .eax-ai, keyframes con prefijo eax-ai-kf-.`,
        },
      ],
      temperature: 0.6,
    });

    const css = sanitizeAnimationCss(completion.choices[0]?.message?.content ?? "");
    if (!css) {
      return NextResponse.json(
        { ok: false, error: "La IA no devolvió una animación válida. Intenta describirla de otra forma." },
        { status: 502 },
      );
    }

    // Nombre corto derivado del prompt
    const name = prompt.trim().slice(0, 40).replace(/\s+/g, " ");
    return NextResponse.json({ ok: true, name, css });
  } catch (e) {
    console.error("POST /api/ai/animation", e);
    return NextResponse.json({ ok: false, error: "No se pudo generar la animación" }, { status: 500 });
  }
}
