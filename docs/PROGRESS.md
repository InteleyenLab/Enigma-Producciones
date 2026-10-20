# PROGRESS — Estado del Proyecto, Trampas Conocidas y Cierre de Sesión

## 1. Estado Actual
- **Versión activa**: `v1.0` en producción interna y pública (Fase 1 completada al 100%).
- **Compilación y Linter**: `npm run build` y `npm run lint` pasan con **0 errores**.
- **Base de datos**: SQLite unificada en `/app/applet/db/custom.db` (con symlink en `/app/db/custom.db`), cotización base `#1586` y directorio de clientes (`CL-0001`+) operativos.

## 2. Lo que ya está Hecho (v1.0)
- [x] Sitio público bilingüe (`ES`/`EN`) con hero limpio (sin insignia de ciudad redundante) y Home depurado (sin secciones duplicadas de *Quiénes Somos* ni *Nuestros Servicios*).
- [x] Catálogo de servicios (`/servicios` y `/servicios/[slug]`) actualizado con especificaciones reales del Inventario 2026 y textos corporativos del Portafolio ENIGMA 2026.
- [x] Páginas legales completas (`/terminos`, `/privacidad`, `/aviso-legal`, `/cookies`) enlazadas en el pie de página (`SiteFooter`).
- [x] Cierre de sesión (`Logout`) corregido sin reinicio accidental de sesión al salir.
- [x] Hoja de cotización tamaño Oficio (`QuoteSheet` 216 × 356 mm en escala de grises) sin duplicación del bloque de Evento.
- [x] Tabla de adicionales sugeridos (`ExtrasTable`) con leyenda corporativa corta y cálculo automático de `V. Unitario + IVA (19%) = Total`.
- [x] Limpieza total de textos de stock en la base de datos de inventario, sincronizador de Google Sheets y editor de cotizaciones.

## 3. Lo que está Pendiente (Próximas Fases)
- [ ] **Fase 2 (v1.1)**: Implementar cuentas individuales con roles `ADMIN` vs `COMERCIAL` (ver tareas `T-2.1` a `T-2.5` en `docs/IMPLEMENTATION_PLAN.md`).
- [ ] **Fase 3 (v1.2)**: Pestaña de gestión de `Lead`s en el panel interno con conversión directa a cotización (`T-3.1` a `T-3.3`).

## 4. Trampas Conocidas (Lecciones Aprendidas — No Repetir)
1. **Doble ruta de SQLite (`../db/custom.db`)**: Prisma CLI resuelve rutas relativas desde `prisma/`, mientras que Next.js las resuelve desde `process.cwd()`. **Solución vigente**: `src/lib/db.ts` fuerza ruta absoluta a `/app/applet/db/custom.db` y existe enlace simbólico en `/app/db/custom.db`. Nunca cambiar a ruta relativa.
2. **Re-login fantasma al cerrar sesión**: Si al hacer logout no se elimina `?s=<token>` de `window.location.search`, `getClientSessionToken()` vuelve a leer el token de la URL y reactiva la sesión. **Solución vigente**: `clearClientSessionToken()` y `logout()` limpian `window.history.replaceState({}, "", "/interno")` antes de navegar.
3. **Diferencia de IVA entre Propuesta y Adicionales**: En la tabla principal (`ProposalTable`) la última columna es `Subtotal` (sin IVA, porque el IVA se suma en el recuadro inferior). En la tabla de adicionales (`ExtrasTable`), la última columna es `Total` **con el 19% de IVA ya sumado** sobre el valor unitario. No usar `ProposalTable` para renderizar adicionales.
4. **Stock en descripciones de equipos**: Nunca importar la columna «Cant. / Stock» de Google Sheets dentro del campo `description` de `InventoryItem`.

## 5. Ritual de Cierre de Sesión (Para Cualquier Agente)
Antes de dar por terminada cualquier intervención en el repositorio:
1. Ejecutar `npm run lint` y corregir cualquier advertencia o error de tipos/imports.
2. Ejecutar `npm run build` para verificar que todas las rutas estáticas y dinámicas compilan.
3. Verificar que `/app/applet/db/custom.db` conserva las cotizaciones y clientes existentes.
4. Actualizar la sección **2. Hecho** y **3. Pendiente** de este archivo (`docs/PROGRESS.md`).
