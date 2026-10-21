# Ecosistema Cotizador, Inventario 2026, Versionado y CRM — ENIGMA Producciones

Actualización integral de la plataforma administrativa de ENIGMA Producciones para separar estrictamente los datos internos de inventario de las propuestas comerciales, incorporar control automático de versiones con línea de tiempo auditable, centralizar la seguridad mediante credenciales privadas con un módulo completo de Roles y Permisos (dejando únicamente el perfil de Superadministrador activo inicialmente), automatizar la persistencia en Cloud Firestore y desplegar un CRM visual estilo EspoCRM junto con analítica gerencial filtrable por Año, Mes, Semana y Día.

## User Review & Critical Decisions

> [!IMPORTANT]
> Las siguientes decisiones estratégicas han sido confirmadas e incorporadas como reglas obligatorias del plan de construcción:

- **Decisión Confirmada 1 — Todos los 219 equipos importados inician deshabilitados para el cotizador (`En Cotizador = Inactivo`)**: Se importarán los 219 ítems oficiales del archivo `ENIGMA_Inventario_2026` con toda su estructura (`ID`, `Categoría`, `Ítem`, `Nombre original 2025`, `Cantidad/Stock`, `Estado`, `Precio`, `Notas`), pero con el switch de visibilidad en el cotizador **apagado (`false`) en todos los equipos por defecto**, para que el Superadministrador los revise y habilite manualmente uno por uno o por lote.
- **Decisión Confirmada 2 — Módulo de Roles y Usuarios listo pero solo el Superadministrador activo inicialmente**: Se construirá el motor completo de Usuarios, Roles y Permisos granulares dentro de Configuración para que el Superadministrador pueda crear libremente nuevos perfiles (como Asesores de Ventas) y asignarles permisos en el futuro. Inicialmente **solo existirá y estará activo el usuario Superadministrador**, y se eliminará por completo el botón *"Continuar con Google"* del login.
- **Decisión Confirmada 3 — Login en Modo Oscuro Marca ENIGMA + Dashboard en Modo Claro de Alto Contraste con Selector Oscuro**: La pantalla de acceso (`/interno`) conserva la estética oscura e identidad visual de la web pública de ENIGMA con su logo original, mientras que el panel privado (`/interno/panel`) opera por defecto en un tema claro corporativo de alto contraste WCAG AA/AAA con opción de cambio instantáneo a modo oscuro.

---

## 1. Overview & Core Concept

- **Qué Hace**: Transforma el panel interno de ENIGMA Producciones en un sistema ERP/CRM técnico para eventos en Cartagena donde el inventario maestro resguarda la información sensible (stock, estado físico, notas técnicas y precios base), el cotizador transfiere exclusivamente el nombre limpio del equipo a la propuesta y registra cada modificación en un historial inmutable de versiones (`v1`, `v2`, `v3`...), y la gerencia monitorea el embudo comercial (CRM Kanban) y las métricas de ventas por periodo y usuario.
- **Audiencia Objetivo**: Dirección General / Superadministrador de ENIGMA Producciones (y futuros usuarios o asesores comerciales que el Superadministrador habilite desde el panel de Roles).
- **Valor Principal**:
  1. **Privacidad Comercial**: Ningún dato de stock, estado de reparación o nota interna de bodega se filtra jamás a las descripciones del cotizador ni al PDF del cliente.
  2. **Trazabilidad Total**: Ninguna cotización editada sobrescribe silenciosamente su historial; cada cambio queda respaldado como una versión consultable con autor, fecha/hora exacta y detalle de diferencias.
  3. **Persistencia Transparente en Firestore**: La conexión con Cloud Firestore permanece activa de forma predeterminada en segundo plano para cualquier sesión autenticada y su panel de control vive exclusivamente en la Configuración del Superadministrador.

---

## 2. User Experience & Visual Design

### Flujos de Usuario Principales

1. **Acceso Privado sin Google OAuth (`/interno`)**:
   - El usuario ingresa desde la pantalla de acceso con la estética oscura oficial de ENIGMA Producciones (`/images/logo-e.png`), ingresando únicamente **Usuario y Contraseña**.
   - El sistema valida las credenciales contra la base de datos de usuarios internos (sincronizada con Firestore), emite la sesión firmada con el rol correspondiente (`SUPERADMIN`) y redirige al Dashboard Privado.
2. **Gestión de Inventario Maestro 2026 (`/interno/panel/inventario`)**:
   - Muestra los **219 equipos oficiales** organizados por categorías nativas (*Sonido profesional*, *Iluminación de escenario*, *Iluminación ambiental*, *Monitoreo e in-ear*, *Pantallas LED*, *Efectos especiales*, *DJ Booth*, *Pistas de baile*, *Tarimas y plataformas*, *Estructuras*, *Backdrop y cortinas*, *Energía*, *Cables*, *Repuestos*, *Otros*) con opción de crear nuevas categorías y equipos con todos los campos del archivo maestro (`Código INV-XXX`, `Nombre`, `Nombre original 2025`, `Categoría`, `Stock`, `Estado: Disponible / Pendiente / Sin stock / Consumible / Por comprar`, `Precio`, `Notas técnicas`).
   - Cada fila incluye un **Switch Controlador de Flujo ("Visible en Cotizador")**. Inicialmente los 219 ítems están en estado desactivado (`false`); al encender el switch de cualquier ítem, este pasa inmediatamente a estar disponible en los desplegables del Cotizador.
3. **Cotizador Limpio y Control de Versiones (`/interno/panel/[id]`)**:
   - Al seleccionar un equipo habilitado en el cotizador, **solo se transfiere el Nombre del equipo**. Las descripciones previas que contuvieran textos de stock o estado se depuran por completo.
   - Al guardar una modificación sobre una cotización existente (agregar/quitar equipos, cambiar cantidades, precios, adicionales o estado), el sistema conserva la instantánea previa y genera automáticamente una **Nueva Versión (`v2`, `v3`, etc.)**.
   - En la **Vista Ejecutiva**, la **Línea de Tiempo Visual** muestra la bitácora exacta de versiones: quién realizó el cambio, fecha y hora exacta, resumen de ítems añadidos/eliminados/modificados, variación del total en COP y un botón para inspeccionar o restaurar cualquier versión anterior.
4. **Clientes, Filtros Cronológicos, CRM EspoCRM y Analítica Gerencial**:
   - **Módulo de Clientes y Cotizaciones**: Buscador instantáneo combinado con un selector cronológico jerárquico por **Año → Mes → Semana → Día específico**.
   - **CRM Profesional (Inspiración EspoCRM)**: Tablero Kanban interactivo por etapas de negociación (*Prospecto Nuevo*, *Propuesta Enviada*, *En Negociación / Ajustes*, *Confirmado / Ganado*, *Perdido / Pospuesto*) con transiciones fluidas al mover tarjetas, ficha lateral de interacciones con el cliente (llamadas, WhatsApp, reuniones, acuerdos) y programación de recordatorios con alertas en el módulo de Notificaciones.
   - **Panel Estadístico para Dirección (Dashboard)**: KPIs financieros y operativos filtrables por periodo (Año, Mes, Semana, Día) y tabla comparativa de rendimiento por usuario/asesor (cotizaciones emitidas, tasa de conversión, monto cotizado vs. monto cerrado).
5. **Configuración Exclusiva del Superadministrador (`/interno/panel/config`)**:
   - **Pestaña de Roles y Usuarios**: Inicialmente cuenta únicamente con el perfil **Superadministrador** activo. Incluye el constructor completo para crear nuevos usuarios (usuario, contraseña segura, nombre, rol) y definir o personalizar roles con matriz de permisos granulares (ver/editar inventario, ver stock, crear cotizaciones, gestionar clientes/CRM, ver analítica global, administrar configuración) para cuando el propietario decida registrar más usuarios.
   - **Pestaña de Base de Datos & Nube Firestore**: Reubica aquí el estado e interruptor de sincronización de **Cloud Firestore** (retirándolo por completo de la barra lateral). La sincronización opera siempre encendida de forma predeterminada.

### Identidad Visual, Tema y Tipografía

- **Dirección Estética**:
  - **Login (`/interno`)**: Estética nocturna cinematográfica idéntica a la web pública de ENIGMA (`#090D16` / `#111827`), acentos en azul eléctrico (`#2563EB`) y tipografía blanca nítida sobre superficies oscuras.
  - **Dashboard Privado (`/interno/panel`)**: Interfaz empresarial de alta densidad inspirada en **EspoCRM y Wayland**, con **Modo Claro de Alto Contraste por defecto** (`#F8FAFC` lienzo base, `#FFFFFF` tarjetas, `#0F172A` texto primario con relación de contraste $>15:1$, bordes definidos `#CBD5E1`) y conmutador instantáneo a **Modo Oscuro Ejecutivo** (`#0B0F17` lienzo, `#111827` superficies, `#F8FAFC` texto primario).
- **Jerarquía Tipográfica y Disciplina Tabular**:
  - Encabezados y navegación en `Outfit` / `Plus Jakarta Sans` con pesos definidos (`600`–`700`).
  - Cuerpo de interfaz y tablas de alta densidad en `Plus Jakarta Sans`.
  - Todos los códigos (`INV-001`, `CL-0001`, `#1586`), precios en COP, porcentajes de IVA, fechas y contadores utilizan estrictamente números tabulares (`font-mono tabular-nums`) para alineación vertical perfecta.
- **Iconografía Unificada**: Uso exclusivo de la librería `lucide-react` con trazo uniforme (`stroke-[1.8]`) en todos los módulos, eliminando emojis o iconos decorativos en encabezados y filas de tablas.

---

## 3. Key Product Decisions & Trade-Offs

- **Decisión 1: Separación Estricta entre Inventario y Cotizador + Switch Desactivado Inicialmente**
  - *Enfoque Elegido*: El modelo de inventario almacena todos los metadatos operativos (`itemCode`, `originalName2025`, `stock`, `equipmentStatus`, `unitPrice`, `notes`, `activeInQuoter`), pero el endpoint y el selector del cotizador filtran únicamente aquellos con `activeInQuoter = true` y proyectan solo `{ id, category, name }` al insertar una línea en la cotización.
  - *Por Qué*: Evita por diseño que un asesor o el autocompletado inserte cantidades de stock o notas internas (`"DAÑADOS PARA REPARAR"`, `"DONDE PAPA DE CARLOS"`) en documentos visibles para el cliente, y respeta la instrucción de iniciar los 219 ítems con el switch apagado hasta revisión manual.
- **Decisión 2: Versionado Inmutable de Cotizaciones (`QuoteVersion`)**
  - *Enfoque Elegido*: Cada vez que se actualiza una cotización en la base de datos, se calcula el diferencial (`diff`) respecto al estado anterior (ítems agregados, eliminados, cambios de cantidad/precio, cambio de estado o notas) y se inserta un registro inmutable de versión con el snapshot completo, el autor del cambio y el resumen legible.
  - *Por Qué*: Permite auditar qué cambió días o semanas después del envío inicial, visualizar la evolución en la Línea de Tiempo de la Vista Ejecutiva y restaurar o consultar cualquier versión previa sin perder datos estadísticos.
- **Decisión 3: Autenticación por Usuario/Contraseña + Firestore Siempre Activo en Segundo Plano**
  - *Enfoque Elegido*: Eliminar el botón de Google OAuth del login; autenticar contra el directorio de usuarios internos protegidos con hash criptográfico (con el Superadministrador preconfigurado) y mantener la sincronización bidireccional con Cloud Firestore siempre activa de forma automática, ubicando el panel de control y diagnóstico de Firestore únicamente en la vista de Configuración del Superadministrador.
  - *Por Qué*: Garantiza que solo las credenciales creadas por el Superadministrador tengan acceso a la plataforma y que la persistencia en la nube funcione de manera transparente sin pedir inicios de sesión adicionales con Google.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### Diagrama de Arquitectura del Sistema

```
┌──────────────────────────────────────────────────────────────────────────────────┐
│                        ENIGMA PRODUCCIONES — APP INTERNA                         │
├───────────────────────┬──────────────────────────┬───────────────────────────────┤
│   ACCESO & ROLES      │   OPERACIÓN COMERCIAL    │     DIRECCIÓN & DATOS         │
│                       │                          │                               │
│  ┌─────────────────┐  │  ┌────────────────────┐  │  ┌─────────────────────────┐  │
│  │ Login Privado   │  │  │ Cotizador Limpio   │  │  │ Dashboard Estadístico   │  │
│  │ (Usuario/Clave) │  │  │ (Solo Nombre Ítem) │  │  │ (Año/Mes/Semana/Día +   │  │
│  │ Estética ENIGMA │  │  └─────────┬──────────┘  │  │  Métricas por Usuario)  │  │
│  └────────┬────────┘  │            │             │  └────────────┬────────────┘  │
│           │           │            ▼             │               │               │
│           ▼           │  ┌────────────────────┐  │               ▼               │
│  ┌─────────────────┐  │  │ Motor de Versiones │  │  ┌─────────────────────────┐  │
│  │ Gestor de Roles │  │  │ & Línea de Tiempo  │  │  │ Inventario Maestro 2026 │  │
│  │ (Superadmin     │  │  │ (v1 → v2 → v3 Diff)│  │  │ 219 Equipos + Switch    │  │
│  │  Activo + CRUD  │  │  └─────────┬──────────┘  │  │ Activador (Off inicial) │  │
│  │  Futuros Roles) │  │            │             │  └────────────┬────────────┘  │
│  └────────┬────────┘  │            ▼             │               │               │
│           │           │  ┌────────────────────┐  │               │               │
│           │           │  │ CRM EspoCRM Kanban │  │               │               │
│           │           │  │ Etapas + Bitácora  │  │               │               │
│           │           │  │ + Recordatorios    │  │               │               │
│           └───────────┴────────────┼─────────────┴───────────────┘               │
│                                    │                                             │
│                                    ▼                                             │
│        ┌───────────────────────────────────────────────────────────────┐         │
│        │ Capa de Persistencia Dual (SQLite Local + Cloud Firestore)    │         │
│        │ Sincronización Automática Permanente (Panel en Configuración) │         │
│        └───────────────────────────────────────────────────────────────┘         │
└──────────────────────────────────────────────────────────────────────────────────┘
```

### Modelo de Datos y Entidades Clave

1. **Inventario Maestro (`InventoryItem`)**:
   - Campos: `id`, `itemCode` (`INV-001` a `INV-219`), `category`, `name`, `originalName` (nombre 2025), `stock` (cantidad numérica, uso exclusivo de inventario), `equipmentStatus` (`Disponible`, `Pendiente`, `Sin stock`, `Consumible`, `Por comprar`), `unitPrice` (exclusivo de inventario), `notes` (notas internas de inventario), `active` (Switch Controlador de Flujo hacia el cotizador, inicializado en `false` para los 219 ítems).
   - Limpieza retroactiva: Al inicializar, un proceso de saneamiento elimina cualquier texto de stock o nota técnica de las descripciones de cotizaciones e ítems existentes.
2. **Cotizaciones y Versiones (`Quote` & Historial de Versiones)**:
   - Cada cotización almacena su estado actual más un arreglo/tabla estructurada de **Versiones (`versions`)**.
   - Cada entrada de versión contiene: `versionNumber` (`1`, `2`, `3`...), `createdAt` (timestamp ISO), `authorName` y `authorUsername` (ej. `Carlos Puello · Superadministrador`), `summary` (descripción automática de los cambios realizados), `changes` (lista detallada de ítems agregados, eliminados, cambios de cantidad/precio o estado) y `snapshot` (copia íntegra de `items`, `extras`, `total`, `status`, `eventDate`, `venue`).
3. **Usuarios, Roles y Permisos (`InternalUser` & `InternalRole`)**:
   - Perfil preconfigurado y activo: **Superadministrador** (`role: "SUPERADMIN"`, acceso total).
   - Estructura lista para que el Superadministrador cree nuevos roles (ej. `Asesor de Ventas`) y usuarios desde `/interno/panel/config`, definiendo permisos booleanos (`canViewInventoryStock`, `canEditInventory`, `canManageAllQuotes`, `canViewAnalytics`, `canManageUsersAndRoles`, `canManageSettings`).
4. **CRM y Clientes (`Client`, Etapas de Pipeline, Interacciones y Recordatorios)**:
   - Cada cliente y oportunidad comercial cuenta con: `stage` (`prospecto`, `propuesta_enviada`, `negociacion`, `ganado`, `perdido`), `assignedTo` (usuario responsable), `interactions` (historial de llamadas, mensajes de WhatsApp, correos y notas con fecha y autor) y `reminders` (fecha/hora de seguimiento, motivo y estado completado/pendiente conectado con el centro de Notificaciones).

### Mapeo de Componentes Interactivos y Manejo de Estado

- **Buscador y Filtro Cronológico (`Año / Mes / Semana / Día`)**:
  - Barra de segmentación temporal presente en **Dashboard**, **Cotizaciones** y **Clientes & CRM**. Permite elegir un Año (ej. `2026`), filtrar por Mes (`Enero`–`Diciembre`), por Semana del mes (`Semana 1`–`5`) o seleccionar un Día exacto en calendario, actualizando en tiempo real las tablas, totales cotizados y gráficas de rendimiento.
- **Gestor de Inventario 2026**:
  - Incluye filtro por Categoría, filtro por Estado (`Disponible`, `Pendiente`, `Sin stock`, `Consumible`, `Por comprar`), filtro por visibilidad en cotizador (`Activos en cotizador` vs. `Ocultos`), modal para crear/editar equipos y categorías nuevas, y botón rápido en cada fila para encender/apagar su disponibilidad en el cotizador con persistencia inmediata en SQLite y Firestore.
- **Línea de Tiempo Visual en Vista Ejecutiva**:
  - Muestra cronológicamente desde la creación (`v1`) hasta la última versión (`vN`) con tarjetas desplegables que detallan exactamente qué ítems o valores cambiaron, quién hizo el cambio y un botón *"Ver / Restaurar esta versión"*.
- **Tablero CRM Estilo EspoCRM**:
  - Tarjetas de clientes/negociaciones con movimiento fluido entre columnas (drag & drop y cambio rápido por menú accesible), modal de detalle del cliente con pestañas de *Cotizaciones Asociadas*, *Bitácora de Interacciones* y *Recordatorios Comerciales*.
