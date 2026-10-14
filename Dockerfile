# ==========================================================
# ENIGMA Producciones — Imagen de producción (multi-stage)
# deps → build → runtime. SIN output:standalone (compatible
# con el flujo npm/Hostinger: next start con node_modules).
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
# DATABASE_URL dummy de build; el real se fija en runtime (volumen /app/db)
ENV DATABASE_URL=file:/app/db/custom.db
RUN bun run build

# ---------- 3) Runtime ----------
FROM oven/bun:1.2 AS runner
WORKDIR /app
ENV NODE_ENV=production \
    NEXT_TELEMETRY_DISABLED=1 \
    PORT=3000 \
    HOSTNAME=0.0.0.0 \
    DATABASE_URL=file:/app/db/custom.db

RUN adduser --disabled-password --uid 1001 enigma && mkdir -p /app/db

# Sin standalone: la app corre con node_modules completos + next start
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/next.config.ts ./next.config.ts
RUN chown -R enigma:enigma /app

USER enigma
EXPOSE 3000
VOLUME ["/app/db"]

# Aplica el esquema al volumen (si la BD está vacía) y arranca
CMD ["sh", "-c", "bunx prisma db push --skip-generate && exec bun run start"]
