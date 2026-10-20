# TRD — Documento de Requisitos Técnicos y Arquitectura

## 1. Stack Tecnológico
| Capa | Tecnología | Versión | Justificación |
| :--- | :--- | :--- | :--- |
| **Framework Full-Stack** | Next.js (App Router, `output: "standalone"`) | `16.4.1` | Renderizado híbrido SSR/RSC y rutas API en un único proceso Node/Bun. |
| **UI & Lenguaje** | React + TypeScript | `19.0.0` / `5.x` | Tipado estricto y componentes servidor/cliente. |
| **Estilos & Animación** | Tailwind CSS v4 + Framer Motion + Lucide | `4.x` / `12.23.x` | Cero CSS runtime costoso y transiciones suaves. |
| **ORM & Base de Datos** | Prisma Client + SQLite | `6.19.x` | Cero costo de servidor externo, lecturas en `< 5 ms` y archivo único en volumen persistente. |
| **Motor de PDF** | Playwright (`chromium`) + Python `pypdf` (`scripts/expand_pdf.py`) | `1.59.x` | Generación de PDF vectorial tamaño oficio (216 × 356 mm) y post-procesado opcional de capas OCG. |

## 2. Arquitectura del Sistema
Monolito full-stack desplegado en contenedor con almacenamiento persistente local:
1. **Capa de Presentación Pública (`src/app/(público)`)**: Componentes cliente hidratados con el contexto bilingüe `LangProvider` (`src/lib/i18n.ts`) y datos estáticos de alto rendimiento (`src/lib/services-data.ts`).
2. **Capa de Presentación Interna (`src/app/interno`)**: Server Components con `export const dynamic = "force-dynamic"` que validan sesión (`requireSession`) y consultan Prisma directamente en el servidor.
3. **Capa de API (`src/app/api`)**: Route Handlers REST para mutaciones desde cliente (`authFetch`).
4. **Capa de Persistencia (`src/lib/db.ts`)**: Singleton de `PrismaClient` con resolución absoluta hacia `/app/applet/db/custom.db` y auto-inicialización de tablas e inventario base si el archivo está vacío.

## 3. Estructura de Carpetas
```text
/
├── db/custom.db                 # Enlace simbólico / base SQLite activa
├── docs/                        # Documentación técnica del proyecto
├── prisma/schema.prisma         # Esquema de datos Prisma (6 modelos)
├── public/images/               # Activos fotográficos del portafolio, equipos y logos
├── scripts/
│   ├── expand_pdf.py            # Inyección de capas OCG interactivas en PDF
│   ├── import-inventario.ts     # Importador del inventario oficial 2026
│   └── seed-interno.ts          # Semilla de inventario y ajustes base
└── src/
    ├── app/                     # Rutas Next.js (públicas, /cotizacion/[token], /interno, /api)
    ├── components/
    │   ├── interno/             # Componentes del cotizador privado y QuoteSheet (PDF)
    │   ├── share/               # Escala responsiva (FitScale) para vista de cliente
    │   ├── site/                # Componentes del sitio público (Header, Footer, QuoterPro)
    │   └── ui/                  # Primitivas de interfaz (shadcn/ui)
    └── lib/                     # Lógica de negocio (quote.ts, db.ts, interno-auth.ts, i18n.ts)
```

## 4. Requisitos No Funcionales (con Cifras)
- **Presupuesto de infraestructura**: **0 a 20 USD/mes** (1 instancia VPS o contenedor Cloud Run con volumen persistente montado).
- **Tiempo de respuesta SSR/API**: `< 150 ms` (p95) en consultas locales SQLite.
- **Tiempo de generación de PDF**: `< 4.5 segundos` con Chromium precalentado; `< 100 ms` al usar impresión nativa del navegador (`window.print()`).
- **Disponibilidad de datos**: 100% de consistencia entre entorno de desarrollo y build standalone mediante ruta absoluta resuelta en `src/lib/db.ts`.

## 5. Tolerancia a Fallos (Qué pasa si cae cada servicio)
| Componente / Servicio Externo | Modo de Fallo | Comportamiento de Respaldo (Fallback) |
| :--- | :--- | :--- |
| **Chromium / Playwright** (Descarga PDF en servidor) | No instalado o sin memoria en el contenedor (`HTTP 503`) | El usuario pulsa el botón **«Imprimir / Guardar PDF»** (`PrintButton`) que invoca `window.print()` con el nombre del archivo ya asignado en `document.title` (`Cliente · Cotización #N`). |
| **Python 3 + `pypdf`** (Modo `?mode=layers`) | Falla el script `expand_pdf.py` | `download/route.ts` captura la excepción y entrega automáticamente el PDF estándar legible sin fallar la descarga. |
| **Google Sheets CSV** (Sincronización de inventario) | Hoja privada, caída de red o cambio de columnas | El endpoint `/api/interno/inventory/sheets-sync` aborta sin corromper la tabla `InventoryItem` local y devuelve el diagnóstico exacto. |
| **Cookies de terceros bloqueadas** (Iframe preview) | El navegador rechaza `Set-Cookie` | `interno-client.ts` mantiene la sesión vía `localStorage`, parámetro `?s=` y cabeceras `Authorization` / `X-Session-Token`. |

## 6. Restricciones Técnicas y Decisiones Clave
1. **Puerto fijo**: El servidor debe escuchar siempre en el puerto `3000`.
2. **Prohibido `window.alert` / `window.open` bloqueante**: Compatible con ejecución dentro de iframes.
3. **Zona horaria fija**: Toda fecha de expedición y vencimiento se formatea explícitamente en `America/Bogota` (`es-CO`).
4. **Decisión de arquitectura (ADR-01)**: Se mantiene SQLite sobre volumen persistente en lugar de motores externos pagos para cumplir el presupuesto de `0–20 USD/mes` con latencia cero de red.
5. **Decisión de producto (ADR-02)**: El PDF y la vista `/cotizacion/[token]` comparten un único componente (`QuoteSheet`) en escala de grises tamaño oficio (216 × 356 mm) para garantizar fidelidad visual 1:1.
