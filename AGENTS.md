# AGENTS.md — Guía Operativa para Agentes de Código

## 1. El Proyecto en Tres Líneas
Plataforma web pública bilingüe (ES/EN) y sistema interno de cotizaciones para **ENIGMA Producciones**, empresa de producción técnica de eventos en Cartagena de Indias, Colombia.
El sitio público presenta el portafolio real 2026 y captura prospectos hacia WhatsApp, mientras que el panel privado (`/interno`) permite armar propuestas en menos de 3 minutos con directorio de clientes (`CL-0001`+) y catálogo de equipos.
Cada cotización se emite en una hoja única tamaño Oficio (216 × 356 mm) en escala de grises tanto en enlace interactivo (`/cotizacion/[token]`) como en PDF descargable.

## 2. Qué Documento Leer Según la Tarea
| Si tu tarea implica... | Lee primero este documento |
| :--- | :--- |
| Entender objetivos, métricas de negocio o alcance de versión | `docs/PRD.md` |
| Modificar rutas, navegación, login/logout o flujos de usuario | `docs/APP_FLOW.md` |
| Cambiar estilos, colores, tipografías o diseño de la hoja PDF (`QuoteSheet`) | `docs/DESIGN_SYSTEM.md` |
| Revisar stack, rendimiento, tolerancia a fallos o arquitectura | `docs/TRD.md` |
| Consultar tablas SQLite, modelos Prisma o reglas de persistencia | `docs/DATABASE.md` |
| Crear o editar endpoints REST en `src/app/api/**` | `docs/API.md` |
| Tocar sesiones HMAC, cookies, permisos o páginas legales | `docs/SECURITY.md` |
| Escribir componentes React/Next.js o cálculos de precios e IVA | `docs/CODE_STYLE.md` |
| Implementar la siguiente funcionalidad planificada (ej. roles v1.1) | `docs/IMPLEMENTATION_PLAN.md` |
| Configurar variables de entorno, backups o despliegue en producción | `docs/DEPLOYMENT.md` |
| Ver qué está terminado, qué falta y qué trampas evitar | `docs/PROGRESS.md` |

*(Nota: Por tratarse de un monolito compacto, se omitieron `TESTING.md` y `DECISIONS.md`; las decisiones arquitectónicas clave están en `docs/TRD.md` §6).*

## 3. Cómo se Trabaja
1. Lee `docs/PROGRESS.md` y el documento específico de la tabla anterior antes de editar cualquier archivo.
2. Haz todos los cambios de código necesarios respetando las funciones centralizadas en `src/lib/quote.ts`, `src/lib/db.ts` y `src/lib/interno-client.ts`.
3. Ejecuta la verificación de linter y compilación al finalizar tu secuencia de cambios.
4. Actualiza `docs/PROGRESS.md` si completaste una tarea de `docs/IMPLEMENTATION_PLAN.md`.

## 4. Reglas Estrictas

### SIEMPRE
- **Cálculo de IVA en Adicionales**: Usar `extraRowCalculations()` y `extrasTotals()` de `src/lib/quote.ts` junto con `ExtrasTable` (`src/components/interno/extras-table.tsx`) para que cada adicional sume el 19% de IVA a su valor unitario y muestre las columnas `V. Unitario`, `IVA (19%)` y `Total`.
- **Peticiones y Enlaces Internos**: Usar `authFetch()` para llamadas a `/api/interno/*` y `withInternalSession()` para enlaces dentro de `/interno/panel*` (soporte obligatorio para iframes sin cookies).
- **Base de Datos Única**: Mantener la conexión SQLite apuntando a `/app/applet/db/custom.db` (con symlink en `/app/db/custom.db`).
- **Paridad PDF / Web**: Realizar cualquier ajuste de diseño de la cotización en `QuoteSheet` (`src/components/interno/quote-sheet.tsx`) en escala de grises y tamaño oficio (`216mm × 356mm`).

### NUNCA
- **Nunca mostrar stock en descripciones**: Prohibido guardar o mostrar cantidades de inventario (`"Stock: X"`, `"X disponibles"`) en las descripciones de ítems de la propuesta o adicionales.
- **Nunca inventar equipos ni textos comerciales**: En las páginas públicas (`/servicios`, `/nosotros`) usar exclusivamente la información real del inventario 2026 y del Portafolio ENIGMA 2026.
- **Nunca volver a agregar elementos eliminados por diseño**: No añadir la insignia `"Producción de eventos · Cartagena, Colombia"` en `HomeHero`, no volver a poner las secciones de *Quiénes Somos* ni *Nuestros Servicios* en el Home (`/`), y no duplicar el bloque de Evento en `QuoteSheet`.
- **Nunca usar `window.alert` ni exponer secretos con `NEXT_PUBLIC_`**: Usar `useToast()` para notificaciones y mantener credenciales solo en el servidor.

### PREGUNTAR ANTES DE
- Modificar o eliminar columnas existentes en `prisma/schema.prisma` que contengan datos en `Quote` o `Client`.
- Cambiar el porcentaje de IVA por defecto (`19%`), el número inicial del consecutivo (`#1586`) o las reglas de cálculo en `src/lib/quote.ts`.
- Añadir dependencias externas pesadas en `package.json` o servicios pagos que superen el presupuesto de `0–20 USD/mes`.

## 5. Comandos Principales
```bash
npm run dev              # Servidor de desarrollo en puerto 3000
npm run lint             # Validación estática con ESLint
npm run build            # Compilación de producción Next.js (standalone) + copia de estáticos
npm run start            # Inicia servidor de producción en puerto 3000
npx prisma db push       # Sincroniza esquema Prisma con SQLite sin perder datos
npm run inventory:import # Reimporta catálogo oficial de equipos 2026
```

## 6. Qué Significa «Terminado» (Definition of Done)
Una tarea solo está terminada cuando:
1. Cumple exactamente el requisito funcional y visual sin romper las reglas de la sección 4.
2. `npm run lint` finaliza con **0 errores**.
3. `npm run build` compila todas las rutas estáticas y dinámicas con **código de salida 0**.
4. Los datos existentes en `/app/applet/db/custom.db` permanecen intactos.
