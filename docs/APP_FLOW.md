# APP_FLOW — Flujos de Usuario y Mapa de Rutas

## 1. Mapa de Rutas
### 1.1 Rutas Públicas (Visitante y Cliente)
| Ruta | Pantalla | Propósito |
| :--- | :--- | :--- |
| `/` | Inicio (`Home`) | Hero principal, cinta animada (`Marquee`), resumen introductorio, tira de galería, FAQ y CTA (sin secciones redundantes de Servicios ni Quiénes somos). |
| `/servicios` | Catálogo de Servicios | Listado de las 6 líneas técnicas con especificaciones reales del Portafolio 2026. |
| `/servicios/[slug]` | Detalle de Servicio | Ficha técnica profunda (`sonido`, `iluminacion-y-estructura`, `pantallas-led`, `efectos-especiales`, `dj-profesionales`, `tarimas-y-pistas`). |
| `/galeria` | Galería de Eventos | Portafolio fotográfico filtrable por categoría (`bodas`, `quinceaneras`, `corporativos`) con visor lightbox. |
| `/nosotros` | Quiénes Somos | Historia, misión, visión, valores corporativos y solvencia técnica en Cartagena. |
| `/cotizador` | Cotizador Público (`QuoterPro`) | Asistente interactivo en 4 pasos que registra un `Lead` y abre WhatsApp con el resumen. |
| `/contacto` | Contacto | Formulario directo (guarda `Lead` con `source="contacto"`) y canales oficiales. |
| `/cotizacion/[token]` | Vista de Propuesta del Cliente | Hoja tamaño oficio en escala de grises de solo lectura, autoescalable (`FitScale`), accesible mediante `shareToken`. |
| `/terminos`, `/privacidad`, `/aviso-legal`, `/cookies` | Páginas Legales | Cumplimiento normativo colombiano (Ley 1581 de 2012, condiciones comerciales, propiedad intelectual y cookies). |

### 1.2 Rutas Privadas (Panel Interno `/interno`)
| Ruta | Pantalla | Permiso | Propósito |
| :--- | :--- | :--- | :--- |
| `/interno` | Login Interno | Público (redirige si hay sesión) | Formulario de acceso con usuario y contraseña. |
| `/interno` | Login Interno | Público (redirige si hay sesión) | Formulario de acceso con usuario y contraseña. Redirige a `/interno/dashboard`. |
| `/interno/dashboard` | Dashboard Principal | `ADMIN` / `COMERCIAL` (v1.1) | Métricas, filtros cronológicos, cotizaciones y directorio de clientes. (Redirección 308 desde `/interno/panel`). |
| `/interno/cotizaciones/nueva` | Crear Cotización | `ADMIN` / `COMERCIAL` (v1.1) | Editor con fecha Bogotá en vivo, código automático y tablas. (Redirección 308 desde `/interno/panel/nueva`). |
| `/interno/cotizaciones/[id]` | Vista / Edición de Cotización | `ADMIN` / `COMERCIAL` (v1.1) | Vista ejecutiva, estados y versiones. (Redirección 308 desde `/interno/panel/:id`). |
| `/interno/cotizaciones/[id]/pdf` | Centro de Impresión y PDF | `ADMIN` / `COMERCIAL` (v1.1) | Previsualización exacta en hoja oficio (216 × 356 mm). (Redirección 308 desde `/interno/panel/:id/pdf`). |
| `/interno/cotizaciones/[id]/download` | Descarga Binaria PDF | `ADMIN` / `COMERCIAL` (v1.1) | Endpoint GET que renderiza el PDF oficial. (Redirección 308 desde `/interno/panel/:id/download`). |
| `/interno/inventario` | Catálogo de Equipos 2026 | `ADMIN` / `COMERCIAL` | Gestión de inventario técnico por categorías. (Redirección 308 desde `/interno/panel/inventario`). |
| `/interno/crm` | Pipeline CRM Comercial | `ADMIN` / `COMERCIAL` | Tablero Kanban de etapas y oportunidades. (Redirección 308 desde `/interno/panel/crm`). |
| `/interno/configuracion` | Configuración Global | Solo `ADMIN` | Ajustes de empresa, IVA, y condiciones comerciales. (Redirección 308 desde `/interno/panel/config`). |
| `/interno/notificaciones` | Centro de Alertas y Tareas | `ADMIN` / `COMERCIAL` | Notificaciones de cotizaciones vencidas y tareas de CRM. (Redirección 308 desde `/interno/panel/notificaciones`). |

## 2. Flujos Principales por Rol

### 2.1 Visitante Web → Prospecto (`Lead`)
1. Entra a `/` o `/servicios`, cambia idioma (`ES`/`EN`) en la barra superior si lo requiere.
2. Navega a `/cotizador`, elige tipo de evento, número de invitados, servicios requeridos y datos de contacto.
3. Al enviar: se ejecuta `POST /api/leads` → se guarda en base de datos → se abre WhatsApp hacia el número oficial de ENIGMA con el texto prearmado.

### 2.2 Administrador / Comercial → Creación y Envío de Cotización
1. Ingresa en `/interno` → `POST /api/interno/login` valida credenciales, fija cookie y devuelve `token`.
2. Navega a `/interno/dashboard?s=<token>` → pulsa **«Nueva cotización»** (`/interno/cotizaciones/nueva`).
3. Escribe el nombre del cliente:
   - Si coincide con un cliente existente en el autocompletado, carga su código (`CL-XXXX`), teléfono y correo.
   - Si es nuevo, se formatea en *Title Case* al guardar y recibe el siguiente código consecutivo.
4. Agrega filas en **Detalle de la propuesta** (calcula Subtotal + IVA 19% al pie) y en **Adicionales sugeridos** (cada fila suma automáticamente el 19% de IVA a su valor unitario para mostrar `V. Unitario`, `IVA (19%)` y `Total`).
5. Pulsa **«Crear cotización»** → redirige a `/interno/cotizaciones/[id]/pdf`.
6. Desde la barra superior del PDF, copia el enlace público (`/cotizacion/[token]`) o descarga/imprime el archivo `Cliente · Cotización #1586.pdf`.

### 2.3 Cierre de Sesión Seguro (`Logout`)
1. El usuario abre el menú de perfil en `PanelTopbar` y pulsa **«Cerrar sesión»**.
2. Se ejecuta `clearClientSessionToken()` (borra `localStorage`, `sessionStorage`, cookies accesibles y limpia `?s=` de la URL con `history.replaceState`).
3. Se llama a `POST /api/interno/logout` para expirar `enigma_interno_session` y `enigma_token` en el servidor, y se redirige a `/interno` sin recargar el token anterior.

## 3. Estados Vacíos, Errores y Caminos Alternativos
- **Sin cotizaciones o sin clientes**: `/interno/dashboard` muestra tarjeta con mensaje guía y botón directo a `/interno/cotizaciones/nueva`.
- **Bloqueo de cookies en iframe (AI Studio / navegadores estrictos)**: `withInternalSession()` propaga `?s=<token>` en los enlaces internos y `authFetch()` inyecta `Authorization: Bearer <token>` y `X-Session-Token`.
- **Descripciones largas en la hoja de cotización**:
  - Modo por defecto (`variant="full"`): muestra el texto íntegro en el PDF para lectura inmediata en WhatsApp, iOS y Android.
  - Modo interactivo (`?layers=1` / `?mode=layers`): trunca a 135 caracteres con botón «mostrar más...» basado en capas OCG para Adobe Acrobat.
- **Avisos (`Toast` y diálogos)**: Validaciones de formulario (nombre de cliente obligatorio) usan `useToast` (`variant="destructive"`). Nunca se usa `window.alert`.
