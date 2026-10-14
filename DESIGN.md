# DESIGN.md — Sistema de Diseño ENIGMA Producciones

> Documento oficial del diseño de la web pública, el cotizador y la app interna.
> Stack visual: **Tailwind CSS 4 + CSS Variables + shadcn/ui + lucide-react**.
> Cualquier cambio de estética debe reflejarse aquí y en `src/app/globals.css`.

---

## 1. Identidad y filosofía

ENIGMA Producciones es una productora integral de eventos en Cartagena, Colombia.
El diseño traduce su marca a tres principios:

1. **Elegancia de escenario** — negro profundo como sala de evento apagada y el dorado
   como luz cálida de producción: contraste alto, superficies oscuras, acentos dorados
   con moderación (jamás más de un acento por bloque).
2. **Contenido primero** — la fotografía real de eventos es la protagonista; el chrome
   de la interfaz (bordes, cards, textos) es discreto y deja respirar las imágenes.
3. **Un solo lenguaje visual en todos los canales** — web pública, cotizador,
   app interna y PDF de cotización comparten tipografía, proporciones y tono,
   aunque el PDF usa escala de grises por razones de impresión (ver §7).

---

## 2. Tipografía

| Rol | Fuente | Pesos | Variable CSS |
|---|---|---|---|
| Display (títulos, marca, números) | **Playfair Display** (Google Fonts, serif) | 400–900, normal + italic | `--font-display` → utilidad `font-serif` |
| Cuerpo e interfaz | **Jost** (Google Fonts, sans geométrica) | 300–700 | `--font-body` → utilidad `font-sans` |
| PDF cotización | Fuente interna del sistema (`--font-int`) con display para encabezados (`.font-pop`) | — | definida en `quote-sheet.tsx` y en la página `/pdf` |

Reglas de uso:

- Los títulos de sección usan `font-serif` con `tracking` amplio en mayúsculas para
  etiquetas cortas (ej. `tracking-[0.32em]` en sobretítulos) y normal en titulares largos.
- El cuerpo usa Jost 300–400; textos legales/utiles 300; botones 500–600.
- Números de cotización y cifras destacadas: Playfair Display bold (look editorial).

---

## 3. Paleta de color

Los colores viven como **variables CSS** en `src/app/globals.css` y se exponen a
Tailwind vía `@theme inline` (Tailwind 4). Hay dos temas conmutables desde el
`ThemeToggle` del header, con script anti-flash en `layout.tsx` (aplica el tema
guardado antes del primer pintado).

### 3.1 Tema oscuro (por defecto) — «negro y dorado»

| Token | Hex | Uso |
|---|---|---|
| `--background` | `#0b0a08` | Fondo general (negro cálido) |
| `--foreground` | `#f4efe4` | Texto principal (marfil) |
| `--card` | `#16130e` | Tarjetas y paneles |
| `--primary` | `#c9a227` | Dorado ENIGMA (botones, acentos) |
| `--primary-foreground` | `#0b0a08` | Texto sobre dorado |
| `--secondary` | `#221d14` | Superficies secundarias |
| `--muted` | `#1c1811` | Fondos apagados |
| `--muted-foreground` | `#a89c82` | Texto secundario |
| `--accent` | `#2a2317` | Hover / resaltes sutiles |
| `--gold` / `--gold-light` / `--gold-dark` | `#c9a227` / `#e8cf7a` / `#8f7117` | Escala dorada de marca (gradientes y bordes) |
| `--border` | dorado al 22 % (`color-mix`) | Bordes elegantes translúcidos |
| `--ring` | `var(--gold)` | Foco de inputs y accesibilidad |
| `--gg1…gg4` | `#f3e3a5 … #8f7117` | Gradientes de marca (marquesinas, CTA) |

### 3.2 Tema claro — «marfil cálido»

| Token | Hex | Uso |
|---|---|---|
| `--background` | `#f8f4ea` | Fondo marfil |
| `--foreground` | `#241d10` | Texto café profundo |
| `--card` | `#fffdf6` | Tarjetas |
| `--primary` | `#a9821b` | Dorado profundo (contraste AA sobre marfil) |
| `--border` | dorado al 30 % | Bordes |

Ambos temas comparten la estructura de tokens; nunca se usan hex directamente en
componentes: siempre `bg-[var(--card)]`, `text-[var(--gold)]` o tokens Tailwind
(`bg-background`, `text-muted-foreground`, …).

---

## 4. Forma, sombras y movimiento

| Propiedad | Valor | Nota |
|---|---|---|
| Radio base | `--radius: 0.375rem` | Escala `radius-sm/md/lg/xl` de shadcn |
| Sombras | `shadow-[0_20px_60px_-20px_rgba(0,0,0,0.8)]` en paneles clave | Profundidad de escenario |
| Bordes | 1px, dorado translúcido | Nunca bordes grises puros |
| Animaciones | `tw-animate-css` + componente `reveal.tsx` | Entradas por scroll suaves |
| Marquesina | `marquee.tsx` con gradiente dorado `gg1→gg4` | Cinta de categorías |
| Contadores | `stat-counter.tsx` | Cifras animadas al entrar en viewport |
| Iconografía | **lucide-react**, stroke 1.5–2, dorado al 70 % sobre fondos oscuros | Sin emojis en la UI |

---

## 5. Arquitectura de componentes

```
src/components/
├── ui/            # primitivos shadcn/ui (button, card, dialog, tabs, …)
├── site/          # bloques del sitio público
│   ├── header.tsx / footer.tsx      # chrome global (ES/EN, tema, WhatsApp)
│   ├── page-hero.tsx                # héroe reutilizable por página
│   ├── section-heading.tsx          # sobretítulo + título + bajada
│   ├── service-card.tsx             # tarjeta de servicio con imagen
│   ├── service-detail.tsx           # detalle de servicio con equipos reales
│   ├── process-steps.tsx / faq.tsx / cta-banner.tsx / stat-counter.tsx
│   ├── quoter-pro.tsx               # cotizador público multi-paso
│   ├── marquee.tsx / reveal.tsx     # motion
│   └── home/                        # secciones exclusivas de la home
├── interno/       # app privada (tablas, editor, PDF, botones de acción)
└── share/         # utilidades de la página de cliente (fit-scale, hash-expand)
```

Convenciones:

- **Composición**: página = Server Component que monta bloques `site/*`; la
  interactividad vive en Client Components puntuales (cotizador, toggles, formularios).
- **Bilingüismo**: `lang-provider.tsx` cambia ES/EN sin recargar; los textos de la
  galería guardan par ES/EN en BD (`titleEs/titleEn`).
- **Estados**: destructivo usa `--destructive`; éxito/toasts vía `sonner`/`toaster`.

---

## 6. Pantallas y jerarquía

| Pantalla | Ruta | Layout | Elementos clave |
|---|---|---|---|
| Home | `/` | Héroe a pantalla completa → servicios → marquee → stats → proceso → FAQ → CTA | Héroe con foto real, CTA dorado |
| Servicios | `/servicios`, `/servicios/[slug]` | Grid de cards / detalle con equipos | `service-detail` lista equipos reales por categoría |
| Galería | `/galeria` | Grid tipo masonry con filtro por categoría | Bodas · XV Años · Corporativos |
| Cotizador público | `/cotizador` | Asistente multi-paso centrado | Recomendación de paquete + WhatsApp |
| Contacto | `/contacto` | Datos + formulario (crea Lead) | Respuesta por WhatsApp |
| Cotización cliente | `/cotizacion/[token]` | Hoja única centrada con `fit-scale` | Solo lectura, sin chrome de marca interna |
| Login interno | `/interno` | Tarjeta centrada 380px | Formulario mínimo, sin pistas |
| Panel interno | `/interno/panel` | Tabla de cotizaciones + topbar | Editor de quote, config, inventario |
| PDF cotización | `/interno/panel/[id]/pdf` | Hoja oficio aislada | `@page 216mm 356mm`, sin UI alrededor |

Breakpoints: mobile-first; el header colapsa a menú tipo sheet; el cotizador es
de una columna en móvil y dos pasos por pantalla en desktop.

---

## 7. Diseño del PDF de cotización (QuoteSheet v2.3)

El PDF es una **pieza de diseño aparte**, pensada para imprenta/impresión doméstica:

- **Formato**: oficio vertical **216 × 356 mm**, una sola página, márgenes propios.
- **Escala de grises**: fondo blanco, texto `#111`, acentos `#3f3f3f/#595959`,
  cabeceras de tabla en gris oscuro con texto blanco — sin dorado (imprime fiel).
- **Marca**: logo ENIGMA en marca de agua al 4 % de opacidad + logo principal 92 px
  en el encabezado (invertido a tinta).
- **Estructura**: encabezado (marca + código cliente + No. + fechas) → Cliente y
  Evento → Detalle de la propuesta (tabla por categoría con IVA y total) →
  Adicionales sugeridos (tabla propia, no suma al total) → Términos → Contacto
  con firma del gerente.
- **Capas interactivas (OCG)**: las descripciones largas colapsan con enlaces
  «mostrar más…»; al exportar con `?mode=layers` el postproceso (`expand_pdf.py`)
  genera capas PDF reales que se muestran/ocultan desde el lector.
- **Impresión**: la página usa `@page { size: 216mm 356mm; margin: 0 }` para que
  «Guardar como PDF» del navegador salga calibrado, con nombre de archivo
  `Cliente · Cotización #N` (metadatos de la pestaña).

---

## 8. Accesibilidad y detalles finos

- Contraste AA en ambos temas (dorado profundo `#a9821b` sobre marfil en claro).
- Foco visible con `--ring` dorado en todos los inputs.
- Formularios con `required`, `autoComplete="off"` en login y `suppressHydrationWarning`
  en formularios expuestos a extensiones del navegador (gestores de contraseñas).
- Iconos decorativos con `aria-hidden`; botones de icono con `aria-label` en español.
- Imágenes con `next/image` (tamaños y `priority` en héroe) para LCP rápido.
- SEO: metadata por página, JSON-LD de negocio local en `layout.tsx`.

---

## 9. Guía rápida para extender el diseño

1. ¿Un color nuevo? → añádelo como variable en `:root` y `html.light`, expóntalo en
   `@theme inline` y úsalo como token. **Nunca** hex suelto en un componente.
2. ¿Un bloque repetible? → componente en `src/components/site/` con variantes por
   prop, y documéntalo aquí.
3. ¿Algo que se imprima? → replica el patrón del QuoteSheet: blanco, grises,
   `@page` propio y sin chrome de la web.
4. ¿Icono nuevo? → lucide-react; si es decorativo, `aria-hidden`.
