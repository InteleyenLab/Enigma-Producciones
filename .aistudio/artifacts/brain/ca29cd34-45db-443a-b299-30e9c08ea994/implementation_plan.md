# Plan de Desarrollo Integral — ENIGMA Producciones v1.1

Plan maestro de reconstrucción y entrega de la plataforma web de producción de eventos de ENIGMA Producciones (Cartagena de Indias, Colombia), que integra el sitio público bilingüe de captación y el cotizador comercial interno con generación de propuestas en formato Oficio (216 × 356 mm) para descarga e impresión.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> **Decisiones confirmadas con el cliente**:
> 1. **Alcance y prioridad**: Reconstrucción y validación completa de ambos subsistemas: el sitio público de cara al cliente y el cotizador comercial interno con su motor de PDF.
> 2. **Entrega de cotizaciones en PDF**: Se habilitan ambos métodos: descarga de archivo PDF directo desde el servidor y botón de impresión optimizado para el navegador en tamaño Oficio estándar (216 × 356 mm).
> 3. **Catálogo e Inventario**: Se conserva activo el inventario precargado de 68 ítems en 13 categorías y 10 configuraciones comerciales, sirviendo de base inmediata para cotizaciones mientras el usuario prepara la actualización masiva de su inventario.

---

## 1. Overview & Core Concept

ENIGMA Producciones v1.1 es una solución integral para eventos sociales y corporativos de alto nivel en Cartagena (Bodas, XV Años, Grados, Corporativos y Pasarelas). Se compone de dos productos complementarios sobre el mismo servidor:

1. **Sitio Web Público + Cotizador Interactivo (Wizard 5 pasos)**:
   - Presentación de servicios (Sonido profesional, Iluminación, Efectos especiales, Pantallas LED, Tarimas y DJs).
   - Galería de portafolio categorizada con lightbox interactivo.
   - Cotizador inteligente para prospectos que calcula paquetes sugeridos (*Esencial*, *Premium*, *Signature ENIGMA*) y automatiza la captura del lead en base de datos junto a la apertura de un mensaje estructurado de WhatsApp al equipo de ventas.

2. **Cotizador Comercial Interno (`/interno`)**:
   - Acceso restringido con credenciales de servidor y cookie HTTP-only firmada con HMAC-SHA256.
   - Panel de control con listado de cotizaciones consecutivas que inician en el número `#1586`.
   - Editor de propuestas con autocompletado en cascada categoría → equipo, precios sugeridos, cálculo en vivo de subtotales, IVA (19%) y adicionales sugeridos.
   - Generación de cotización profesional idéntica al formato oficial (QuoteSheet v2.3), enlace secreto de solo lectura para el cliente (`/cotizacion/[token]`), e impresión/descarga directa.

---

## 2. User Experience & Visual Design

### 2.1 Identidad Visual y Sistema de Color (Globals & Tokens)
Siguiendo la constitución de diseño de *Landing & Marketing* y *SaaS Dashboard*:
- **Canvas dominante (60%)**: Negro profundo (`#0b0a08`) para el tema oscuro por defecto y marfil cálido (`#f8f4ea`) para el tema claro, con conmutación sin flash visual y persistencia en `localStorage`.
- **Estructura y tarjetas (30%)**: Superficies en `#16130e` con pseudo-bordes dorados sutiles (`gold-ring-card`) y divisores hairline de 1px.
- **Acentos (10%)**: Dorado refinado (`#c9a227`, dorado claro `#e8cf7a`, dorado profundo `#8f7117`). Gradientes utilitarios `.text-gradient-gold` y barras de progreso elegantes.
- **Tipografía**:
  - Títulos y display: `Playfair Display` (serif editorial con ligaduras elegantes).
  - Cuerpo de texto: `Jost` (sans-serif geométrica de alta legibilidad).
  - Hoja de cotización comercial (PDF y cliente): `Poppins` para encabezados y números, `Inter` para cuerpo y especificaciones tabulares (`tabular-nums`), garantizando reproducción tipográfica fiel en cualquier dispositivo.

### 2.2 Diseño de la Hoja de Cotización (Fiel al documento de muestra)
La hoja de propuesta comercial sigue rigurosamente el formato oficial en escala de grises para máxima elegancia y legibilidad de impresión:
- **Formato físico**: Hoja única tamaño Oficio (216 × 356 mm) con márgenes calibrados a 0 para PDF.
- **Encabezado superior**: Título sobrio *"Cotización"*, bloque derecho con isotipo y texto *"ENIGMA PRODUCCIONES · Cartagena, Colombia"*.
- **Metadatos del cliente y evento**:
  - Datos de cliente: Nombre, correo, teléfono y código unificado de cliente (`CL-XXXX`).
  - Metadatos de propuesta: Cotización No. `#1586`, fecha con hora Bogotá de expedición y fecha de validez.
  - Evento: Tipo de evento (ej. Bodas) y ubicación con fecha visible (ej. *19 de diciembre 2026 · Museo Naval*).
- **Detalle de la propuesta**: Tabla con encabezado negro (`#0b0a08`), columnas `Cant.`, `Ítem`, `Descripción`, `Valor Unitario` y `Subtotal`. Bandas horizontales de categoría con fondo gris claro (`#e5e5e5`) y filas alternas cebra (`#ffffff` / `#f5f5f5`).
- **Resumen financiero**: Subtotal de ítems, IVA (19%) y caja negra con texto blanco en negrita para el **TOTAL**.
- **Sección de Adicionales Sugeridos**: Encabezado distintivo con aclaración en itálica *"No incluyen IVA"* y mensaje persuasivo que no altera el total del evento principal.
- **Condiciones comerciales y validez**: Viñetas con rombos (`#595959`), desglose de anticipo (30% y 70%), validez en días, horario de montaje y firma de gerencia.
- **Franja de pie de página**: Barra oscura (`#1a1a1a`) con teléfonos, correo oficial y dominio web.

---

## 3. Key Product Decisions & Trade-Offs

| Decisión | Enfoque Implementado | Razón Técnica / Beneficio |
| :--- | :--- | :--- |
| **Persistencia de Datos** | SQLite local (`db/custom.db`) vía Prisma 6 con cliente singleton blindado con Proxy | Mantiene cero dependencias de red externas en el entorno de desarrollo, permite arrancar con los 68 equipos y cotización #1586 existentes de inmediato. |
| **Generación de PDF** | Soporte dual: API con Chromium headless (`/download`) + Vista optimizada para `window.print()` con CSS `@page` en Oficio | Si el hosting o sandbox carece de binarios de Chromium, el botón de imprimir en navegador genera el PDF idéntico y con vectorización perfecta. |
| **Consecutivos y Clientes** | Serie desde `#1586` y códigos `CL-####` reutilizables por número telefónico | Respeta las reglas comerciales vigentes de la empresa sin reiniciar numeraciones históricas. |
| **Wizard de Cotización** | Formulario de 5 pasos en cliente con recomendación en vivo de paquete y envío dual (Lead DB + WhatsApp) | Asegura que ningún lead se pierda si el usuario no culmina la conversación en WhatsApp, registrándolo en base de datos. |
| **Internacionalización** | Diccionario TypeScript tipado sin librerías pesadas | Cambio instantáneo de idioma (ES/EN) en memoria sin reloads ni dependencias complejas. |

---

## 4. Technical Architecture & Data Strategy

### 4.1 Diagrama de Arquitectura del Sistema

```
┌────────────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER (Next.js 16)                       │
├──────────────────────────────────┬─────────────────────────────────────┤
│          Sitio Público           │         Cotizador Interno           │
│  - Home con Hero & Marquee       │  - Login (/interno) con HMAC cookie │
│  - Catálogo de Servicios (6)     │  - Panel de Cotizaciones (#1586+)   │
│  - Portafolio y Lightbox         │  - Editor de Propuestas en Cascada  │
│  - Wizard de Cotización (5 pasos)│  - Configuración (Equipos/Ajustes)  │
│  - Página Cliente /cotizacion/[t]│  - Vista de Hoja Oficio (216x356mm) │
└─────────────────┬────────────────┴──────────────────┬──────────────────┘
                  │                                   │
                  ▼                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                       SERVER LAYER (API Routes)                        │
├──────────────────────────────────┬─────────────────────────────────────┤
│        Endpoints Públicos        │         Endpoints Protegidos        │
│  - GET /api/gallery              │  - POST /api/interno/login & logout │
│  - POST /api/leads               │  - GET/POST /api/interno/quotes     │
│                                  │  - GET/PUT/DEL /api/interno/quotes/id
│                                  │  - GET/POST/PUT /api/interno/inventory
│                                  │  - GET/PUT /api/interno/settings    │
│                                  │  - GET /download (Chromium Headless)│
└─────────────────┬────────────────┴──────────────────┬──────────────────┘
                  │                                   │
                  ▼                                   ▼
┌────────────────────────────────────────────────────────────────────────┐
│                 DATA LAYER (Prisma 6 + SQLite)                         │
│  - Lead           (Captura de prospectos web)                          │
│  - GalleryItem    (Fotos y categorías de portafolio)                   │
│  - Quote          (Cotizaciones consecutivas con ítems JSON)           │
│  - InventoryItem  (Catálogo de 68 equipos en 13 categorías)            │
│  - AppSetting     (Ajustes de IVA, validez, términos y empresa)        │
└────────────────────────────────────────────────────────────────────────┘
```

### 4.2 Modelo de Datos y Entidades

1. **`Lead`**: Registro de prospectos provenientes del wizard y formulario de contacto (`name`, `phone`, `email`, `eventType`, `guests`, `eventDate`, `services`, `package`, `message`, `source`, `status`).
2. **`Quote`**: Propuestas comerciales (`number` único desde 1586, `clientCode`, `clientName`, `clientPhone`, `clientEmail`, `eventType`, `eventDate`, `venue`, `issueDate`, `dueDate`, `items` en JSON serializado, `extras` en JSON, `terms`, `notes`, `status`, `shareToken` aleatorio).
3. **`InventoryItem`**: Equipamiento (`category`, `name`, `description`, `unitPrice`, `unit`, `order`, `active`).
4. **`AppSetting`**: Parámetros clave-valor (`terms_default`, `iva_rate`, `validity_days`, datos de contacto de gerencia).
5. **`GalleryItem`**: Imágenes del portafolio con títulos bilingües y categorías.

---

## 5. Fases de Ejecución y Plan de Trabajo

### Fase 1: Verificación de Paridad del Modelo de Datos e Inventario
- Validar el esquema en `prisma/schema.prisma` y asegurar la integridad de `db/custom.db`.
- Confirmar la presencia de los 68 equipos activos en sus 13 categorías y los 10 registros de `AppSetting`.
- Mantener la cotización de prueba `#1586` para validación inmediata de renderizado.

### Fase 2: Robustecimiento de la Hoja de Cotización (QuoteSheet v2.3)
- Afinar la hoja física de 216 × 356 mm (`QuoteSheet` y `ProposalTable`) para coincidir al milímetro con el documento PDF de muestra:
  - Encabezados de tabla en `#0b0a08` con texto blanco de 8.5 px.
  - Franjas de categoría en `#e5e5e5` con tipografía mayúscula nítida.
  - Filas alternas blanco / `#f5f5f5` con cantidades tabulares y formato de moneda en pesos colombianos (`cop()`).
  - Caja negra de **TOTAL** con texto blanco en negrita.
  - Sección de adicionales sugeridos sin IVA con el texto comercial exacto.
  - Condiciones en viñetas rombo (`#595959`) y firma de gerencia.
  - Franja inferior con iconos de teléfono, correo y sitio web.

### Fase 3: Flujo de Exportación Dual de PDF y Página del Cliente
- Optimizar la ruta `/interno/panel/[id]/pdf` con la barra superior de acciones (`Volver a editar`, `Copiar enlace del cliente`, `Imprimir` y `Descargar PDF`).
- Verificar que la página pública no indexable `/cotizacion/[token]` monte la hoja completa, el ajuste `FitScale` para teléfonos móviles y el botón flotante de WhatsApp.
- Validar la ruta `/interno/panel/[id]/download` con su fallback automático de instrucciones de impresión cuando el entorno no tenga Chromium.

### Fase 4: Editor Comercial Interno y Panel de Control
- Revisar el formulario `QuoteEditor`:
  - Reloj en vivo de expedición con zona horaria de Bogotá en creación.
  - Selector en cascada Categoría → Equipo que rellena automáticamente descripción sugerida y valor unitario.
  - Opción de ítem libre *"Otro… (escribir a mano)"*.
  - Tabla separada de adicionales sugeridos con borde destacado.
  - Cálculo de totales reactivo en tiempo real con IVA configurable.
- Validar el listado principal en `/interno/panel` con acciones de edición, duplicación (generando consecutivo nuevo en estado borrador) y eliminación segura.

### Fase 5: Cotizador Público y Sitio Web
- Validar el wizard de 5 pasos en `/cotizador`:
  - Paso 1 (Tipo de evento), Paso 2 (Detalles e invitados con slider), Paso 3 (Servicios con opciones), Paso 4 (Presupuesto y notas), Paso 5 (Contacto).
  - Reglas de recomendación de paquete (*Esencial*, *Premium*, *Signature ENIGMA*).
  - Envío dual: persistencia en la tabla `Lead` y apertura de WhatsApp con mensaje preformateado.
- Inspección de páginas públicas: `/` (Home con parallax y contadores), `/servicios` (con sus 6 slugs detallados), `/galeria` (con lightbox y filtros), `/nosotros` y `/contacto`.

### Fase 6: Pruebas de Paridad y Verificación Final
- Ejecutar la lista de verificación de paridad de 18 puntos detallada en el Capítulo 12 de la especificación técnica.
- Confirmar compilación limpia (`compile_applet`) y ausencia de errores de linting (`lint_applet`).
