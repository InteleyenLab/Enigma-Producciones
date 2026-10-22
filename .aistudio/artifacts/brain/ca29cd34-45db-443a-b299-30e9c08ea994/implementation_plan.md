# Plan de Estandarización y Optimización de Rutas — ENIGMA Producciones

Plan de reestructuración y estandarización semántica de URLs, archivos y componentes de la plataforma ENIGMA Producciones para adoptar convenciones modernas en minúsculas, guiones y nomenclatura semántica profesional.

## User Review & Critical Decisions

> [!IMPORTANT]
> Decisiones confirmadas por el usuario en la fase de clarificación:
> - **Área privada (/interno)**: Se conserva `/interno` como prefijo raíz del panel privado, transformando las subrutas genéricas hacia nombres semánticos descriptivos (`/interno/dashboard`, `/interno/cotizaciones`, `/interno/configuracion`).
> - **URLs públicas**: Se mantienen intactas (`/servicios`, `/galeria`, `/cotizador`, `/nosotros`, `/contacto`, `/cotizacion/[token]`) para proteger el posicionamiento en buscadores (SEO) y los enlaces ya compartidos por WhatsApp con clientes.
> - **Retrocompatibilidad**: Se implementan reglas de redirección automática en `next.config.ts` para que cualquier URL antigua `/interno/panel/*` redirija de inmediato a su nueva dirección sin enlaces rotos.

---

## 1. Overview & Core Concept

- **Objetivo**: Elevar la arquitectura de navegación a estándares de la industria, reemplazando rutas acumuladas o anidadas de forma genérica (`/interno/panel`, `/interno/panel/config`) por rutas RESTful semánticas en español técnico (`/interno/dashboard`, `/interno/configuracion`, `/interno/cotizaciones/nueva`, `/interno/cotizaciones/[id]`).
- **Audiencia objetivo**: Carlos Puello (Gerente) y equipo de asesores comerciales de ENIGMA Producciones.
- **Valor agregado**: Navegación predecible, URLs limpias en la barra del navegador, historial de navegación coherente y prevención total de errores 404 mediante redirecciones automáticas.

---

## 2. User Experience & Visual Design

### Nueva Taxonomía de Navegación

```
PÚBLICO (Catálogo, Portafolio & Captura)
├── /                              (Página de Inicio / Hero / Servicios destacados)
├── /servicios                     (Portafolio oficial 2026 de producción técnica)
├── /servicios/[slug]              (Detalle técnico de cada categoría de servicio)
├── /galeria                       (Galería fotográfica de montajes reales)
├── /cotizador                     (Cotizador interactivo rápido hacia WhatsApp)
├── /nosotros                      (Historia, trayectoria y equipo de ENIGMA)
├── /contacto                      (Formulario institucional y canales de atención)
├── /cotizacion/[token]            (Propuesta interactiva y descargable para el cliente)
└── /terminos, /privacidad, etc.   (Páginas legales y de cookies)

PRIVADO (Panel de Operaciones & Propuestas)
├── /interno                       (Pantalla de autenticación y acceso con credenciales)
├── /interno/dashboard             (Panel principal: KPIs comerciales, gráficos y accesos)
├── /interno/cotizaciones/nueva    (Generador y editor de nueva cotización comercial)
├── /interno/cotizaciones/[id]     (Detalle, edición y trazabilidad de cotización existente)
├── /interno/cotizaciones/[id]/pdf (Hoja de cotización en formato Oficio para impresión)
├── /interno/inventario            (Catálogo 2026 de equipos, stock interno y tarifas)
├── /interno/crm                   (Pipeline Kanban de prospectos, clientes y ventas)
├── /interno/configuracion         (Ajustes globales: roles, empresa, términos y base de datos)
└── /interno/notificaciones        (Centro de alertas operativas y recordatorios)
```

### Experiencia de Navegación en el Panel Interno
- **Barra lateral unificada (`internal-sidebar.tsx`)**: Menú estilizado con enlaces directos a `/interno/dashboard`, `/interno/cotizaciones`, `/interno/inventario`, `/interno/crm` y `/interno/configuracion`.
- **Preservación de sesión en iframes**: Todos los enlaces internos siguen utilizando `withInternalSession()` para garantizar la propagación del token `?s=...` en el entorno de desarrollo y en producción.
- **Ruta de retorno clara**: Los botones de acción como "Volver al Dashboard" o "Nueva Cotización" apuntarán a las rutas normalizadas.

---

## 3. Key Product Decisions & Trade-Offs

- **Decisión 1: Mover `/interno/panel` a `/interno/dashboard` y agrupar cotizaciones bajo `/interno/cotizaciones/*`**:
  - *Enfoque*: Separar la vista de dashboard general del ciclo de vida de las propuestas (`/cotizaciones/nueva`, `/cotizaciones/[id]`, `/cotizaciones/[id]/pdf`).
  - *Por qué*: Mayor coherencia semántica. Antes, una cotización vivía en `/interno/panel/[id]`, lo que confundía el concepto de "panel" con una "propuesta".
  - *Alternativa descartada*: Mantener `/interno/panel` y solo renombrar subcarpetas; se descartó para cumplir con la solicitud explícita del usuario de contar con `/dashboard`.

- **Decisión 2: Redirecciones en `next.config.ts`**:
  - *Enfoque*: Crear un array de `redirects()` con `permanent: true` (código HTTP 308) que capture patrones antiguos como `/interno/panel/:path*`.
  - *Por qué*: Protege marcadores del navegador, enlaces en correos o historial previo de usuarios activos sin que experimenten pantallas de error 404.

- **Decisión 3: Preservar nombres de archivos de componentes de UI**:
  - *Enfoque*: Mantener los nombres de componentes funcionales en `src/components/interno/` usando kebab-case estricto (`quote-editor.tsx`, `crm-pipeline.tsx`, `internal-sidebar.tsx`) y solo actualizar sus enlaces internos y referencias.
  - *Por qué*: Evita roturas innecesarias en importaciones de TypeScript y respeta las reglas operativas de `AGENTS.md`.

---

## 4. Technical Architecture & Data Strategy

### Diagrama de Enrutamiento y Flujo de Navegación

```
┌────────────────────────────────────────────────────────┐
│                   Cliente / Navegador                  │
└───────────────────────────┬────────────────────────────┘
                            │
               ┌────────────┴────────────┐
               │                         │
     [Rutas Públicas]           [Rutas Privadas /interno]
     /servicios, /galeria       ┌────────┴────────┐
     /cotizador, /nosotros      │                 │
                                ▼                 ▼
                         /interno (Login)    /interno/dashboard (Auth)
                                                  │
                 ┌────────────────────────────────┼────────────────────────────────┐
                 │                                │                                │
                 ▼                                ▼                                ▼
    /interno/cotizaciones/...           /interno/inventario              /interno/configuracion
    ├── /nueva (Crear)                  (Catálogo de equipos)            (Roles, usuarios, BD)
    ├── /[id] (Editar/Ver)                        │                                │
    └── /[id]/pdf (Imprimir)            /interno/crm (Pipeline)          /interno/notificaciones
```

### Plan de Ejecución Paso a Paso

1. **Creación de las nuevas rutas en `src/app/interno/`**:
   - `src/app/interno/dashboard/page.tsx` (Migrado desde `/interno/panel/page.tsx`).
   - `src/app/interno/dashboard/layout.tsx` (Con `PanelShell`).
   - `src/app/interno/cotizaciones/nueva/page.tsx` (Migrado desde `/interno/panel/nueva/page.tsx`).
   - `src/app/interno/cotizaciones/[id]/page.tsx` (Migrado desde `/interno/panel/[id]/page.tsx`).
   - `src/app/interno/cotizaciones/[id]/pdf/page.tsx` (Migrado desde `/interno/panel/[id]/pdf/page.tsx`).
   - `src/app/interno/cotizaciones/[id]/download/route.ts` (Endpoint de descarga Chromium).
   - `src/app/interno/inventario/page.tsx` (Migrado desde `/interno/panel/inventario/page.tsx`).
   - `src/app/interno/crm/page.tsx` (Migrado desde `/interno/panel/crm/page.tsx`).
   - `src/app/interno/configuracion/page.tsx` (Migrado desde `/interno/panel/config/page.tsx`).
   - `src/app/interno/notificaciones/page.tsx` (Migrado desde `/interno/panel/notificaciones/page.tsx`).

2. **Configuración de Redirecciones en `next.config.ts`**:
   - Añadir mapa de redirecciones 308 desde `/interno/panel*` hacia las nuevas rutas correspondientes.

3. **Actualización de Enlaces en Componentes Internos**:
   - `src/components/interno/internal-sidebar.tsx`: Actualizar enlaces de navegación activa.
   - `src/components/interno/login-form.tsx`: Redirigir a `/interno/dashboard` tras login exitoso.
   - `src/components/interno/crm-pipeline.tsx`: Actualizar enlaces a cotizaciones y nuevo cliente.
   - `src/components/interno/quotes-table.tsx`: Actualizar enlaces de ver, editar y PDF a `/interno/cotizaciones/[id]`.
   - `src/components/interno/clients-table.tsx`: Actualizar enlaces a cotizaciones y CRM.
   - `src/components/interno/quote-editor.tsx`: Actualizar URLs de guardado y navegación.
   - `src/components/interno/quote-executive-header.tsx`: Actualizar enlaces a PDF y descarga.
   - `src/components/site/header.tsx`: Actualizar acceso privado a `/interno/dashboard`.

4. **Limpieza y Verificación**:
   - Eliminar el directorio obsoleto `/src/app/interno/panel/` una vez verificada la migración.
   - Ejecutar `lint_applet` y `compile_applet` para certificar 0 errores de compilación y enlaces intactos.
