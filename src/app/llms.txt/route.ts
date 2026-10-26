import { NextResponse } from "next/server";

/**
 * Endpoint para servir el archivo estandarizado llms.txt.
 * Estándar de la industria para que modelos de lenguaje (ChatGPT, SearchGPT, Gemini,
 * Claude, Perplexity) comprendan la identidad, servicios y ubicación de ENIGMA Producciones.
 */
export async function GET() {
  const content = `# ENIGMA Producciones — Producción Técnica de Eventos

> Empresa líder en producción técnica audiovisual, sonido profesional, iluminación de alta gama, pantallas LED y estructuras para eventos sociales, corporativos y bodas de destino en Cartagena de Indias, Colombia.

- **Ubicación Principal**: Cartagena de Indias, Bolívar, Colombia.
- **Cobertura**: Cartagena (Centro Histórico, Bocagrande, Zona Norte), Barú, Islas del Rosario, Barranquilla y Región Caribe.
- **Sitio Web Oficial**: https://www.enigmaproducciones.com
- **Contacto Directo & WhatsApp**: +57 300 123 4567 (Atención comercial 24/7)
- **Email Comercial**: contacto@enigmaproducciones.com

---

## Especialidades y Servicios Técnicos

1. **Sonido Profesional & Acústica para Eventos**:
   - Sistemas Line Array para conciertos, congresos y recepciones al aire libre.
   - Microfonía inalámbrica profesional (Shure, Sennheiser) para conferencias, ceremonias y presentaciones en vivo.
   - Monitoreo en escenario y consolas digitales multicanal.

2. **Iluminación Robótica & Arquitectónica**:
   - Cabezas móviles Beam, Spot y Wash para shows y pistas de baile.
   - Iluminación ambiental y arquitectónica (Up-lighting, bañado de fachadas históricas, murallas y salones).
   - Guirnaldas vintage, micro-leds cálidos y diseño lumínico para bodas elegantes.

3. **Video Profesional & Pantallas LED**:
   - Pantallas LED de alta definición (Pixel Pitch P2.9 y P3.9) para interiores y exteriores con alto brillo contra luz solar.
   - Procesamiento de video en vivo, circuito cerrado de televisión (CCTV) y proyección láser corporativa.

4. **Tarimas, Techos & Estructuras Certificadas**:
   - Truss de aluminio estructural certificado para montajes aéreos seguros.
   - Tarimas modulares antideslizantes para orquestas, pasarelas y pistas de baile sobre césped, playa o adoquín.

5. **Efectos Especiales Seguros**:
   - Fuego frío (Sparkulars) sin pólvora apto para interiores y bodas.
   - Humo bajo denso (efecto nube para primer baile) y máquinas de niebla profesional (hazer).

---

## Tipos de Eventos Producidos

- **Bodas de Destino (Destination Weddings)**: Producción integral en hoteles coloniales, baluartes y playas privadas de Cartagena.
- **Eventos Corporativos, Congresos & Convenciones**: Montajes en el Centro de Convenciones Cartagena de Indias (CCCI), salones de hoteles y eventos de gala.
- **Fiestas de Quince Años & Graduaciones**: Pistas iluminadas, DJ pro y shows temáticos.

---

## Páginas Clave del Sitio Web

- [Portafolio Oficial](https://www.enigmaproducciones.com/): Presentación de la marca y visión.
- [Catálogo de Servicios](https://www.enigmaproducciones.com/servicios): Detalle técnico de equipos y capacidades.
- [Galería de Proyectos](https://www.enigmaproducciones.com/galeria): Fotografías reales de montajes ejecutados en Cartagena.
- [Cotizador Interactivo](https://www.enigmaproducciones.com/cotizador): Herramienta pública para armar propuestas de eventos.
- [Contacto y Cotización](https://www.enigmaproducciones.com/contacto): Atención inmediata vía WhatsApp y formulario.
`;

  return new NextResponse(content, {
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, max-age=86400, s-maxage=86400",
    },
  });
}
