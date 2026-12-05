# syntax=docker/dockerfile:1

# --- Stage 1: сборка React-клиента ---
FROM node:24-bookworm-slim AS client-build
WORKDIR /app/client

COPY client/package.json client/package-lock.json ./
RUN npm ci

COPY client/ ./
RUN npm run build

# --- Stage 2: production-зависимости сервера ---
FROM node:24-bookworm-slim AS server-deps
WORKDIR /app/server

COPY server/package.json server/package-lock.json ./
RUN npm ci --omit=dev

# --- Stage 3: итоговый образ (API + собранная статика) ---
FROM node:24-bookworm-slim AS runtime

ENV NODE_ENV=production
WORKDIR /app

COPY --from=server-deps /app/server/node_modules ./server/node_modules
COPY server/package.json ./server/package.json
COPY server/src ./server/src
COPY --from=client-build /app/client/dist ./client/dist

WORKDIR /app/server

EXPOSE 4000

# Сервер сам создаёт SQLite-файл в ./data и раздаёт client/dist на порту 4000
CMD ["node", "src/index.js"]
