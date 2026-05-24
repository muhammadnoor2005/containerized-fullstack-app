FROM node:22-alpine AS base
WORKDIR /app

# system deps (Prisma / OpenSSL often needs this)
RUN apk add --no-cache openssl

FROM base AS deps
COPY package*.json ./
RUN npm ci

# copy prisma + generate client (must happen before pruning)
COPY prisma ./prisma
RUN npx prisma generate

# remove dev dependencies for production
RUN npm prune --omit=dev

FROM base AS runner
ENV NODE_ENV=production

# runtime dependencies only
RUN apk add --no-cache dumb-init \
  && addgroup -S nodeapp \
  && adduser -S nodeapp -G nodeapp

# copy production-ready artifacts
COPY --from=deps /app/node_modules ./node_modules
COPY --from=deps /app/prisma ./prisma
COPY --from=deps /app/package.json ./package.json

COPY src ./src

COPY docker-entrypoint.sh ./docker-entrypoint.sh
RUN chmod +x ./docker-entrypoint.sh

# security: non-root user
USER nodeapp

EXPOSE 7000

ENTRYPOINT ["dumb-init", "--", "./docker-entrypoint.sh"]