# 🚀 Guía de Despliegue — ENIGMA Producciones

Webapp **Next.js 16** (App Router, output `standalone`) + **Prisma/SQLite** + Panel admin.
Verificado: `bun run build` compila sin errores y el servidor standalone sirve todas las rutas y APIs correctamente.

---

## Comparativa rápida de opciones

| Opción | Costo aprox. | Dificultad | ¿SQLite funciona? | Ideal si... |
|---|---|---|---|---|
| **A. VPS** (Hetzner/Hostinger/DigitalOcean) | ~$5–6 USD/mes | Media | ✅ Sí | Quieres control total y el costo más bajo |
| **B. Railway** (con Dockerfile incluido) | ~$5 USD/mes | ⭐ Fácil | ✅ Sí (con volumen) | Quieres desplegar en 10 minutos con Git push |
| **C. Render** (con Dockerfile incluido) | ~$7 USD/mes | ⭐ Fácil | ✅ Sí (con disco) | Similar a Railway |
| **D. Vercel** | Gratis–$20/mes | Fácil | ❌ **No** | Solo si migras la BD a Turso/Postgres |

> **Recomendación para ENIGMA**: Opción **A (VPS)** o **B (Railway)**. Ambas mantienen SQLite sin cambios de código. El proyecto ya incluye `Dockerfile` listo para producción.

---

## Inicio rápido (cualquier servidor / tu PC)

```bash
# 1. Requisitos: Node.js 20+ (recomendado 22) — el proyecto usa bun.lock
#    pero funciona igual con npm
npm install        # (o: bun install)

# 2. Variables de entorno
cp .env.example .env   # y edita APP_SECRET con: openssl rand -base64 32

# 3. Base de datos: ya incluye db/custom.db con datos iniciales.
#    (Si empezaras de cero: npx prisma db push)

# 4. Construir y arrancar en producción
npm run build
npm run start          # http://localhost:3000

# Login privado: /interno  (APP_USER / APP_PASSWORD del .env)
```

## Variables de entorno (todas las opciones)

| Variable | Obligatoria | Valor producción | Descripción |
|---|---|---|---|
| `DATABASE_URL` | ✅ | `file:../db/custom.db` (relativa) o ruta absoluta | Ruta de la base de datos SQLite. La relativa se resuelve desde `prisma/schema.prisma` y funciona en cualquier máquina |
| `APP_USER` | ✅ | `enigma` | Usuario del login privado `/interno` |
| `APP_PASSWORD` | ✅ | Tu contraseña admin | Contraseña del login privado (cámbiala si quieres) |
| `APP_SECRET` | ✅ | Aleatorio largo (`openssl rand -base64 32`) | Firma HMAC de las cookies de sesión |
| `NODE_ENV` | Auto | `production` | La fija `npm run start` |
| `PORT` | Opcional | `3000` | Puerto del servidor |

> ⚠️ **Importante**: el archivo `.env` NO va en el repositorio (solo `.env.example`). En producción define las variables en el panel de Hostinger o crea el `.env` en el servidor. Sin `.env`, el login responde 500 y Prisma no encuentra la BD — es la causa #1 de «no funciona nada» tras un clon.

---

## Opción A — VPS (recomendada, sin Docker)

Funciona en cualquier VPS Ubuntu/Debian: Hetzner (€4/mes), Hostinger, DigitalOcean, Contabo, Vultr...

### A.1. Preparar el servidor (una sola vez)

```bash
# Conéctate a tu servidor (te dan IP + password al crearlo)
ssh root@TU_IP

# Actualizar e instalar bun
apt update && apt upgrade -y
curl -fsSL https://bun.sh/install | bash
source ~/.bashrc

# (Opcional pero recomendado) Caddy: proxy + HTTPS automático
apt install -y debian-keyring debian-archive-keyring apt-transport-https curl
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/gpg.key' | gpg --dearmor -o /usr/share/keyrings/caddy-stable-archive-keyring.gpg
curl -1sLf 'https://dl.cloudsmith.io/public/caddy/stable/debian.deb.txt' | tee /etc/apt/sources.list.d/caddy-stable.list
apt update && apt install -y caddy
```

### A.2. Subir el proyecto

**Forma 1 — con Git (recomendada):** sube el proyecto a GitHub (repo privado) y en el servidor:

```bash
apt install -y git
git clone https://github.com/TU_USUARIO/enigma-web.git /opt/enigma
cd /opt/enigma
```

**Forma 2 — con rsync (sin Git), desde tu PC:**

```bash
rsync -avz --exclude node_modules --exclude .next --exclude .git \
  ./proyecto/ root@TU_IP:/opt/enigma/
```

### A.3. Instalar, construir y preparar la base de datos

```bash
cd /opt/enigma
bun install                # postinstall genera el cliente Prisma automáticamente
bun run db:push            # crea la estructura de tablas
bun scripts/seed.ts        # siembra servicios + 18 fotos de galería
bun run build              # build de producción (~1 min)
mkdir -p /opt/enigma/db
echo "DATABASE_URL=file:/opt/enigma/db/enigma.db"   > .env.production
echo "ADMIN_PASSWORD=TU_CONTRASEÑA_FUERTE"          >> .env.production
```

> 💡 Si prefieres conservar los leads/cotizaciones ya capturados en desarrollo, en vez de seed copia tu `db/custom.db` local a `/opt/enigma/db/enigma.db` y ajusta `DATABASE_URL` a esa ruta.

### A.4. Mantener la app viva con systemd

```bash
cat > /etc/systemd/system/enigma.service << 'EOF'
[Unit]
Description=ENIGMA Producciones Web
After=network.target

[Service]
Type=simple
User=root
WorkingDirectory=/opt/enigma
EnvironmentFile=/opt/enigma/.env.production
Environment=NODE_ENV=production PORT=3000 HOSTNAME=127.0.0.1
ExecStart=/root/.bun/bin/bun .next/standalone/server.js
Restart=always
RestartSec=5

[Install]
WantedBy=multi-user.target
EOF

systemctl daemon-reload
systemctl enable --now enigma
systemctl status enigma    # debe estar "active (running)"
```

### A.5. Dominio + HTTPS con Caddy

1. En tu proveedor de dominio (ej. GoDaddy, Namecheap), crea un registro **A** apuntando a la IP del VPS:
   - `enigmaproduccionesctg.com → TU_IP` y `www → TU_IP`
2. Edita el Caddyfile del servidor: `nano /etc/caddy/Caddyfile` y reemplaza todo por:

```
enigmaproduccionesctg.com, www.enigmaproduccionesctg.com {
        reverse_proxy localhost:3000
}
```

3. Reinicia: `systemctl restart caddy` → Caddy emite el certificado HTTPS **automáticamente**.

✅ Listo: tu web estará en `https://enigmaproduccionesctg.com` con HTTPS automático, reinicio automático tras caídas y reinicios del servidor.

### A.6. Actualizar la app más adelante

```bash
cd /opt/enigma
git pull            # o rsync de nuevo
bun install
bun run build
systemctl restart enigma
```

---

## Opción A-alt — VPS con Docker (usa el Dockerfile incluido)

```bash
# En el servidor con Docker instalado:
apt install -y docker.io docker-compose-v2

cd /opt/enigma   # proyecto subido igual que arriba
docker compose up -d --build
```

Crea `docker-compose.yml` junto al Dockerfile:

```yaml
services:
  web:
    build: .
    ports:
      - "3000:3000"
    environment:
      ADMIN_PASSWORD: "TU_CONTRASEÑA_FUERTE"
    volumes:
      - enigma-db:/app/db
    restart: unless-stopped

volumes:
  enigma-db:
```

Luego apunta Caddy/Nginx a `localhost:3000` igual que en A.5.

---

## Opción B — Railway (la más fácil, ~10 minutos)

1. Sube el proyecto a **GitHub** (repo privado).
2. Entra a [railway.app](https://railway.app) → **New Project → Deploy from GitHub repo** → elige el repo. Railway detecta el `Dockerfile` y construye solo.
3. En el servicio → **Variables**, agrega:
   - `ADMIN_PASSWORD` = tu contraseña
   - (`DATABASE_URL` no hace falta: el Dockerfile ya fija `file:/app/db/custom.db`)
4. **Persistir la base de datos**: en el servicio → **Volumes** → **New Volume** → mount path: `/app/db`. Sin esto, la BD se borra en cada despliegue.
5. **Settings → Networking → Generate Domain** → te dan una URL pública (ej. `enigma-web.up.railway.app`).
6. (Opcional) **Custom domain**: agrega `www.enigmaproduccionesctg.com` y apunta el CNAME que te indique Railway.

✅ Cada `git push` a main redespliega automáticamente. HTTPS incluido.

---

## Opción C — Render

1. [render.com](https://render.com) → **New → Web Service** → conecta tu repo de GitHub.
2. Runtime: **Docker** (detecta el Dockerfile).
3. **Advanced → Add Disk**: name `enigma-db`, mount path `/app/db`, 1 GB.
4. Variables de entorno: `ADMIN_PASSWORD`.
5. Create → URL pública incluida con HTTPS.

---

## Opción D — Vercel (requiere cambiar la base de datos) ⚠️

Vercel es la plataforma más pulida para Next.js, pero sus funciones son *serverless* (sin sistema de archivos persistente): **SQLite no sobrevive** entre requests. Para usar Vercel habría que migrar la BD:

- **Turso** (compatible con SQLite, prácticamente sin cambios de código: cambia `provider` a no necesario, solo `DATABASE_URL=libsql://...` + driver `@libsql/client`), o
- **Neon/Supabase Postgres** (cambia `provider = "postgresql"` en `prisma/schema.prisma`).

Si te interesa esta ruta, pídemelo y hago la migración de código. Mientras tanto usa la Opción A o B: **cero cambios de código**.

---

## Checklist post-despliegue

- [ ] La home carga en el dominio final con HTTPS (candado verde)
- [ ] `/galeria` muestra las 18 fotos y el filtro **Grados** funciona
- [ ] El **interruptor de modo claro/oscuro** funciona y persiste tras recargar
- [ ] El **cotizador** completa el flujo y abre WhatsApp al +57 320 535 1642
- [ ] El formulario de contacto guarda y el lead aparece en el **panel admin** (icono del footer)
- [ ] Accede al admin con tu `ADMIN_PASSWORD` de producción
- [ ] Prueba en móvil (390px): menú, tema, cotizador
- [ ] Guarda la contraseña del admin y las credenciales del VPS en un lugar seguro

## Datos técnicos útiles

- **Stack**: Next.js 16 (App Router) · React 19 · TypeScript 5 · Tailwind CSS 4 · Prisma 6 + SQLite · Bun/npm
- **Rutas**: `/`, `/servicios`, `/servicios/[slug]` (6), `/galeria`, `/cotizador`, `/contacto`, `/nosotros`, `/cotizacion/[token]`, `/interno` (privado)
- **APIs**: `/api/gallery`, `/api/leads`, `/api/interno/*` (login, session, quotes, inventory, settings)
- **Puerto**: 3000 (configurable con `PORT`)
- **Diseño**: ver `DESIGN.md` (paleta, tipografía, componentes y PDF)
- **Logs en VPS**: `journalctl -u enigma -f`
- **Backup de la BD**: `cp db/custom.db backup-$(date +%F).db` — hazlo semanal (cron)
