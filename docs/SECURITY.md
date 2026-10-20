# SECURITY — Seguridad, Autenticación y Protección de Datos

## 1. Activos Protegidos
1. **Cotizaciones y precios unitarios (`Quote`, `InventoryItem`)**: Información comercial confidencial de ENIGMA Producciones.
2. **Directorio de clientes y prospectos (`Client`, `Lead`)**: Nombres, teléfonos y correos electrónicos protegidos bajo la **Ley 1581 de 2012** (Habeas Data Colombia).
3. **Configuración corporativa (`AppSetting`)**: Parámetros tributarios (IVA 19%), condiciones contractuales y datos del representante legal.

## 2. Autenticación y Gestión de Sesión (`src/lib/interno-auth.ts`)
- **Algoritmo de firma**: Token firmado con `HMAC-SHA256` usando `APP_SECRET` (`createSessionToken`).
- **Estructura del token**: `<timestamp_expiracion_ms>.<hmac_hex>`.
- **Duración de sesión**: `7 días` (`604.800 segundos`).
- **Comparación criptográfica**: Verificación en tiempo constante mediante `crypto.timingSafeEqual` para prevenir ataques de temporización (*timing attacks*).
- **Cierre de sesión (`Logout`)**: Limpieza atómica en cliente (`localStorage.removeItem("enigma_token")`, `sessionStorage.removeItem("enigma_token")`, limpieza de cookies y remoción de `?s=` en `window.history`) y en servidor (`maxAge: 0` para `enigma_interno_session` y `enigma_token`).

## 3. Autorización y Evolución de Roles
- **Estado actual (v1.0)**: Administrador único validado contra variables de entorno (`APP_USER`, `APP_PASSWORD`).
- **Diseño para v1.1 (Multiusuario `ADMIN` vs `COMERCIAL`)**:
  - `ADMIN`: Acceso total a `/interno/panel`, `/interno/panel/config`, borrado de cotizaciones (`DELETE /api/interno/quotes/[id]`) y gestión de usuarios.
  - `COMERCIAL`: Acceso a creación y edición de cotizaciones y clientes; bloqueado en `/api/interno/settings`, `/api/interno/inventory` y `DELETE` de cotizaciones.
- **Acceso de Clientes Externos (`/cotizacion/[token]`)**: Autorización por capacidad (*capability URL*) mediante `shareToken` aleatorio de 96 bits (`crypto.randomBytes(12).toString("hex")`). Solo permite lectura de esa cotización específica y oculta las notas internas (`notes`).

## 4. Gestión de Secretos
- Ninguna credencial ni clave secreta se expone con prefijo `NEXT_PUBLIC_`.
- Variables sensibles residen únicamente en `.env` (excluido en `.gitignore`):
  - `APP_USER`: Usuario administrador.
  - `APP_PASSWORD`: Contraseña de administración.
  - `APP_SECRET`: Semilla HMAC de al menos 32 caracteres.
  - `DATABASE_URL`: Ruta al archivo SQLite.

## 5. Validación de Entrada y Prevención de Vulnerabilidades
- **Inyección SQL**: Mitigada mediante consultas parametrizadas de Prisma Client. Las sentencias DDL de inicialización en `src/lib/db.ts` son estáticas y no interpolan entrada de usuario.
- **XSS (Cross-Site Scripting)**: Todo texto de cliente, lugar o descripción se renderiza escapado por React (no se usa `dangerouslySetInnerHTML` con datos de usuario).
- **SSRF en Google Sheets Sync**: El endpoint `/api/interno/inventory/sheets-sync` extrae únicamente el ID alfanumérico de la hoja (`extractSpreadsheetId`) y construye él mismo la URL hacia `https://docs.google.com/spreadsheets/d/<ID>/export?format=csv`.

## 6. Cumplimiento Legal y Datos Personales
- El sitio público incorpora las 4 páginas obligatorias enlazadas en el pie de página (`SiteFooter`):
  - `/privacidad`: Política de Tratamiento de Datos Personales conforme a la Ley 1581 de 2012 y Decreto 1377 de 2013.
  - `/terminos`: Condiciones comerciales (anticipo 30%, saldo 70% 7 días antes, validez 15 días, IVA 19%).
  - `/aviso-legal`: Titularidad y propiedad intelectual.
  - `/cookies`: Declaración de uso de cookies técnicas de sesión y preferencia de idioma.

## 7. Respuesta ante Incidentes
1. **Compromiso de sesión o token filtrado**: Rotar inmediatamente `APP_SECRET` en las variables de entorno y reiniciar el servidor; esto invalida en el acto todos los tokens HMAC emitidos previamente.
2. **Enlace de cotización compartido por error**: Regenerar o limpiar el campo `shareToken` del registro afectado en la tabla `Quote`.
