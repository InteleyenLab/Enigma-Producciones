# IMPLEMENTATION_PLAN — Plan de Implementación por Fases

## Fase 1: Consolidación Sitio Público 2026 y Cotizador v1.0 (COMPLETADA)
**Criterio de completitud**: Sitio público alineado al Portafolio 2026 e inventario real, páginas legales activas, cierre de sesión sin bucles, hoja de cotización oficio sin duplicados y cálculo de IVA en adicionales funcionando sin errores de compilación.

1. **[HECHO] T-1.1**: Corregir cierre de sesión (`logout` en `panel-topbar.tsx`, `clearClientSessionToken` en `interno-client.ts` y `POST /api/interno/logout`) limpiando cookies, `localStorage`, `sessionStorage` y query param `?s=`.
2. **[HECHO] T-1.2**: Eliminar la insignia `"Producción de eventos · Cartagena, Colombia"` del `HomeHero` público y restaurar el bloque de Misión en `/nosotros`.
3. **[HECHO] T-1.3**: Retirar las secciones redundantes de *Quiénes Somos* y *Nuestros Servicios* exclusivamente del Home (`/`), conservándolas en `/nosotros` y `/servicios`.
4. **[HECHO] T-1.4**: Actualizar `src/lib/services-data.ts` y `src/lib/i18n.ts` con las referencias reales del inventario ENIGMA 2026 (RCF HDL20A, EVOX 12, AudioCenter K-LA218/MA118, Midas M32/MR18, Shure SLX4/BLX4R/Beta/SM, Sennheiser G4, Beam 7R/10R/ALED, Chauvet, Obsidian NX-P, Well Par, Core V6, Hazer, Sparkular, CO2, pistas y estructuras truss).
5. **[HECHO] T-1.5**: Crear páginas legales (`/terminos`, `/privacidad`, `/aviso-legal`, `/cookies`) y enlazarlas en `SiteFooter`.
6. **[HECHO] T-1.6**: Eliminar bloque duplicado de Evento en `QuoteSheet`, acortar leyenda corporativa de adicionales e implementar `ExtrasTable` con columna `IVA (19%)` y `Total` con IVA sumado.
7. **[HECHO] T-1.7**: Eliminar cualquier rastro o generación de texto de stock en las descripciones de equipos (`db.ts`, `sheets-sync`, `quote-editor.tsx`).

---

## Fase 2: Acceso Multiusuario con Roles Admin vs Comercial — v1.1 (PENDIENTE)
**Bloqueada por**: Fase 1 (Completada).
**Criterio de completitud**: El administrador puede crear cuentas para el equipo comercial; cada comercial inicia sesión con su propio usuario, crea/edita sus cotizaciones en `< 3 min` y no puede borrar cotizaciones ni alterar la configuración global.

1. **[PENDIENTE] T-2.1**: Añadir modelo `User` en `prisma/schema.prisma` (`id`, `username` único, `name`, `passwordHash`, `role` enum `'ADMIN' | 'COMERCIAL'`, `active`, `createdAt`) y campo opcional `createdByUserId` / `createdByName` en `Quote`.
2. **[PENDIENTE] T-2.2**: Actualizar `src/lib/interno-auth.ts` para incluir el `role` y `username` en el payload firmado HMAC (`<username>.<role>.<expires>.<mac>`) manteniendo compatibilidad con el usuario maestro de `.env`.
3. **[PENDIENTE] T-2.3**: Restringir endpoints administrativos (`DELETE /api/interno/quotes/[id]`, `/api/interno/settings`, `/api/interno/inventory/*`) exclusivamente al rol `ADMIN` devolviendo `403 Forbidden` si el rol es `COMERCIAL`.
4. **[PENDIENTE] T-2.4**: Crear pestaña «Equipo Comercial» dentro de `/interno/panel/config` (visible solo para `ADMIN`) para crear, activar/desactivar y restablecer contraseñas de usuarios comerciales.
5. **[PENDIENTE] T-2.5**: Mostrar en la tabla de cotizaciones (`QuotesTable`) y en el PDF (`Elaborada por`) el nombre y cargo del usuario que generó la cotización.

---

## Fase 3: Analítica de Conversión y Seguimiento de Leads — v1.2 (PENDIENTE)
**Bloqueada por**: Fase 2.
**Criterio de completitud**: Los prospectos que llenan el cotizador público aparecen en una pestaña del panel interno y pueden convertirse en borrador de cotización con un clic.

1. **[PENDIENTE] T-3.1**: Añadir pestaña `Prospectos Web (Leads)` en `/interno/panel` que liste los registros de la tabla `Lead` con su estado (`nuevo`, `contactado`, `cerrado`).
2. **[PENDIENTE] T-3.2**: Añadir botón **«Convertir en Cotización»** en cada `Lead` que abra `/interno/panel/nueva` precargando nombre, teléfono, correo, fecha y tipo de evento del prospecto.
3. **[PENDIENTE] T-3.3**: Incorporar indicador de tasa de conversión (`aprobadas / enviadas`) y tiempo promedio de creación en `RecentActivity`.
