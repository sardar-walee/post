# --- Build stage ---
FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci --no-audit --no-fund
COPY . .
RUN npm run build

# --- Runtime stage: serve static build with Caddy ---
FROM caddy:2-alpine
WORKDIR /site
COPY --from=build /app/dist /site
# Caddyfile added via docker-compose bind or COPY here if you prefer a single container run
