# CODE_STYLE — Convenciones de Código y Reglas del Framework

## 1. Principios Generales
1. **Una sola fuente de verdad para cálculos y formatos**: Toda operación sobre precios, IVA, moneda colombiana (COP) y fechas de Bogotá vive exclusivamente en `src/lib/quote.ts`.
2. **Paridad absoluta Pantalla ↔ PDF**: Cualquier cambio visual a la cotización se hace en `src/components/interno/quote-sheet.tsx` (y sus subcomponentes `ProposalTable` y `ExtrasTable`), nunca duplicando plantillas HTML.
3. **Cero datos inventados**: Los textos del sitio público (`src/lib/services-data.ts`, `src/lib/i18n.ts`) reflejan únicamente los equipos reales del inventario ENIGMA 2026 y su portafolio oficial.

## 2. Nombres y Ubicación de Archivos
| Elemento | Convención | Ejemplo |
| :--- | :--- | :--- |
| Archivos de componentes y librerías | `kebab-case.tsx` / `kebab-case.ts` | `quote-sheet.tsx`, `extras-table.tsx`, `interno-auth.ts` |
| Componentes React exportados | `PascalCase` (exportación nombrada, salvo `page.tsx` y `layout.tsx` que usan `export default`) | `export function QuoteSheet(...)` |
| Funciones y helpers | `camelCase` | `extraRowCalculations()`, `formatClientName()`, `withInternalSession()` |
| Constantes globales | `UPPER_SNAKE_CASE` | `QUOTE_NUMBER_START`, `INVENTORY_CATEGORIES` |
| Alias de importación | Siempre `@/*` apuntando a `./src/*` | `import { db } from "@/lib/db";` |

## 3. Reglas Obligatorias de Negocio en el Código

### 3.1 Cálculo de IVA: Propuesta Principal vs Adicionales Sugeridos
- **Propuesta principal (`items`)**: Usa `rowSubtotal(item)` (`qty * unitPrice`) en cada fila y discrimina el IVA al final con `quoteTotals(items, ivaRate)`.
- **Adicionales sugeridos (`extras`)**: El valor unitario ingresado por el administrador es la base antes de IVA; el sistema **calcula y suma el IVA (19%) fila por fila** usando `extraRowCalculations(item, ivaRate)` y `extrasTotals(extras, ivaRate)`:
  - `ivaUnit = Math.round(unitPrice * (ivaRate / 100))`
  - `rowIva = Math.round(qty * ivaUnit)`
  - `rowTotal = Math.round(qty * (unitPrice + ivaUnit))`
- En la vista impresa/PDF (`ExtrasTable`) y en el editor (`QuoteEditor` con `showIvaColumn`), la tabla de adicionales muestra siempre las columnas: `Cant.`, `Ítem`, `Descripción`, `V. Unitario`, `IVA (19%)` y `Total`.

### 3.2 Prohibición de Stock en Descripciones
- Nunca concatenar ni guardar disponibilidad o cantidades de inventario (`"Stock: X"`, `"X disponibles"`) en el campo `description` de `InventoryItem` ni al seleccionar un ítem en el cotizador.
- Mantener la función `cleanDesc()` activa en `src/components/interno/quote-editor.tsx` y el filtro de columnas en `sheets-sync/route.ts`.

### 3.3 Formateo de Nombres de Clientes y Moneda
- Nombres de clientes: Pasar siempre por `formatClientName()` (`src/lib/client-utils.ts`) antes de guardar o mostrar en PDF (*Title Case* ortográfico).
- Moneda: Formatear con `cop(n)` (`Intl.NumberFormat("es-CO", { maximumFractionDigits: 0 })`) y parsear entradas de usuario con `parseCopInput(v)`.

## 4. Reglas de Next.js (App Router) y React
- **Server Components por defecto**: Añadir `"use client"` únicamente cuando el archivo use hooks (`useState`, `useEffect`, `useMemo`) o eventos del DOM.
- **Páginas dinámicas internas**: Todas las páginas bajo `src/app/interno/**` y `src/app/cotizacion/[token]` deben declarar `export const dynamic = "force-dynamic";`.
- **Peticiones desde cliente autenticado**: Usar siempre `authFetch()` de `@/lib/interno-client` en lugar de `fetch()` nativo para garantizar que el token viaje por cabecera y query param.
- **Navegación interna**: Envolver las rutas hacia `/interno/panel*` con `withInternalSession(href, token)`.

## 5. Manejo de Errores, Formato y Commits
- En bloques `try/catch` de API routes, devolver `NextResponse.json({ error: "Mensaje claro en español" }, { status: 4xx | 5xx })`.
- Verificar siempre con `npm run lint` y `npm run build` antes de cerrar cualquier tarea.
- Mensajes de commit en español o inglés conciso con prefijo semántico (`feat:`, `fix:`, `docs:`, `refactor:`).
