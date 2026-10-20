# DATABASE — Esquema, Reglas y Persistencia SQLite

## 1. Motor y Ubicación Física
- **Motor**: SQLite 3 gestionado con Prisma ORM (`prisma/schema.prisma`).
- **Archivo canónico**: `/app/applet/db/custom.db` (con enlace simbólico en `/app/db/custom.db` para que cualquier `process.cwd()` apunte siempre al mismo archivo físico).
- **Auto-arranque (`src/lib/db.ts`)**: Al iniciar `PrismaClient`, `ensureSchemaAndSeed()` ejecuta `CREATE TABLE IF NOT EXISTS` para las 6 tablas y siembra el inventario/configuración base si la base está vacía.

## 2. Tablas del Sistema

### 2.1 `Quote` (Cotizaciones internas)
| Columna | Tipo | Restricciones | Descripción |
| :--- | :--- | :--- | :--- |
| `id` | `TEXT` | `PRIMARY KEY` (cuid) | Identificador interno único. |
| `number` | `INTEGER` | `UNIQUE NOT NULL` | Consecutivo oficial de cotización. **Arranca en `1586`**. |
| `clientCode` | `TEXT` | `DEFAULT ''` | Código del cliente asociado (`CL-0001`). |
| `clientName` | `TEXT` | `NOT NULL` | Nombre del cliente formateado en *Title Case*. |
| `clientPhone` / `clientEmail` | `TEXT` | `NULLABLE` | Datos de contacto del cliente. |
| `eventType` | `TEXT` | `NULLABLE` | `Bodas`, `XV Años`, `Grados`, `Corporativos`, `Otros`. |
| `eventDate` / `venue` | `TEXT` | `NOT NULL` | Fecha legible (`19 de diciembre de 2026`) y lugar del evento. |
| `issueDate` / `dueDate` | `TEXT` | `NOT NULL` / `NULLABLE` | Fecha de expedición Bogotá y vencimiento (+15 días). |
| `items` | `TEXT` (JSON) | `DEFAULT '[]'` | Array JSON de `QuoteItem` (`{categoryKey, itemName, description, qty, unitPrice}`). |
| `extras` | `TEXT` (JSON) | `DEFAULT '[]'` | Array JSON de `QuoteItem` para adicionales sugeridos (el valor unitario base recibe +19% de IVA al renderizarse/totalizarse). |
| `terms` / `notes` | `TEXT` | `NULLABLE` | Condiciones comerciales (`\n` por viñeta) y notas internas privadas. |
| `status` | `TEXT` | `DEFAULT 'borrador'` | `borrador` \| `enviada` \| `aprobada` \| `rechazada`. |
| `shareToken` | `TEXT` | `UNIQUE NULLABLE` | Token aleatorio hexadecimal de 24 caracteres para `/cotizacion/[token]`. |
| `createdAt` / `updatedAt` | `DATETIME` | `NOT NULL` | Marcas de tiempo UTC. |

### 2.2 `Client` (Directorio de clientes)
- `id` (`PK`), `code` (`UNIQUE`, formato `CL-0001`), `name` (indexado), `phone`, `email`, `createdAt`, `updatedAt`.
- **Relación lógica**: Se vincula con `Quote.clientCode` y se sincroniza automáticamente (`syncClientRecord`) cada vez que se crea o edita una cotización.

### 2.3 `InventoryItem` (Catálogo de equipos para el cotizador)
- `id` (`PK`), `category` (indexado: `sonido-profesional`, `ilum-escenario`, `ilum-ambiental`, `estructuras`, `pantallas-led`, `efectos`, `dj-booth`, `pistas`, `tarimas`, `backdrop`, `energia`, `monitoreo`, `otros`), `name`, `description` (`DEFAULT ''`), `unitPrice` (`FLOAT DEFAULT 0`), `unit` (`DEFAULT 'unidad'`), `order` (`INT`), `active` (`BOOLEAN`).
- **Regla estricta de negocio**: El campo `description` **jamás debe almacenar ni mostrar conteos de stock físico** (ej. prohibido `"Stock: 21 (Disponible)"`).

### 2.4 `AppSetting` (Configuración clave-valor)
- `key` (`PK`), `value` (`TEXT`), `updatedAt`.
- Claves activas: `iva_rate` (`"19"`), `validity_days` (`"15"`), `terms_default`, `company_name`, `company_manager`, `company_role`, `company_phone`, `company_email`, `company_web`, `company_city`, `google_sheets_sync_config`.

### 2.5 `Lead` y `GalleryItem` (Sitio público)
- `Lead`: Solicitudes enviadas desde `/cotizador` o `/contacto` (`id`, `name`, `phone`, `email`, `eventType`, `guests`, `eventDate`, `services` JSON, `package`, `message`, `source`, `status`).
- `GalleryItem`: Fotos del portafolio (`id`, `url`, `category`, `titleEs`, `titleEn`, `order`, `active`).

## 3. Control de Acceso (Equivalente a RLS en SQLite)
Dado que SQLite no posee Row Level Security nativo, la seguridad de datos se impone en la capa de servidor (`src/lib/interno-auth.ts`):
- Lectura pública por fila única: `/cotizacion/[token]` solo puede consultar `db.quote.findUnique({ where: { shareToken: token } })` y nunca expone el campo `notes`.
- Toda lectura/escritura sobre `Quote`, `Client`, `InventoryItem` y `AppSetting` exige sesión válida (`requireSession` o `apiSession`).

## 4. Migraciones y Copias de Seguridad
- **Actualizar esquema**: `bunx prisma db push` seguido de `bunx prisma generate`.
- **Copia de seguridad antes de cambios**: `cp /app/applet/db/custom.db /app/applet/db/custom.db.bak`.
