# DESIGN_SYSTEM — Sistema de Diseño Visual e Impresión

## 1. Paleta de Colores
El proyecto maneja **tres contextos cromáticos** estrictamente separados:

### 1.1 Sitio Web Público (Gala Nocturna y Modo Claro)
| Token / Variable | Modo Oscuro (Defecto) | Modo Claro (`.light`) | Uso |
| :--- | :--- | :--- | :--- |
| `--background` | `#0b0a08` ( Carbón cálido ) | `#faf6ee` ( Marfil cálido ) | Fondo general de página |
| `--surface` / `--card` | `#12100c` / `#16130e` | `#f3ede0` / `#ffffff` | Secciones alternas y tarjetas |
| `--foreground` | `#f4efe4` | `#1a1612` | Texto principal |
| `--gold` / `--gold-light` | `#c9a227` / `#e5c158` | `#a88415` / `#c9a227` | Acentos de marca, bordes e iconos |
| `--gold-dark` | `#8f7014` | `#6e540d` | Degradados y estados activos |
| `--scene-fg` | `#f4efe4` | `#f4efe4` | Texto fijo sobre fotografías oscuras (`HomeHero`, `PageHero`) |

### 1.2 Panel Interno (`/interno`)
- **Tema oscuro (`data-theme="dark"`)**: Fondo `#0b0a08`, tarjetas `#14120e`, bordes `rgba(201,162,39,0.18)`, texto `#f4efe4`.
- **Tema claro (`data-theme="light"`)**: Fondo `#f8f6f0`, tarjetas `#ffffff`, bordes `#e5dec9`, texto `#181510`.
- **Acciones de guardado**: Botones primarios de persistencia en verde esmeralda (`bg-emerald-600 hover:bg-emerald-500 text-white`).

### 1.3 Hoja de Cotización y PDF (`QuoteSheet` — Escala de Grises Pura)
- **Prohibido usar dorado o colores saturados en la hoja de cotización**.
- Fondo de hoja: `#ffffff` · Cabecera de tabla y barra de total: `#0b0a08` con texto `#ffffff`.
- Filas de categoría: `#e5e5e5` con texto `#3f3f3f` · Filas cebradas: `#f5f5f5` y `#ffffff`.
- Texto primario: `#111111` · Texto secundario: `#333333` y `#555555`.

## 2. Tipografía
| Variable CSS | Fuente (Google Fonts) | Uso y Reglas |
| :--- | :--- | :--- |
| `--font-cormorant` | `Cormorant Garamond` (500, 600, 700) | Títulos editoriales del sitio público (`font-display`). |
| `--font-jakarta` | `Plus Jakarta Sans` (400, 500, 600, 700) | Cuerpo de texto web y controles del panel (`font-sans`). |
| `--font-pop` | `Poppins` (400–800) | Títulos, encabezados y totales dentro de `QuoteSheet` (PDF). |
| `--font-int` | `Inter` (400–700) | Cuerpo de tabla y descripciones técnicas dentro de `QuoteSheet`. |
| `--font-geist-mono` | `Geist Mono` | Cifras monetarias y códigos en el editor (`tabular-nums`). |

## 3. Dimensiones, Espaciado y Radios
- **Contenedor web público**: `container mx-auto px-4` con espaciado vertical de sección `py-16 sm:py-20` o `py-20 sm:py-24`.
- **Contenedor panel interno**: `max-w-6xl mx-auto px-4 py-8`.
- **Hoja de cotización (`QuoteSheet`)**: Tamaño **Oficio colombiano exacto** (`w-[216mm] min-h-[356mm]`), padding interno `px-[14mm] pt-[12mm] pb-[24mm]`, barra inferior fija de contacto `h-[14mm]`.
- **Radios**: Tarjetas públicas `rounded-2xl` / `rounded-3xl` con clase `.gold-ring-card` (borde sutil dorado + sombra profunda). Controles internos `rounded-lg` o `rounded-xl`.

## 4. Reglas de Componentes Clave
1. **`HomeHero` (`src/components/site/home/hero.tsx`)**: Imagen de fondo con parallax sutil, título en dos líneas con `.text-gradient-gold` y botones de acción. **Regla**: No incluir la insignia superior de ubicación (`t.hero.badge`) en el hero público.
2. **`ProposalTable` (`src/components/interno/proposal-table.tsx`)**: Tabla de ítems principales con 5 columnas (`Cant. [11mm]`, `Ítem [40mm]`, `Descripción [auto]`, `Valor unitario [26mm]`, `Subtotal [28mm]`). El IVA se discrimina únicamente en el bloque resumen inferior.
3. **`ExtrasTable` (`src/components/interno/extras-table.tsx`)**: Tabla exclusiva para **Adicionales sugeridos** con 6 columnas (`Cant. [10mm]`, `Ítem [34mm]`, `Descripción [auto]`, `V. Unitario [22mm]`, `IVA (19%) [18mm]`, `Total [24mm]`). Cada fila suma el IVA al valor unitario y muestra el total con IVA incluido.
4. **`QuoteSheet` (`src/components/interno/quote-sheet.tsx`)**: Los datos del evento (`Evento`, fecha y lugar) aparecen **una sola vez**, ubicados a la derecha del bloque del cliente (debajo de las fechas de expedición).

## 5. Movimiento y Accesibilidad
- **Curva de animación estándar**: `EASE = [0.22, 1, 0.36, 1]` con `framer-motion` (`Reveal`, `Stagger`, `StaggerItem`).
- **`prefers-reduced-motion`**: Desactiva animaciones infinitas (`animate-gold-shimmer`, `animate-marquee`) automáticamente en `globals.css`.
- **Contraste e iconos**: Todo botón de solo icono incluye `aria-label`; iconos decorativos llevan `aria-hidden`.
