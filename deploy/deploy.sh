#!/usr/bin/env bash
# Despliegue de Lilian's Artesanía en el servidor Ubuntu.
# Uso: bash deploy/deploy.sh            (desde cualquier directorio del proyecto)
set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/lilians}"
SERVICE="${SERVICE:-lilians}"
NODE_LINK="${NODE_LINK:-/opt/lilians-node}"
BASE_PATH="${BASE_PATH:-/lilians}"
PORT="${PORT:-3001}"
BRANCH="${BRANCH:-main}"

# Node 24 instalado por setup.sh (el Node del sistema puede ser la versión 20).
export PATH="$NODE_LINK/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
if [ ! -x "$NODE_LINK/bin/node" ]; then
  echo "ERROR: no existe $NODE_LINK/bin/node. Ejecuta primero: sudo bash deploy/setup.sh" >&2
  exit 1
fi

cd "$APP_DIR"

echo "==> Código actual"
git fetch origin "$BRANCH"
git checkout "$BRANCH"
git pull --ff-only origin "$BRANCH"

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

echo "==> Comprobación HTTP"
for i in $(seq 1 30); do
  if curl -fsS -o /dev/null "http://127.0.0.1:${PORT}${BASE_PATH}"; then
    echo "Aplicación respondiendo en http://127.0.0.1:${PORT}${BASE_PATH}"
    exit 0
  fi
  sleep 2
done

echo "ERROR: la aplicación no responde. Revisa: journalctl -u $SERVICE -n 80 --no-pager" >&2
exit 1
