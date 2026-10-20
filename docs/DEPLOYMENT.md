# DEPLOYMENT — Despliegue, Entornos y Operación

## 1. Entornos
| Entorno | URL / Destino | Base de Datos | Propósito |
| :--- | :--- | :--- | :--- |
| **Desarrollo / Preview** | `https://ais-dev-...run.app` (Puerto `3000`) | `/app/applet/db/custom.db` (enlazada en `/app/db/custom.db`) | Desarrollo interactivo y pruebas en AI Studio. |
| **Preproducción / Compartido** | `https://ais-pre-...run.app` | Volumen contenedor compartido | Revisión por gerencia y pruebas en dispositivos móviles. |
| **Producción** | VPS Linux o Cloud Run con volumen persistente (`0–20 USD/mes`) | Archivo SQLite en disco persistente montado en `/app/applet/db/custom.db` | Operación real bajo dominio `enigmaproduccionesctg.com`. |

## 2. Variables de Entorno (Sin Valores Secretos)
Definidas en `.env.example` y configuradas en el servidor:
```ini
DATABASE_URL="file:/app/applet/db/custom.db"
APP_USER=""                  # Usuario maestro del panel interno (ej. enigma)
APP_PASSWORD=""              # Contraseña maestra del panel interno
APP_SECRET=""                # Clave aleatoria >= 32 caracteres para firmar tokens HMAC
NODE_ENV="production"
```

## 3. Paso de Commit a Producción (Build Standalone)
Next.js está configurado con `output: "standalone"` en `next.config.ts`. El script `npm run build` ejecuta automáticamente la copia de estáticos:
```bash
# 1. Instalar dependencias y generar cliente Prisma
npm install
npx prisma generate

# 2. Sincronizar esquema SQLite sin borrar datos
npx prisma db push

# 3. Compilar aplicación (incluye copia de public/ y .next/static/ a standalone)
npm run build

# 4. Iniciar servidor en puerto 3000
PORT=3000 npm run start
```

## 4. Migraciones y Copias de Seguridad en Producción
1. **Antes de cada despliegue**: Crear copia atómica del archivo SQLite:
   ```bash
   cp /app/applet/db/custom.db "/app/applet/db/custom.db.bak-$(date +%F-%H%M)"
   ```
2. **Aplicar cambios de esquema**: Usar `npx prisma db push` (para adiciones no destructivas de tablas/columnas). Nunca ejecutar `prisma migrate reset` en producción.
3. **Verificación de enlace simbólico**: Confirmar que `/app/db/custom.db` apunte a `/app/applet/db/custom.db` (`ln -sf /app/applet/db/custom.db /app/db/custom.db`).

## 5. Marcha Atrás (Rollback)
Si un despliegue falla o presenta errores funcionales:
1. Detener el proceso actual.
2. Restaurar el respaldo de base de datos si hubo cambios de esquema:
   ```bash
   cp /app/applet/db/custom.db.bak-<timestamp> /app/applet/db/custom.db
   ```
3. Revertir al commit anterior (`git checkout <commit-previo>`) y ejecutar `npm run build && npm run start`.

## 6. Vigilancia y Comprobación de Salud
- **Verificación de página pública**: `curl -I http://localhost:3000/` debe responder `200 OK`.
- **Verificación de sesión y BD**: `curl -s http://localhost:3000/api/interno/session` debe responder `{"authenticated":false}` en `< 100 ms`.
- **Integridad de datos**: Verificar periódicamente el tamaño y fecha de modificación de `/app/applet/db/custom.db`.
