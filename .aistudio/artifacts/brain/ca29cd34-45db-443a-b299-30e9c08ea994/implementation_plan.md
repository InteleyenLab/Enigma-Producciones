# Plan Maestro de Modificaciones y Rediseño — ENIGMA Producciones

Plan integral de ajustes de diseño, experiencia de usuario y arquitectura para el portal público de ENIGMA Producciones y su cotizador interno, basado en las 16 especificaciones del cliente, el inventario técnico 2026 y las respuestas de alineación.

---

## Decisiones Críticas Confirmadas

> [!IMPORTANT]
> Se han incorporado las directrices exactas confirmadas en la sesión de alineación y el análisis del documento de inventario de 10 páginas:

- **Tipografía de Alto Impacto**: Se sustituye la tipografía serif anterior (cuyo símbolo `&` resultaba discordante) por una familia sans-serif geométrica moderna (`Outfit` / `Plus Jakarta Sans`) con espaciado equilibrado para títulos como *"Producción integral para tu evento"* e *"Iluminación & Estructura"*.
- **Dashboard Interno con Modo Claro por Defecto y Gráficos**: Implementación de un panel analítico completo que arranca por defecto en **Modo Claro** (con selector a Modo Oscuro), visualizando: volumen mensual de cotizaciones y presupuestos, tasa de conversión, ranking de equipos más cotizados con ingresos comparativos y alerta de vencimiento de cotizaciones.
- **Jerarquía del Header Interno**: Etiqueta simplificada a solo **"cotizador"** bajo la marca ENIGMA. Se eliminan los botones redundantes ("Datos de empresa" y "Nueva cotización" duplicado del header) y se otorga el protagonismo estelar al botón principal **"NUEVA COTIZACIÓN"**.
- **Privacidad y Limpieza del Cotizador Público**: Se remueve toda funcionalidad de búsqueda y visualización de propuestas del cotizador público; este opera exclusivamente como generador de propuestas enviado directamente al canal oficial (WhatsApp / Formulario).
- **Depuración de Navegación Pública y Home**: Eliminación de la pestaña "COTIZA" y de la página "COTIZACIONES / Portal de propuestas" en la barra de navegación. Retiro total de la sección *"cotización de prueba verificada"* en la página de inicio.
- **Galería Portafolio Visual**: Rediseño limpio enfocado en la fotografía sin sobrecarga de textos en la cuadrícula, con modal interactivo detallado al hacer click en cada evento.
- **Página Nosotros con FAQ Avanzado**: Reemplazo de la sección *"¿Por qué elegir a ENIGMA?"* por un acordeón interactivo de preguntas frecuentes de alta conversión técnica y comercial.
- **Página de Contacto y Footer**: Retiro del botón/icono redundante de "web" en CTAs y footer, eliminación del mapa estático de Google, rediseño del bloque de atención corporativa y actualización de la firma a *"Construido por HomeLab"*.
- **Inventario Técnico 2026**: Integración de las referencias reales del PDF (subwoofers AudioCenter, RCF EVOX 12, consolas Midas 32/MR18, Shure Beta 57A/58 y sE Electronics V7, luces robóticas Beam ALED 480 SW, Par LED inalámbricos, luces de feria 15m, pantallas LED modulares, estructuras y energía).

---

## 1. Visión General y Experiencia de Usuario

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                       ENIGMA PRODUCCIONES (Cartagena)                       │
├──────────────────────────────────────┬──────────────────────────────────────┤
│            PORTAL PÚBLICO            │          COTIZADOR INTERNO           │
│  • Home: Hero + Producción + Video   │  • Vista por Defecto: Modo Claro     │
│  • Servicios: Equipos reales 2026    │  • Toggle Instantáneo Claro/Oscuro   │
│  • Galería: Portafolio + Modal       │  • KPIs: Volumen mes, conversión     │
│  • Nosotros: Storytelling + FAQ      │  • Gráficos: Ingresos y equipos top  │
│  • Contacto: Corporativo sin mapa    │  • Vencimientos: Alertas activas     │
│  • Cotizador público directo a WA    │  • CTA Principal: NUEVA COTIZACIÓN   │
│  • Footer: "Construido por HomeLab"  │  • Configuración & Inventario DB     │
└──────────────────────────────────────┴──────────────────────────────────────┘
```

### A. Portal Público y Navegación
1. **Header Principal (Top Bar Contract)**:
   - Zona 1: Logo ENIGMA.
   - Zona 2: Enlaces limpios sin redundancias: `Servicios`, `Nosotros`, `Galería`, `Contacto`. (Se eliminan las pestañas "COTIZA" y "COTIZACIONES").
   - Zona 3: Botón de acción único y destacado: **"Cotiza tu evento"** que conduce directamente a `/cotizador`.
2. **Página de Inicio (Home)**:
   - Se elimina por completo la sección *"cotización de prueba verificada"*.
   - Nueva tipografía geométrica de alto impacto en los titulares centrales, garantizando que el carácter `&` se renderice estilizado y armónico.
3. **Página de Servicios (`/servicios` y `/servicios/[slug]`)**:
   - Mantiene la estructura visual moderna de fichas por servicio incorporando las referencias técnicas del PDF de inventario (Sonido en vivo, Consolas Midas, Microfonía Shure/sE, Luces robóticas Beam, Iluminación de feria y pantallas LED).
4. **Página Galería (`/galeria`)**:
   - Transformación a portafolio fotográfico de alta gama: imágenes en cuadrícula limpia con overlay sutil al hover (nombre de evento y locación).
   - Modal interactivo al hacer click: visor de fotos en alta resolución, ficha de servicios desplegados (sonido, luces, pantallas), fecha y locación.
5. **Página Nosotros (`/nosotros`)**:
   - Reemplazo de la sección tradicional por un acordeón interactivo de Preguntas Frecuentes (FAQ) con respuestas directas sobre capacidad técnica, tiempos de montaje, cobertura en Cartagena y las Islas, respaldo eléctrico y estándares de seguridad.
6. **Página de Contacto (`/contacto`)**:
   - Eliminación del CTA y botón redundante de "web" (tanto en las tarjetas como en el pie de página).
   - Eliminación del mapa estático de Google.
   - Nuevo bloque corporativo de alta presentación institucional: atención a wedding planners, agencias y clientes corporativos con horarios y canales directos.
7. **Footer Global**:
   - Firma actualizada: *"Construido por HomeLab"*.
   - Eliminación del icono circular web redundante.

---

## 2. Cotizador Interno y Dashboard Analítico

### A. Identidad y Navegación del Panel Interno
- **Subtítulo de marca**: Bajo el isotipo/logo de ENIGMA se mostrará únicamente **"cotizador"** (removiendo "cotizador interno").
- **Barra de acciones depurada**:
  - Se elimina el botón "Datos de empresa" de la barra superior (ya forma parte integral del panel de Configuración).
  - Se elimina el botón duplicado "Nueva cotización" del header secundario.
  - El botón **"NUEVA COTIZACIÓN"** se posiciona como el elemento más visible, prominente y con diseño prioritario en la parte superior del panel.
- **Selector de Modo Claro / Modo Oscuro**:
  - Por defecto, el cotizador interno inicia en **Modo Claro** (Light Mode) con fondos limpios marfil/blanco roto, contraste nítido y acentos dorados/negros de alta legibilidad.
  - Interruptor accesible en el header para alternar a Modo Oscuro según la preferencia del usuario.

### B. Dashboard Analítico Dinámico
Ubicado en `/interno/panel` arriba de la tabla de propuestas:
1. **Barra de Métricas Clave (KPIs Tabulares)**:
   - **Volumen del Mes**: Total de cotizaciones creadas este mes y monto consolidado.
   - **Presupuesto Pendiente**: Suma de propuestas en estado *Borrador* y *Enviada*.
   - **Tasa de Conversión**: Porcentaje de propuestas aprobadas respecto al total cotizado.
   - **Alertas de Vencimiento**: Conteo y listado de propuestas enviadas próximas a expirar o sin respuesta en más de 7 días.
2. **Gráfico de Rendimiento Mensual**:
   - Visualización por barras/área con la evolución de cotizaciones creadas vs. aprobadas en el último trimestre.
3. **Gráfico de Equipos Más Cotizados & Comparativa de Ingresos**:
   - Gráfico de barras horizontales que analiza qué categorías y equipos (pantallas LED, cabinas RCF, iluminación robótica, microfonía) generan mayor volumen y facturación acumulada.
4. **Tabla de Cotizaciones**:
   - Mantiene la capacidad completa de edición, cambio de estado, duplicación y generación de PDF formal con numeración consecutiva.

---

## 3. Arquitectura Técnica y Flujo de Datos

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                           ARQUITECTURA DE DATOS                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                       │
     ┌─────────────────────────────────┴─────────────────────────────────┐
     ▼                                                                   ▼
┌───────────────────────────┐                       ┌───────────────────────────┐
│     PÚBLICO (Next.js)     │                       │    INTERNO (Protegido)    │
├───────────────────────────┤                       ├───────────────────────────┤
│ • /cotizador              │                       │ • /interno/panel          │
│   (Envío a WhatsApp/API)  │                       │   (Dashboard + Gráficos)  │
│ • /galeria (Modal Light)  │                       │ • /interno/panel/nueva    │
│ • /nosotros (FAQ Accord.) │                       │ • /interno/panel/[id]     │
│ • /contacto (Corp. info)  │                       │ • /interno/panel/config   │
└─────────────┬─────────────┘                       └─────────────┬─────────────┘
              │                                                   │
              ▼                                                   ▼
┌───────────────────────────┐                       ┌───────────────────────────┐
│       Notificación        │                       │       Prisma + SQLite     │
│  WhatsApp / Lead Storage  │                       │ • Quote (ítems, totales)  │
│  (Sin acceso a DB quotes) │                       │ • InventoryItem (PDF 2026)│
└───────────────────────────┘                       │ • AppSetting (IVA, datos) │
                                                    └───────────────────────────┘
```

---

## 4. Plan de Ejecución Paso a Paso

1. **Tipografía y Estilos Base**:
   - Configuración de la fuente geométrica de alta legibilidad para titulares y eliminación del glifo discordante del ampersand `&`.
   - Adición de tokens CSS para soportar Modo Claro por defecto en el cotizador interno.
2. **Depuración del Portal Público**:
   - Modificación del `Header` y navegación móvil (eliminación de pestañas "COTIZA" y "COTIZACIONES").
   - Limpieza de la página `Home` (retiro de la tarjeta de cotización de prueba).
   - Ajustes en `/contacto` (remoción de mapa y botón web; nuevo bloque corporativo).
   - Ajustes en `Footer` (actualización de firma "Construido por HomeLab" y retiro de icono web).
3. **Rediseño de Galería y Nosotros**:
   - Implementación del visor modal interactivo en `/galeria`.
   - Implementación del acordeón FAQ en `/nosotros`.
4. **Cotizador Público (`/cotizador`)**:
   - Remoción de la barra de búsqueda y visualizador de propuestas privadas; confirmación del flujo directo de solicitud.
5. **Dashboard y Header del Cotizador Interno**:
   - Actualización del Topbar interno ("cotizador", eliminación de botones redundantes, selector Claro/Oscuro).
   - Rediseño del hero interno con protagonismo principal del botón "NUEVA COTIZACIÓN".
   - Construcción del nuevo componente de Dashboard con métricas de conversión, gráficos de volumen/ingresos, equipos más cotizados y recordatorios de vencimiento.
6. **Actualización de Inventario**:
   - Carga y actualización de las referencias técnicas del PDF 2026 en la base de datos de inventario y fichas de servicios.
7. **Verificación y Compilación**:
   - Ejecución de `lint_applet` y `compile_applet` para asegurar cero errores de build y funcionamiento fluido en navegador.
