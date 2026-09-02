# ==========================================================
# ENIGMA Producciones — Imagen de producción
# Multi-stage: deps → build → runtime (output standalone)
# ==========================================================

# ---------- 1) Dependencias + Prisma client ----------
FROM oven/bun:1.2 AS deps
WORKDIR /app
COPY package.json bun.lock ./
COPY prisma ./prisma
RUN bun install --frozen-lockfile
RUN bunx prisma generate

# ---------- 2) Build de Next.js ----------
FROM oven/bun:1.2 AS builder
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/prisma ./prisma
COPY . .
# DATABASE_URL solo se necesita en build-time para el tracing; el valor real se fija en runtime
ENV DATABASE_URL=file:/app/db/custom.db
RUN bun run build

# ---------- 3) Runtime mínimo ----------
FROM oven/bun:1.2-slim AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    DATABASE_URL=file:/app/db/custom.db

# Usuario no-root; /app/db será un volumen persistente
RUN adduser --disabled-password --uid 1001 enigma && mkdir -p /app/db

# El build script ya copió .next/static y public/ dentro de standalone
COPY --from=builder /app/.next/standalone ./
# Base de datos con contenido inicial (servicios + 18 fotos); en el primer arranque se copia al volumen
COPY --from=builder /app/db ./db-base
RUN chown -R enigma:enigma /app

USER enigma
EXPOSE 3000
VOLUME ["/app/db"]

# Copia la DB inicial al volumen solo si está vacío, luego arranca
CMD ["sh", "-c", "if [ ! -f /app/db/custom.db ]; then cp /app/db-base/custom.db /app/db/custom.db; fi; exec bun server.js"]
