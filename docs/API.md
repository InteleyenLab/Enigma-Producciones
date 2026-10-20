# API — Especificación de Endpoints y Contratos

## 1. Reglas Generales y Autenticación
- Formato de intercambio: `application/json; charset=utf-8` (excepto `/interno/panel/[id]/download` que devuelve `application/pdf`).
- Todos los endpoints bajo `/api/interno/*` exigen autenticación verificada por `apiSession(req)` en cualquiera de estos tres canales:
  1. Cabecera `Authorization: Bearer <token>` o `X-Session-Token: <token>`.
  2. Parámetro de consulta `?s=<token>`.
  3. Cookie `enigma_interno_session` o `enigma_token`.
- Si la sesión no es válida, el servidor responde `401 Unauthorized` con `{"error": "No autorizado"}`.

## 2. Endpoints Públicos

### `POST /api/leads` — Registrar solicitud de cotización o contacto
- **Acceso**: Público.
- **Petición**:
```json
{
  "name": "María Fernanda Gómez",
  "phone": "+57 300 123 4567",
  "email": "mafe@ejemplo.com",
  "eventType": "bodas",
  "guests": 180,
  "eventDate": "2026-11-14",
  "services": ["sonido", "iluminacion-y-estructura", "efectos-especiales"],
  "package": "Producción Integral",
  "message": "Recepción en Baluarte San Ignacio",
  "source": "cotizador"
}
```
- **Respuesta (`201 Created`)**: `{"ok": true, "id": "cm8..."}`
- **Errores**: `400` si faltan `name` o `phone`.

### `GET /api/gallery` — Listar fotografías activas del portafolio
- **Acceso**: Público (`?category=bodas|quinceaneras|corporativos` opcional).
- **Respuesta (`200 OK`)**: `{"items": [{"id": "...", "url": "/images/gallery/...", "category": "bodas", "titleEs": "...", "titleEn": "..."}]}`.

## 3. Endpoints de Autenticación Interna

| Método y Ruta | Acceso | Cuerpo de Petición | Respuesta Exitosa (`200`) | Errores |
| :--- | :--- | :--- | :--- | :--- |
| `POST /api/interno/login` | Público | `{"user": "enigma", "password": "***"}` | `{"ok": true, "user": "enigma", "token": "179269..."}` + `Set-Cookie` | `401 {"error": "Usuario o contraseña incorrectos."}` |
| `POST /api/interno/logout` | Público / Auth | Vacío | `{"ok": true}` + limpia cookies `enigma_interno_session` y `enigma_token` (`maxAge: 0`) | — |
| `GET /api/interno/session` | Público / Auth | — | `{"authenticated": true, "user": "enigma"}` o `{"authenticated": false}` | — |

## 4. Endpoints de Cotizaciones y Clientes

### `GET /api/interno/quotes` y `POST /api/interno/quotes`
- **Acceso**: Sesión interna (`ADMIN` / `COMERCIAL`).
- **`POST /api/interno/quotes` (Ejemplo de creación)**:
```json
{
  "clientCode": "CL-0002",
  "clientName": "Carlos Puello",
  "clientPhone": "3205351642",
  "clientEmail": "cliente@empresa.com",
  "eventType": "Bodas",
  "eventDate": "19 de diciembre de 2026",
  "venue": "Museo Naval",
  "dueDate": "2 de noviembre de 2026",
  "items": [{"categoryKey": "sonido-profesional", "itemName": "Cabinas RCF HDL20A 1400W", "description": "Sistema line array activo", "qty": 4, "unitPrice": 500000}],
  "extras": [{"categoryKey": "efectos", "itemName": "Pistola CO2", "description": "Efecto criogénico", "qty": 1, "unitPrice": 20000}],
  "terms": "Anticipo del 30%...",
  "status": "borrador"
}
```
- **Reglas de negocio en `POST / PUT`**:
  - Si `number` no se envía o ya existe, asigna `max(number) + 1` (mínimo `1586`).
  - Sincroniza automáticamente el cliente en la tabla `Client` (`syncClientRecord`).
- **Respuesta (`201 Created`)**: `{"id": "cm8...", "number": 1587, "clientCode": "CL-0002"}`.

### `PUT /api/interno/quotes/[id]` y `DELETE /api/interno/quotes/[id]`
- `PUT`: Actualiza todos los campos de la cotización o solo `{"status": "aprobada"}`. Responde `{"ok": true, "id": "...", "number": 1586}`.
- `DELETE`: Elimina la cotización por `id`. Responde `{"ok": true}`.

### `GET / POST / PUT / DELETE /api/interno/clients`
- `GET`: Devuelve `{"clients": [...]}` y auto-importa clientes históricos desde `Quote` si aún no tenían ficha en `Client`.
- `POST`: Crea cliente con el siguiente código `CL-XXXX` disponible.
- `PUT`: Actualiza `name`, `phone`, `email` y propaga el cambio a las cotizaciones vinculadas por `clientCode`.
- `DELETE`: `?id=<clientId>` elimina la ficha del directorio.

## 5. Endpoints de Inventario, Ajustes y Descarga PDF
- `GET / POST /api/interno/inventory` · `PUT / DELETE /api/interno/inventory/[id]` · `POST /api/interno/inventory/bulk`: Gestión de ítems del catálogo (sin stock en descripciones).
- `GET / POST /api/interno/inventory/sheets-sync`: Lee una hoja de cálculo de Google Sheets pública (vía exportación CSV), detecta columnas (`Categoría`, `Ítem`, `Precio`, `Descripción`) y actualiza `InventoryItem` omitiendo cualquier texto de stock.
- `PUT /api/interno/settings`: Guarda clave-valor en `AppSetting` (`iva_rate`, `validity_days`, `terms_default`, `company_*`).
- `GET /interno/panel/[id]/download`: Genera y transmite el archivo binario `application/pdf` con cabecera `Content-Disposition: attachment; filename="Cliente · Cotización #1586.pdf"`. Acepta `?mode=layers` para posprocesado OCG.
