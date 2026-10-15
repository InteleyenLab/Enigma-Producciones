# Plan de Implementación: Ronda de Modificaciones y Perfeccionamiento del Cotizador ENIGMA

Este plan detalla la ejecución integral de las mejoras solicitadas para el cotizador privado, la gestión de clientes, la experiencia de usuario y el diseño del formato impreso / PDF.

---

## 1. Limpieza de Cabecera y Navegación Rápida entre Vistas

### 1.1 Eliminación de botones redundantes en el panel principal
- En `src/app/interno/panel/page.tsx`:
  - Retirar los botones `NUEVA COTIZACIÓN` y `Sincronizar Google Sheets` que se encontraban en el cuerpo superior de la página, dado que el botón principal de alta jerarquía ya está fijado permanentemente en la cabecera superior y las opciones en el menú `Admin`.

### 1.2 Menú desplegable de vistas en el Logo ENIGMA
- En `src/components/interno/panel-topbar.tsx`:
  - Convertir el logo de ENIGMA en un componente interactivo con indicador visual y menú desplegable (al hacer clic o hover interactivo):
    - **Dashboard de Métricas**: Muestra indicadores de rendimiento, estadísticas de equipos y recordatorios.
    - **Listado de Cotizaciones**: Acceso directo e inmediato a la tabla de cotizaciones sin tener que desplazarse al fondo.
    - **Configuración y Catálogo**: Enlace directo a la gestión de inventario y Google Sheets.
- En `src/app/interno/panel/page.tsx`:
  - Permitir navegación por ancla/pestañas entre la vista de Dashboard y la Tabla de Cotizaciones para una visualización limpia e inmediata.

---

## 2. Base de Datos Dedicada de Clientes y Autocompletado Inteligente

### 2.1 Modelo de Clientes en Prisma
- Actualizar `prisma/schema.prisma` con un nuevo modelo:
  ```prisma
  model Client {
    id        String   @id @default(cuid())
    code      String   @unique // CL-0001, CL-0002...
    name      String
    phone     String
    email     String
    createdAt DateTime @default(now())
    updatedAt DateTime @updatedAt

    @@index([name])
    @@index([code])
  }
  ```
- Ejecutar migración / prisma db push.

### 2.2 Endpoint de Clientes (`/api/interno/clients`)
- Búsqueda en tiempo real por nombre o por código (`code`).
- Soporte para listar sugerencias y autocompletar nombre, teléfono/whatsapp y correo.
- Upsert automático al guardar o crear una cotización: si el cliente es nuevo se registra con consecutivo automático `CL-XXXX`, y si ya existe se actualizan sus datos de contacto.

### 2.3 Autocompletado y Capitalización en el Editor
- **Autocompletado reactivo**: Al escribir las primeras letras del nombre o el código del cliente, desplegar un menú de sugerencias para autorrellenar con 1 clic todos los campos de contacto.
- **Capitalización ortográfica (Title Case)**: Si el usuario escribe `jesus del rio` o en minúsculas, el sistema lo normaliza automáticamente a `Jesus Del Rio` en la base de datos y en el PDF.

---

## 3. Formulario de Cotización: Restricciones, Calendarios e Inputs

### 3.1 Identificador y Expedición Inmodificables
- **Identificador de cliente**: Casilla completamente bloqueada (`readOnly`, sin cursor ni selección manual), asignando el código autogenerado.
- **Fecha de expedición**: Casilla bloqueada que registra la fecha/hora en vivo de emisión (hora de Colombia).
- **Eliminación de sugerencias**: Quitar los textos secundarios debajo del ID y de la fecha de expiración.

### 3.2 Calendarios Interactivos para Fechas
- **Fecha de validez / expiración**: Se sugiere por defecto a 15 días, integrando un selector de calendario (`date picker`) desplegable dentro de la casilla para que el administrador elija cualquier fecha precisa.
- **Fecha del evento**: Reemplazar el campo de texto libre por un selector de fecha con calendario interactivo, formateando la fecha de forma elegante en español (ej. *19 de diciembre de 2026*).

### 3.3 Datos Obligatorios
- Validar que **Nombre del cliente**, **Teléfono / WhatsApp** y **Correo electrónico** sean obligatorios (`required`). Si falta alguno, impedir el guardado y mostrar mensaje claro de advertencia.

### 3.4 Textos y Encabezados Ejecutivos
- Renombrar el bloque a **"Datos del cliente"**.
- Sustituir la leyenda descriptiva por una inscripción profesional y corporativa.

### 3.5 Corrección en "Ítems de la propuesta" y "Adicionales"
- **Selector de ítem**: El ítem elegido debe mostrarse visible dentro del mismo selector (combo/select), sin proyectarse en un texto separado debajo.
- **Selector de cantidad**: Ampliar el ancho del control numérico para que números de 2 o 3 dígitos se lean con total holgura.
- **Valor unitario**: Corregir el campo para permitir edición fluida y formateo numérico con separación de miles en tiempo real (ej. `$ 150.000 COP`).
- **Adicionales con IVA del 19% incluido**: Los precios de los adicionales integran el IVA del 19% directamente en cada ítem y en el total del bloque de adicionales. Todos los valores expresados en pesos colombianos (COP).
- **Estado por defecto**: Toda nueva cotización se crea en estado `borrador`. Solo pasará a `enviada` mediante la acción explícita de envío.
- **Botón Guardar Cambios**: Estilizado en color verde esmeralda prominente (`bg-emerald-600 hover:bg-emerald-500 text-white`) con confirmación visual de guardado en la base de datos.

---

## 4. Filtro de Sincronización Google Sheets: Exclusivo '¿En web? = SÍ'

### 4.1 Lógica del Cerebro de Sincronización
- En `src/app/api/interno/inventory/sheets-sync/route.ts`:
  - Detectar la columna `¿En web?` (o `en web`, `web`).
  - **Filtro estricto**: Importar y registrar en el inventario del cotizador ÚNICAMENTE aquellos equipos donde la columna `¿En web?` sea igual a `Sí`, `SI`, `Si` o `true`.
  - Los equipos marcados con `No` se descartan automáticamente para no saturar el cotizador.
  - Omitir datos irrelevantes de cantidades de inventario en la descripción pública para mantener fichas técnicas limpias.

---

## 5. Perfeccionamiento del Inventario de Equipos y Precio Unitario

### 5.1 Limpieza de la pestaña Inventario
- En `src/components/interno/config-panel.tsx`:
  - Eliminar el recuadro superior informativo que dice *"Catálogo de equipos: 299 equipos en 14 categorías..."* y su botón derecho redundante.
  - En el modal/formulario de edición de cada ítem de inventario, habilitar el campo **"PRECIO UNITARIO SUGERIDO"** con separación de miles y formato de moneda COP en vivo.

---

## 6. Reestructuración del Encabezado en el Formato de Cotización (PDF / Print)

### 6.1 Nueva jerarquía visual de la cabecera del documento
- En `src/components/interno/quote-pdf.tsx` (y vista print):
  - **Superior Izquierda**:
    - Logo oficial de ENIGMA Producciones.
    - Nombre de la empresa: **ENIGMA Producciones**.
    - Ciudad y país: **Cartagena de Indias, Colombia**.
    - (La palabra "Cotización" se retira de esta posición).
  - **Superior Derecha**:
    - Bloque de identificación y vigencia:
      - `Cotización No. #XXXX`
      - `Fecha de expedición: [Fecha en vivo]`
      - `Válida hasta: [Fecha de vencimiento]`
  - Estructura limpia y balanceada en formato A4 / impresión ejecutiva.

---

## 7. Plan de Verificación y Pruebas
1. **Prueba de navegación**: Probar el menú desplegable en el logo ENIGMA para alternar entre Dashboard y Cotizaciones.
2. **Prueba de clientes**: Crear una cotización con un cliente nuevo (ej. `jesus del rio`), verificar que se autocorrige a `Jesus Del Rio`, que se genera su código `CL-XXXX` inmodificable y que en la siguiente cotización se autocompleta escribiendo "Jes".
3. **Prueba de obligatoriedad**: Intentar guardar sin teléfono o correo y verificar la validación.
4. **Prueba de ítems y valores**: Seleccionar ítems de la lista, verificar que el nombre quede dentro del selector, que el valor unitario permita escribir con separación de miles y que la cantidad sea legible.
5. **Prueba de adicionales con IVA**: Comprobar el cálculo de adicionales con el 19% de IVA integrado.
6. **Prueba de sincronización**: Ejecutar sincronización y comprobar que solo se importan los equipos con `¿En web? = Sí`.
7. **Prueba de PDF**: Visualizar la vista previa de impresión y confirmar la nueva distribución (logo y ciudad a la izquierda, consecutivo y fechas a la derecha).
8. **Compilación y linter**: Ejecutar `compile_applet` y `lint_applet`.
