#!/usr/bin/env bash
set -euo pipefail

DOMAIN="daim-post.online"
EMAIL="admin@daim-post.online"

echo "==> Building web app"
npm ci --no-audit --no-fund
npm run build

echo "==> Starting dockerized Caddy with SSL for $DOMAIN (email: $EMAIL)"
docker compose build
docker compose up -d

echo "Done. Visit: https://$DOMAIN"
