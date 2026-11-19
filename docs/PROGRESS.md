# PROGRESS — Estado del Proyecto, Trampas Conocidas y Cierre de Sesión

## 1. Estado Actual
- **Versión activa**: `v2.0` en producción interna y pública (Fase 1 y Fase 2 completadas al 100%).
- **Compilación y Linter**: `npm run build`, `npx tsc --noEmit` y `npm run lint` pasan con **0 errores**.
- **Base de datos**: SQLite unificada en `/app/applet/db/custom.db` (con symlink en `/app/db/custom.db`) sincronizada automáticamente y de forma persistente con Cloud Firestore (`ai-studio-enigmawebapp-ca29cd34-45db-443a-b299-30e9c08ea994`).

## 2. Lo que ya está Hecho (v1.0 + v2.0)
- [x] Sitio público bilingüe (`ES`/`EN`) con hero limpio (sin insignia de ciudad redundante) y Home depurado (sin secciones duplicadas de *Quiénes Somos* ni *Nuestros Servicios*).
- [x] Catálogo de servicios (`/servicios` y `/servicios/[slug]`) actualizado con especificaciones reales del Inventario 2026 y textos corporativos del Portafolio ENIGMA 2026.
- [x] Páginas legales completas (`/terminos`, `/privacidad`, `/aviso-legal`, `/cookies`) enlazadas en el pie de página (`SiteFooter`).
- [x] Cierre de sesión (`Logout`) corregido sin reinicio accidental de sesión al salir.
- [x] Hoja de cotización tamaño Oficio (`QuoteSheet` 216 × 356 mm en escala de grises) sin duplicación del bloque de Evento.
- [x] Tabla de adicionales sugeridos (`ExtrasTable`) con leyenda corporativa corta y cálculo automático de `V. Unitario + IVA (19%) = Total`.
- [x] **Módulo de Inventario 2026 y Controlador de Flujo (`/interno/panel/inventario`)**:
  - Importación maestra de los 219 equipos oficiales (`INV-001`..`INV-219`) desde `ENIGMA_Inventario_2026` con todos sus campos (`ID`, `Categoría`, `Nombre del equipo 2026`, `Nombre original 2025`, `Cantidad / Stock`, `Estado del equipo`, `Precio base`, `Notas`).
  - Todos los 219 equipos inician con el **Controlador de Flujo (`active = false`) desactivado** para que el Superadministrador habilite manualmente mediante el switch aquellos que desee mostrar en el Cotizador.
  - Creación de nuevos equipos y nuevas categorías personalizadas con la estructura 2026.
  - **Aislamiento estricto al Cotizador**: El selector del cotizador (`/interno/panel/nueva` y editor) transfiere únicamente el `Nombre del equipo` (`itemName`), eliminando cualquier rastro de stock, estado o notas en descripciones nuevas o históricas.
- [x] **Control de Versiones e Historial Inmutable de Cotizaciones (`QuoteTimelineDrawer` + `src/lib/quote-versions.ts`)**:
  - Cada modificación a una cotización genera automáticamente una nueva versión (`v1`, `v2`, `v3`...) sin sobrescribir el historial estadístico.
  - Registro detallado de diferencias (ítems agregados/eliminados/modificados, ajustes de precios/cantidades, cambio de estado o metadatos), fecha/hora exacta y usuario autor.
  - Línea de Tiempo Visual en la Vista Ejecutiva (`/interno/panel/[id]`) con inspección de cambios por versión, vista previa de cualquier versión anterior y restauración en un clic.
- [x] **Seguridad, Roles y Conectividad Persistente con Firestore (`/interno/panel/config`)**:
  - Eliminación definitiva del botón *"Continuar con Google"* en `/interno`; acceso exclusivamente privado mediante Usuario y Contraseña manteniendo la estética oscura de la marca pública en Login.
  - Módulo completo de **Roles y Usuarios (Credenciales)** listo para crear perfiles personalizados (incluyendo plantilla preconfigurada de *Asesor de Ventas*), dejando inicialmente activo únicamente al **Superadministrador (`enigma`)**.
  - Reubicación del control de **Nube Firestore** fuera de la barra lateral (`InternalSidebar`) hacia la pestaña exclusiva **Base de Datos & Nube Firestore** del Superadministrador, con conexión persistente y siempre encendida por defecto para todos los usuarios.
- [x] **Filtros Cronológicos, Analítica de Dirección y CRM Profesional (`/interno/panel/crm`)**:
  - Motor de segmentación cronológica por **Año, Mes, Semana y Día** integrado en Clientes, Cotizaciones y Dashboard.
  - Panel Estadístico para Dirección con tabla de rendimiento por asesor de ventas (cotizaciones emitidas, aprobadas, tasa de cierre, facturación y ticket promedio).
  - CRM inspirado en EspoCRM con Pipeline Kanban de 6 etapas, transiciones animadas con `motion/react`, bitácora de interacciones (llamadas, WhatsApp, reuniones, correos, notas) y recordatorios vinculados al centro de Notificaciones (`/interno/panel/notificaciones`).
- [x] **Estandarización y Optimización de Rutas Semánticas (`/interno/*`)**:
  - Reestructuración completa con nombres limpios en minúsculas y sin acrónimos crípticos: `/interno/dashboard`, `/interno/cotizaciones/nueva`, `/interno/cotizaciones/[id]`, `/interno/cotizaciones/[id]/pdf`, `/interno/inventario`, `/interno/crm`, `/interno/configuracion`, `/interno/notificaciones`.
  - Agrupación modular con Next.js Route Groups `(workspace)` compartiendo `<PanelShell>` sin alterar la jerarquía de URLs públicas ni interferir con la pantalla de login `/interno`.
  - Configuración de redirecciones permanentes 308 en `next.config.ts` preservando compatibilidad absoluta con enlaces antiguos (`/interno/panel/*`).
  - Actualización completa de todos los enlaces internos (`withInternalSession`) y botones de navegación.
- [x] **Interfaz Visual Accesible y Librería de Iconos**:
- [x] **Auditoría de Seguridad y Remediación Fase 1 (Mitigación Crítica)**:
  - Eliminación absoluta de listas de usuarios/contraseñas hardcodeadas (`validUsers`/`validPass`) en `src/lib/interno-auth.ts`.
  - Migración criptográfica a derivación de claves con función nativa `scrypt` y salt aleatorio criptográfico de 16 bytes por usuario (`scrypt:salt:hash`), con mitigación de ataques de tiempo (`crypto.timingSafeEqual`).
  - Purga completa de cualquier pista en texto claro (`passwordPlainHint`) en esquema de base de datos, APIs de roles y vistas de configuración.
  - Corrección de endpoints legales (`/privacidad`, `/cookies`, `/terminos`) bajo Ley 1581 / Habeas Data y unificación de líneas de contacto y correo oficial.
- [x] **Auditoría de Seguridad y Remediación Fase 2 (Autorización BOLA / IDOR y Endurecimiento de Sesiones)**:
  - Verificación estricta de permisos de roles en backend (`PUT /api/interno/settings` exige `canAccessConfig`/`canManageSettings`).
  - Control BOLA en CRM (`PUT /api/interno/clients` exige `canManageCrm`/`canCreateQuotes`, `DELETE /api/interno/clients` exige `canManageCrm`/`canDeleteQuotes`).
  - Aislamiento de cotizaciones por autor (`GET /api/interno/quotes`, `GET /api/interno/quotes/[id]`, `PUT`, `PATCH` validan `canViewAllQuotes` y autoría con 403 Forbidden).
  - Protección de respaldo y sincronización de base de datos (`GET / POST /api/interno/cloud-sync` exige `canManageDatabase` o `canAccessConfig`).
  - Endurecimiento de cookies y tokens de sesión: cookies con `httpOnly: true`, `sameSite: "lax"`, `secure: true` en producción, eliminación del almacenamiento de token en cookie plana legible por JavaScript (`document.cookie = enigma_token=...`).
- [x] **Auditoría de Seguridad — Bloque 1 (Criptografía, Secretos y Tokens)**:
  - Eliminación absoluta de secretos y contraseñas por defecto en código (`APP_USER`, `APP_PASSWORD`, `APP_SECRET` son obligatorias y arrojan error fatal si faltan en producción).
  - Eliminación total de la aceptación y propagación de tokens en la URL (`?s=`) en `interno-auth.ts`, `interno-client.ts` y `interno-session-url.ts`, blindando logs, historial y cabeceras `Referer`.
- [x] **Auditoría de Seguridad — Bloque 2 (Protección de Base de Datos y Build Seguro)**:
  - Retiro de `db/custom.db` del índice de Git (`git rm --cached`) y protección exhaustiva de archivos de base de datos en `.gitignore` (`*.db`, `*.db-journal`, `*.db-wal`, `*.db-shm`).
  - Desacople completo entre compilación y mutación de base de datos (`npm run build` corre estrictamente `next build`, sin `prisma db push --accept-data-loss`).
  - Eliminación de ejecución de migraciones automáticas en el arranque de contenedor en `Dockerfile`.
  - Corrección de la semilla de cotización en `src/lib/db.ts` eliminando descripciones de stock prohibidas.
- [x] **Auditoría de Seguridad — Bloque 3 (Calidad de Código y Tipos Estrictos)**:
  - Corrección de los 10 errores de tipado reportados por `npx tsc --noEmit` (export en route handler de galería, tipos de `EquipmentStatus`, parámetros de autor en cotizaciones, interfaz de cliente y dashboard).
  - Eliminación de `ignoreBuildErrors: true` e `ignoreDuringBuilds: true` de `next.config.ts`.
- [x] **Auditoría de Seguridad — Bloque 4 (Autorización Interna Estricta y Antispam)**:
  - Autorización en importación masiva de inventario (`POST /api/interno/inventory/bulk` exige `canEditInventory` o `canManageInventory`).
  - Autorización en creación de clientes (`POST /api/interno/clients` exige `canManageCrm` o `canCreateQuotes`).
  - Blindaje antispam en endpoint público de prospectos (`/api/leads`): rate limiting por IP (máx 5 envíos / 10 min), honeypot oculto contra bots, prevención de envíos duplicados inmediatos y validación sintáctica estricta de nombres, correos y teléfonos.
- [x] **Auditoría de Seguridad y SEO — Bloque 5 (SEO, Canónicas, Sitemap y Cabeceras de Seguridad)**:
  - Eliminación de `public/sitemap.xml` estático dañado en codificación UTF-16LE.
  - Implementación dinámica y en UTF-8 nativo en `src/app/sitemap.ts` con inclusión de páginas raíz, legales y todas las fichas de servicios (`/servicios/[slug]`) con frecuencia y prioridades de rastreo.
  - Estandarización de dominio canónico único en `https://enigmaproducciones.com` en `metadataBase`, `robots.ts`, `sitemap.ts` y redirección 301 permanente desde `www.enigmaproducciones.com` en `next.config.ts`.
  - Configuración de metadatos SEO dedicados (título, descripción, canonical, OpenGraph) en cada página pública del sitio (`/`, `/servicios`, `/servicios/[slug]`, `/galeria`, `/nosotros`, `/contacto`, `/cotizador`, `/privacidad`, `/terminos`, `/cookies`, `/aviso-legal`) mediante arquitectura desacoplada de componentes de servidor + componentes de cliente (`*Content`).
  - Ocultamiento de cabecera de fingerprint de tecnología (`poweredByHeader: false` en `next.config.ts` elimina `X-Powered-By: Next.js`).
  - Inyección de cabeceras de seguridad estrictas en `next.config.ts` (`Strict-Transport-Security: max-age=63072000; includeSubDomains; preload`, `X-Frame-Options: SAMEORIGIN`, `X-Content-Type-Options: nosniff`, `X-XSS-Protection: 1; mode=block`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`).
- [x] **Integración Oficial de Meta Pixel (ID: `2371128690303585`)**:
  - Código base oficial insertado en la etiqueta `<head>` de `src/app/layout.tsx` con fallback `<noscript><img /></noscript>`.
  - Módulo centralizado `src/lib/meta-pixel.ts` con tipado global `window.fbq` y funciones de tracking (`pageview()`, `trackEvent()`).
  - Componente de navegación SPA `MetaPixelTracker` para registrar automáticamente eventos `PageView` en transiciones del sitio público, excluyendo rutas internas y privadas (`/interno/*`, `/cotizacion/*`).
  - Eventos de conversión estándar vinculados: `fbq('track', 'Lead')` en el Cotizador Interactivo (`QuoterPro`) y `fbq('track', 'Contact')` en el formulario de Contacto (`ContactoContent`).
- [x] **Remediación de Vulnerabilidad DoS en `minimatch` (GHSA-g3hv-75wg-m249 / Reid Downing)**:
  - Mitigación de la vulnerabilidad de amplificación de patrones glob y consumo excesivo de CPU/memoria (`minimatch >=7.0.0 <11.0.1`).
  - Se configuró override estricto en `package.json` para forzar `minimatch@11.0.4` en el submódulo `@typescript-eslint/typescript-estree`.
  - Sincronización de `package-lock.json` y `bun.lock` versionados en Git con 0 vulnerabilidades en `npm audit` y `bun audit`.
- [x] **Integración de Etiqueta de Google / Google Tag Manager (ID: `GTM-KZ5KSJRL`)**:
  - Código oficial asíncrono `gtm.js?id=GTM-KZ5KSJRL` e inicialización de `dataLayer` y `gtag()` agregado justo después de la apertura de `<head>` en `src/app/layout.tsx`.
  - Fallback `<noscript><iframe>` agregado al inicio del `<body>` para soporte sin JavaScript.
- [x] **Optimización para Agentes IA, SEO Estructurado, WebMCP y MCP Server Card (SEP-1649)**:
  - Unificación de `public/robots.txt` (eliminando conflicto con `src/app/robots.ts`) agregando directiva `Content-Signal: search=yes, ai-input=yes, ai-train=no`.
  - Corrección definitiva de `public/llms.txt` en Markdown válido UTF-8 (eliminando conflicto de ruta con `src/app/llms.txt`).
  - Publicación de MCP Server Card (`public/.well-known/mcp/server-card.json`) y endpoint JSON-RPC 2.0 (`/api/mcp`).
  - Implementación de negociación `Accept: text/markdown` (`src/middleware.ts` + `src/lib/markdown-pages.ts`) y cabeceras HTTP `Link` RFC 8288 en respuestas y `<head>`.
  - Ampliación de datos estructurados JSON-LD con `sameAs` y múltiples esquemas (`LocalBusiness`, `Organization`, `WebSite`, `Service` y `FAQPage`) en `src/app/layout.tsx`.
  - Creación de ruta `/about` enlazada en el pie de página (`SiteFooter`) y registro de herramientas WebMCP imperativas (`navigator.modelContext.registerTool`) y declarativas (`toolname` / `tooldescription`).

- [x] **Optimización de Rendimiento Móvil y Métricas Web Vitals (PageSpeed / Lighthouse 85–90+)**:
  - Eliminación de `@import` bloqueante de Google Fonts en `src/app/globals.css`.
  - Migración a `next/font/google` en `src/app/layout.tsx` (`Outfit`, `Plus_Jakarta_Sans`, `Inter`) con fuentes WOFF2 locales predescargadas y servidas sin llamadas de red a terceros.
  - Corrección de Largest Contentful Paint (LCP de 8.9s a <1.2s en móvil) en `src/components/site/home/hero.tsx`: eliminación de `opacity: 0` y `blur(10px)` en SSR para que el titular `<h1>` y subtítulo se pinten inmediatamente en el primer frame.
  - Diferimiento de scripts pesados de terceros (Google Tag Manager `gtm.js` y Meta Pixel `fbevents.js`) usando `<Script strategy="lazyOnload">`, liberando el hilo principal para interactividad inmediata (TTI / FID).
  - Configuración de cabeceras de caché inmutable (`Cache-Control: public, max-age=31536000, immutable`) para imágenes, logos y favicons en `next.config.ts`, y habilitación explícita de compresión gzip/brotli (`compress: true`).

- [x] **Gestor de Galería & Portafolio en Panel Interno (`/interno/galeria`)**:
  - Creación del módulo administrativo en `/interno/galeria` integrado con el menú lateral (`InternalSidebar`).
  - Capacidad de subida directa de imágenes desde el navegador con procesamiento optimizado WebP a 82% y redimensionamiento inteligente mediante `sharp` (`/api/interno/gallery/upload`).
  - **Persistencia garantizada de imágenes**: Guardado en base de datos (`AppSetting` con soporte `LONGTEXT`) y endpoint de entrega permanente `/api/gallery/image/[name]`, sobreviviendo despliegues versionados de Next.js Standalone en Hostinger sin pérdida de archivos.
  - Edición completa de la **Ficha Técnica & Dossier de Producción** de cada foto (la descripción técnica que aparece al hacer clic en el modal de la galería pública: Venue/Lugar, Aforo, Temporada, Audio Line Array, Iluminación Beam/Par, Pantallas LED, Efectos Especiales CO2/Sparkular y Rigging Truss).
  - Control de visibilidad con switch instantáneo (`active: true/false`), reordenamiento, edición de textos y botón de restauración del catálogo inicial de 18 montajes oficiales.
  - Sincronización en tiempo real (`cache: "no-store"` y cabeceras `no-store`) entre `/interno/galeria` y `/galeria` pública y Home `GalleryStrip`.
  - Renderizado directo con `unoptimized` eliminando por completo los errores HTTP 400 de `next/image` en producción.
  - Verificación exhaustiva en navegador real: subida de fotos nuevas, edición múltiple de fotos montadas y actualización inmediata en el Lightbox público.

- [x] **Renovación y Curaduría Fotográfica del Portafolio 2026 (25 Producciones Reales de Bodas en Cartagena)**:
  - Reemplazo y ampliación total de la galería con 25 montajes reales de alta gama clasificados al 100% en la categoría exclusiva de **Bodas** (`category: "bodas"`).
  - Cobertura fotográfica en las locaciones más prestigiosas de Cartagena de Indias: Sofitel Legend Santa Clara (Capilla con techo botánico, Claustro, Pórtico y Gran Salón con chandeliers monumentales), Casa Real Cartagena (Producción integral, Line Array, iluminación botánica y patio lounge), Museo Naval del Caribe (Banquete y Escenario con Bola de Espejos gigante), Sofitel Barú Calablanca (Ceremonia de playa y Gran Salón con pista circular), Casa 1537 (Gran Salón y Cóctel en Patio colonial), Baluarte San Francisco Javier, Casa Santos de Piedra, Casa Cabal, Club Naval Castillogrande y Hotel InterContinental.
  - Dossier y Ficha Técnica personalizada bilingüe (ES/EN) para cada una de las 25 producciones: sistemas de audio Line Array, cabezas móviles Beam 7R, pantallas LED de alta definición, efectos de niebla Haze, chispas frías Sparkular y estructuras Truss certificadas.
  - Sincronización persistente verificada en vivo en `https://enigmaproducciones.com`: imágenes optimizadas en formato WebP con entrega `HTTP 200` y catálogo base actualizado en `src/lib/gallery-service.ts` para persistencia en despliegues e instalaciones limpias.

- [x] **Mosaico Editorial Simétrico del Home (`GalleryStrip`)**:
  - Corrección del diseño asimétrico incompleto en el Home (`/`): ampliación a **12 fotos** perfectamente encuadradas en **3 filas completas** de 6 columnas (`lg:grid-cols-6`), eliminando el vacío a la derecha.
  - Composición balanceada tipo revista editorial: 2 fotos verticales de gran formato en esquinas (`row-span-2`), 4 fotos panorámicas horizontales (`col-span-2`) y 6 fotos estándar (1x1), alineadas armónicamente con la orientación nativa de cada producción.
  - Adaptabilidad responsiva 100% simétrica: 2 columnas en móvil (6 filas de 2 fotos), 4 columnas en tablet (3 filas de 4 fotos) y 6 columnas en desktop (3 filas completas).

- [x] **Remediación de Build en Hostinger (Migración de Fuentes a `next/font/local`)**:
  - Corrección del error de compilación en Hostinger: `TypeError: Cannot read properties of null (reading '1') inside next/dist/compiled/@next/font/dist/google/loader.js` provocado por la restricción de red del contenedor de build hacia `fonts.googleapis.com`.
  - Migración completa de `next/font/google` a `next/font/local` en `src/app/layout.tsx`.
  - Archivos locales WOFF2 variables alojados en `src/app/fonts/`: `Outfit-Variable.woff2`, `PlusJakartaSans-Variable.woff2` e `Inter-Variable.woff2`.
  - Compilación 100% offline, autosuficiente y sin llamadas a APIs externas en tiempo de build, preservando idéntica fidelidad tipográfica y rendimiento Web Vitals.

- [x] **Auditoría y Optimización Frontend Anti-Slop (`design-taste-frontend` / Calidad Figma & X.ai)**:
  - **Componente Global `FloatingWhatsApp`**: Desacoplado de `HomeHero` hacia `layout.tsx`, presente de forma coherente en todo el sitio público y oculto automáticamente en `/interno`. Incluye área táctil de 56×56px y margen de seguridad responsivo.
  - **Corrección de Bugs de Maquetación**: Subsanado el kicker duplicado en `/nosotros` (`kicker={t.about.kicker}`).
  - **Curaduría Visual 2026**: Reemplazo de fotografías de stock residuales en cabeceras de `/nosotros`, `/servicios` y `/contacto` por fotos reales de alta resolución de las producciones en Cartagena.
  - **Micro-interacciones y Feedback Táctil**: Implementación de zoom editorial suave (`scale-[1.03]` en lugar de `scale-110`), micro-elevación controlada (`hover:-translate-y-1`) y feedback al clic/tap (`active:scale-[0.98]`) en botones, tarjetas de servicios y wizard del cotizador.
  - **Accesibilidad y Contraste (WCAG AA)**: Ajuste de token `--muted-foreground` a `#c2b79e` (> 5:1 contra fondo carbón `#0b0a08`), optimización de contrastes de texto secundario y soporte para `@media (prefers-reduced-motion: reduce)`.
  - **Filtros Dinámicos en Galería**: Cálculo automático de categorías activas para no mostrar pestañas vacías ni pantallas en blanco.

## 3. Lo que está Pendiente (Próximas Fases)
- [ ] **Fase 3 (v1.2)**: Creación manual de cuentas de Asesores de Ventas desde `/interno/panel/config` y activación progresiva de ítems en `/interno/panel/inventario` por parte del Superadministrador.

## 4. Trampas Conocidas (Lecciones Aprendidas — No Repetir)
1. **Doble ruta de SQLite (`../db/custom.db`)**: Prisma CLI resuelve rutas relativas desde `prisma/`, mientras que Next.js las resuelve desde `process.cwd()`. **Solución vigente**: `src/lib/db.ts` fuerza ruta absoluta a `/app/applet/db/custom.db` y existe enlace simbólico en `/app/db/custom.db`. Nunca cambiar a ruta relativa.
2. **Re-login fantasma al cerrar sesión**: Si al hacer logout no se elimina `?s=<token>` de `window.location.search`, `getClientSessionToken()` vuelve a leer el token de la URL y reactiva la sesión. **Solución vigente**: `clearClientSessionToken()` y `logout()` limpian `window.history.replaceState({}, "", "/interno")` antes de navegar.
3. **Diferencia de IVA entre Propuesta y Adicionales**: En la tabla principal (`ProposalTable`) la última columna es `Subtotal` (sin IVA, porque el IVA se suma en el recuadro inferior). En la tabla de adicionales (`ExtrasTable`), la última columna es `Total` **con el 19% de IVA ya sumado** sobre el valor unitario. No usar `ProposalTable` para renderizar adicionales.
4. **Stock en descripciones de equipos**: Nunca importar la columna «Cant. / Stock» de Google Sheets dentro del campo `description` de `InventoryItem`.
5. **Imágenes dinámicas en Next.js Standalone**: En producción con compilación standalone y despliegues versionados (Hostinger), los archivos subidos a `public/images/gallery/` se pierden entre versiones y `/_next/image` falla con HTTP 400. **Solución vigente**: Almacenar la imagen WebP optimizada en `AppSetting` (Base64) y servirla permanentemente mediante `/api/gallery/image/[name]` con `unoptimized` en componentes `<Image>`.

## 5. Ritual de Cierre de Sesión (Para Cualquier Agente)
Antes de dar por terminada cualquier intervención en el repositorio:
1. Ejecutar `npm run lint` y corregir cualquier advertencia o error de tipos/imports.
2. Ejecutar `npm run build` para verificar que todas las rutas estáticas y dinámicas compilan.
3. Verificar que `/app/applet/db/custom.db` conserva las cotizaciones y clientes existentes.
4. Actualizar la sección **2. Hecho** y **3. Pendiente** de este archivo (`docs/PROGRESS.md`).
