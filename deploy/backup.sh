#!/usr/bin/env bash
# Copia de seguridad de la base de datos y de las imágenes subidas.
# Uso: sudo bash deploy/backup.sh            (o programarlo con cron)
#   cron: 30 3 * * * root /var/www/lilians/deploy/backup.sh
set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/lilians}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/lilians}"
DAYS="${DAYS:-14}"

# Lee DATABASE_URL del .env (formato postgres://usuario:clave@host:puerto/basedatos)
get_env() { grep -E "^$1=" "$APP_DIR/.env" | tail -n1 | cut -d= -f2- | sed -e 's/^"//' -e 's/"$//'; }

DB_URL="$(get_env DATABASE_URL)"
STAMP="$(date +%Y-%m-%d_%H%M)"
mkdir -p "$BACKUP_DIR"

echo "==> Volcado de la base de datos"
pg_dump "$DB_URL" --no-owner --format=custom --file="$BACKUP_DIR/db_$STAMP.dump"

echo "==> Copia de imágenes"
tar -czf "$BACKUP_DIR/media_$STAMP.tar.gz" -C "$APP_DIR" media

echo "==> Limpieza (antigüedad > $DAYS días)"
find "$BACKUP_DIR" -type f \( -name 'db_*.dump' -o -name 'media_*.tar.gz' \) -mtime +"$DAYS" -delete

echo "==> Copias en $BACKUP_DIR:"
ls -lh "$BACKUP_DIR" | tail -n 5

# Restauración:
#   pg_restore -d "$DB_URL" -c --no-owner db_XXXX.dump
#   tar -xzf media_XXXX.tar.gz -C "$APP_DIR"
