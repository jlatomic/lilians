#!/usr/bin/env bash
# Despliegue de Lilian's Artesanía en el servidor Ubuntu.
# Uso: bash deploy/deploy.sh            (desde cualquier directorio del proyecto)
set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/lilians}"
SERVICE="${SERVICE:-lilians}"

cd "$APP_DIR"

echo "==> Código actual"
git pull --ff-only

echo "==> Dependencias"
npm ci --no-audit --no-fund

echo "==> Migraciones de base de datos"
npm run migrate

echo "==> Build"
npm run build

echo "==> Reinicio del servicio"
sudo systemctl restart "$SERVICE"
sleep 3
sudo systemctl --no-pager --lines=15 status "$SERVICE" || true

echo "==> Listo. Revisa el arranque con: journalctl -u $SERVICE -f"
