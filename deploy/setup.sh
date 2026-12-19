#!/usr/bin/env bash
# Prepara (o actualiza) el despliegue de Lilian's Artesanía en Ubuntu 24.04.
#
# Uso:
#   sudo bash deploy/setup.sh
#   sudo SERVER_URL="https://mi-equipo.tailnet.ts.net/lilians" \
#        SEED_ADMIN_EMAIL="admin@lilians.es" SEED_ADMIN_PASSWORD="..." \
#        bash deploy/setup.sh
#
# Qué hace:
#   - Instala Node.js 24 en /opt/lilians-node (el Node del sistema puede ser 20).
#   - Crea el usuario lilians y clona/actualiza el repo en /var/www/lilians.
#   - Crea el rol y la base de datos en PostgreSQL (idempotente).
#   - Genera/actualiza .env (DATABASE_URL, PAYLOAD_SECRET, NEXT_PUBLIC_SERVER_URL,
#     NEXT_PUBLIC_BASE_PATH=/lilians, DB_PUSH=false).
#   - Ejecuta npm ci, migraciones, seed (solo si la BD está vacía) y build.
#   - Instala y arranca el servicio systemd.
#   - Instala las locations de nginx en /etc/nginx/snippets, las incluye en el
#     server HTTPS existente (el de Tailscale) y hace que "/" redirija a /lilians.
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

APP_DIR="${APP_DIR:-/var/www/lilians}"
APP_USER="${APP_USER:-lilians}"
SERVICE="${SERVICE:-lilians}"
REPO_URL="${REPO_URL:-https://github.com/jlatomic/lilians.git}"
BRANCH="${BRANCH:-main}"
BASE_PATH="${BASE_PATH:-/lilians}"
PORT="${PORT:-3001}"
DB_NAME="${DB_NAME:-lilians}"
DB_USER="${DB_USER:-lilians}"
DB_HOST="${DB_HOST:-127.0.0.1}"
DB_PORT="${DB_PORT:-5432}"
DB_PASS="${DB_PASS:-}"
NODE_VERSION="${NODE_VERSION:-24.24.0}"
NODE_LINK="${NODE_LINK:-/opt/lilians-node}"
NPM_CACHE="${NPM_CACHE:-/var/cache/lilians-npm}"
SEED_ADMIN_EMAIL="${SEED_ADMIN_EMAIL:-}"
SEED_ADMIN_PASSWORD="${SEED_ADMIN_PASSWORD:-}"
SERVER_URL="${SERVER_URL:-}"
EXTRA_ORIGINS="${EXTRA_ORIGINS:-}"
ENABLE_FUNNEL="${ENABLE_FUNNEL:-0}"
FUNNEL_PORT="${FUNNEL_PORT:-8443}"
ROOT_REDIRECT="${ROOT_REDIRECT:-1}"
Nginx_SNIPPET="/etc/nginx/snippets/lilians-locations.conf"

log() { printf '\n==> %s\n' "$*"; }
warn() { printf 'AVISO: %s\n' "$*" >&2; }
die() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }

[ "$(id -u)" -eq 0 ] || die "Ejecuta este script como root (sudo)."
BASE_PATH="${BASE_PATH%/}"
[ -n "$BASE_PATH" ] || die "BASE_PATH no puede estar vacío."

# ---------- URL pública ----------
if [ -z "$SERVER_URL" ]; then
  TS_HOST="$(tailscale status --json 2>/dev/null | python3 -c 'import json,sys; d=json.load(sys.stdin); print((d.get("Self") or {}).get("DNSName","").rstrip("."))' 2>/dev/null || true)"
  if [ -n "$TS_HOST" ]; then
    SERVER_URL="https://${TS_HOST}${BASE_PATH}"
  else
    SERVER_URL="http://$(hostname -I 2>/dev/null | awk '{print $1}')${BASE_PATH}"
  fi
fi
SERVER_URL="${SERVER_URL%/}"

# ---------- Node.js >= 22 (se instala aparte para no tocar el Node del sistema) ----------
if ! "$NODE_LINK/bin/node" -e 'process.exit(Number(process.versions.node.split(".")[0]) >= 22 ? 0 : 1)' 2>/dev/null; then
  case "$(uname -m)" in
    x86_64|amd64) NODE_ARCH="x64" ;;
    aarch64|arm64) NODE_ARCH="arm64" ;;
    *) die "Arquitectura no soportada: $(uname -m)" ;;
  esac
  NODE_DIR="/opt/node-v${NODE_VERSION}-linux-${NODE_ARCH}"
  if [ ! -x "$NODE_DIR/bin/node" ]; then
    log "Instalando Node.js ${NODE_VERSION} en ${NODE_DIR}"
    TMP_TAR="$(mktemp /tmp/node-v${NODE_VERSION}-XXXXXX.tar.xz)"
    curl -fsSL "https://nodejs.org/dist/v${NODE_VERSION}/node-v${NODE_VERSION}-linux-${NODE_ARCH}.tar.xz" -o "$TMP_TAR"
    mkdir -p "$NODE_DIR"
    tar -xJf "$TMP_TAR" -C "$NODE_DIR" --strip-components=1
    rm -f "$TMP_TAR"
  fi
  ln -sfn "$NODE_DIR" "$NODE_LINK"
fi
export PATH="${NODE_LINK}/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin"
log "Node $(node -v) / npm $(npm -v)"

# ---------- Usuario y código ----------
if ! id -u "$APP_USER" >/dev/null 2>&1; then
  log "Creando usuario ${APP_USER}"
  useradd --system --home "$APP_DIR" --shell /usr/sbin/nologin "$APP_USER"
fi
mkdir -p "$APP_DIR"
chown -R "${APP_USER}:${APP_USER}" "$APP_DIR"

if [ ! -d "$APP_DIR/.git" ]; then
  if [ -n "$(ls -A "$APP_DIR" 2>/dev/null || true)" ]; then
    die "${APP_DIR} no está vacío y no es un repositorio git"
  fi
  log "Clonando ${REPO_URL}"
  sudo -u "$APP_USER" env HOME="$APP_DIR" GIT_TERMINAL_PROMPT=0 git clone --branch "$BRANCH" "$REPO_URL" "$APP_DIR"
else
  log "Actualizando código (git pull)"
  sudo -u "$APP_USER" env HOME="$APP_DIR" GIT_TERMINAL_PROMPT=0 git -C "$APP_DIR" fetch origin "$BRANCH"
  sudo -u "$APP_USER" env HOME="$APP_DIR" git -C "$APP_DIR" checkout "$BRANCH"
  sudo -u "$APP_USER" env HOME="$APP_DIR" GIT_TERMINAL_PROMPT=0 git -C "$APP_DIR" pull --ff-only origin "$BRANCH"
fi

# ---------- .env ----------
ENV_FILE="$APP_DIR/.env"
if [ ! -f "$ENV_FILE" ]; then
  [ -f "$APP_DIR/.env.example" ] || die "Falta $APP_DIR/.env.example"
  install -o "$APP_USER" -g "$APP_USER" -m 600 "$APP_DIR/.env.example" "$ENV_FILE"
fi

get_env() { grep -E "^$1=" "$ENV_FILE" | tail -n1 | cut -d= -f2- || true; }

set_env() {
  python3 - "$ENV_FILE" "$1" "$2" <<'PY'
import sys
path, key, value = sys.argv[1:4]
lines = []
try:
    with open(path, encoding='utf-8') as handle:
        lines = handle.read().splitlines()
except FileNotFoundError:
    lines = []
found = False
for index, line in enumerate(lines):
    if line.startswith(key + '='):
        lines[index] = f'{key}={value}'
        found = True
if not found:
    lines.append(f'{key}={value}')
with open(path, 'w', encoding='utf-8') as handle:
    handle.write('\n'.join(lines) + '\n')
PY
}

if [ -z "$DB_PASS" ]; then
  DB_PASS="$(python3 - "$ENV_FILE" <<'PY'
import sys, urllib.parse
try:
    for line in open(sys.argv[1], encoding='utf-8'):
        if line.startswith('DATABASE_URL='):
            parsed = urllib.parse.urlparse(line.split('=', 1)[1].strip())
            if parsed.password:
                print(urllib.parse.unquote(parsed.password))
                raise SystemExit
except FileNotFoundError:
    pass
PY
)"
fi
[ "$DB_PASS" = "CAMBIA_LA_CLAVE" ] && DB_PASS=""
[ -n "$DB_PASS" ] || DB_PASS="$(openssl rand -hex 16)"
DB_PASS_URL="$(python3 -c 'import sys,urllib.parse; print(urllib.parse.quote(sys.argv[1], safe=""))' "$DB_PASS")"
PAYLOAD_SECRET="$(get_env PAYLOAD_SECRET)"
if [ -z "$PAYLOAD_SECRET" ] || [ "$PAYLOAD_SECRET" = "CAMBIA_..." ]; then
  PAYLOAD_SECRET="$(openssl rand -hex 24)"
fi

# ---------- PostgreSQL ----------
log "Preparando base de datos ${DB_NAME} (rol ${DB_USER})"
DB_PASS_SQL="${DB_PASS//\'/\'\'}"
if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_roles WHERE rolname='${DB_USER}'" | grep -q 1; then
  sudo -u postgres psql -v ON_ERROR_STOP=1 -c "CREATE ROLE \"${DB_USER}\" LOGIN PASSWORD '${DB_PASS_SQL}'"
else
  sudo -u postgres psql -v ON_ERROR_STOP=1 -c "ALTER ROLE \"${DB_USER}\" WITH LOGIN PASSWORD '${DB_PASS_SQL}'"
fi
if ! sudo -u postgres psql -tAc "SELECT 1 FROM pg_database WHERE datname='${DB_NAME}'" | grep -q 1; then
  sudo -u postgres createdb -O "${DB_USER}" -E UTF8 "${DB_NAME}"
fi

set_env DATABASE_URL "postgresql://${DB_USER}:${DB_PASS_URL}@${DB_HOST}:${DB_PORT}/${DB_NAME}"
set_env DB_PUSH "false"
set_env PAYLOAD_SECRET "$PAYLOAD_SECRET"
set_env NEXT_PUBLIC_SERVER_URL "$SERVER_URL"
set_env NEXT_PUBLIC_BASE_PATH "$BASE_PATH"
set_env PORT "$PORT"
if [ -n "$EXTRA_ORIGINS" ]; then set_env PAYLOAD_EXTRA_ORIGINS "$EXTRA_ORIGINS"; fi
if [ -z "$(get_env EMAIL_AVISOS)" ]; then set_env EMAIL_AVISOS "info@lilians.es"; fi
chown "${APP_USER}:${APP_USER}" "$ENV_FILE"
chmod 600 "$ENV_FILE"
# nginx (www-data) debe poder atravesar el directorio para servir media/ y .next/static/
chmod 755 "$APP_DIR"
log "Configuración lista: $SERVER_URL (basePath $BASE_PATH, puerto $PORT)"

# ---------- Dependencias, migraciones, seed y build ----------
mkdir -p "$NPM_CACHE"
chown -R "${APP_USER}:${APP_USER}" "$NPM_CACHE"

run_app() {
  (cd "$APP_DIR" && sudo -u "$APP_USER" env HOME="$APP_DIR" PATH="$PATH" npm_config_cache="$NPM_CACHE" "$@")
}

log "Instalando dependencias (npm ci)"
run_app npm ci --no-audit --no-fund

log "Aplicando migraciones"
run_app npm run migrate

if [ -n "$SEED_ADMIN_EMAIL" ] && [ -n "$SEED_ADMIN_PASSWORD" ]; then
  log "Importando contenido inicial (solo si la base de datos está vacía)"
  run_app env SEED_ADMIN_EMAIL="$SEED_ADMIN_EMAIL" SEED_ADMIN_PASSWORD="$SEED_ADMIN_PASSWORD" npm run seed
else
  warn "Sin SEED_ADMIN_EMAIL y SEED_ADMIN_PASSWORD no se creará el usuario administrador inicial."
fi

log "Compilando aplicación"
run_app npm run build

# ---------- systemd ----------
log "Instalando servicio ${SERVICE}"
sed -e "s#/opt/lilians-node#${NODE_LINK}#g" -e "s#/var/www/lilians#${APP_DIR}#g" -e "s#^Environment=PORT=.*#Environment=PORT=${PORT}#" -e "s#-p 3001#-p ${PORT}#" \
  "$SCRIPT_DIR/lilians.service" > "/etc/systemd/system/${SERVICE}.service"
chmod 644 "/etc/systemd/system/${SERVICE}.service"
systemctl daemon-reload
systemctl enable "$SERVICE" >/dev/null 2>&1 || true
systemctl restart "$SERVICE"
sleep 2
if ! systemctl is-active --quiet "$SERVICE"; then
  journalctl -u "$SERVICE" -n 60 --no-pager >&2 || true
  die "El servicio ${SERVICE} no arrancó"
fi

# ---------- nginx ----------
log "Instalando locations de nginx"
mkdir -p /etc/nginx/snippets
sed -e "s#/var/www/lilians#${APP_DIR}#g" -e "s#127.0.0.1:3001#127.0.0.1:${PORT}#g" \
  "$SCRIPT_DIR/nginx/lilians-locations.conf" > "$Nginx_SNIPPET"
chmod 644 "$Nginx_SNIPPET"

TLS_CONF=""
for candidate in /etc/nginx/sites-enabled/*; do
  [ -f "$candidate" ] || continue
  case "$candidate" in *.bak*) continue ;; esac
  if grep -qE '^[[:space:]]*listen[[:space:]]+(\[::\]:)?443([[:space:]]|;)' "$candidate"; then
    TLS_CONF="$(readlink -f "$candidate")"
    break
  fi
done
if [ -n "$TLS_CONF" ]; then
  log "Incluyendo /lilians en ${TLS_CONF} (sin tocar /odon ni /pisos)"
  mkdir -p /var/backups/lilians-nginx
  cp -a "$TLS_CONF" "/var/backups/lilians-nginx/$(basename "$TLS_CONF").$(date +%Y%m%d%H%M%S)"
  TLS_CONF="$TLS_CONF" BASE_PATH="$BASE_PATH" ROOT_REDIRECT="$ROOT_REDIRECT" python3 - <<'PY'
import os, re
path = os.environ['TLS_CONF']
base = os.environ['BASE_PATH'].rstrip('/')
text = open(path, encoding='utf-8', errors='surrogateescape').read()
include = '    include /etc/nginx/snippets/lilians-locations.conf;'
if 'lilians-locations.conf' not in text:
    match = re.search(r'^[ \t]*include\s+/etc/nginx/snippets/room-rental-locations\.conf;[ \t]*$', text, re.M)
    if match:
        text = text[:match.end()] + '\n' + include + text[match.end():]
    else:
        listen_match = re.search(r'^[ \t]*listen[ \t]+(?:\[::\]:)?443\b', text, re.M)
        index = listen_match.start() if listen_match else -1
        if index != -1:
            match = re.search(r'^[ \t]*server_name[^;]*;[ \t]*$', text[index:], re.M)
            if match:
                position = index + match.end()
                text = text[:position] + '\n' + include + text[position:]
if os.environ.get('ROOT_REDIRECT') == '1' and base:
    text, count = re.subn(
        r'(location\s*=\s*/\s*\{[^}]*?return\s+30[12]\s+)[^;]+;',
        lambda m: m.group(1) + base + ';',
        text,
        count=1,
        flags=re.S,
    )
    if count == 0 and not re.search(r'location\s*=\s*/\s*\{', text):
        # No había location = /: se añade al primer server block que escuche en 443.
        match = re.search(r'(server\s*\{[^}]*?^[ \t]*listen[^;\n]*443[^;\n]*;[^}]*?^[ \t]*server_name[^;\n]*;)', text, re.S | re.M)
        if match:
            text = text[:match.end()] + f'\n    location = / {{\n        return 302 {base};\n    }}' + text[match.end():]
open(path, 'w', encoding='utf-8', errors='surrogateescape').write(text)
PY
else
  log "No hay server HTTPS existente: instalando server block propio para /lilians"
  SERVER_HOST="$(python3 -c 'import sys,urllib.parse; print(urllib.parse.urlparse(sys.argv[1]).hostname or "_")' "$SERVER_URL")"
  sed -e "s#__SERVER_HOST__#${SERVER_HOST}#g" -e "s#__BASE_PATH__#${BASE_PATH}#g" \
    "$SCRIPT_DIR/nginx/lilians.conf" > /etc/nginx/sites-available/lilians.conf
  ln -sfn /etc/nginx/sites-available/lilians.conf /etc/nginx/sites-enabled/lilians.conf
fi

if nginx -t; then
  systemctl reload nginx
else
  die "La configuración de nginx no es válida; no se ha recargado"
fi

# ---------- Comprobación ----------
log "Comprobando la aplicación"
for i in $(seq 1 30); do
  if curl -fsS -o /dev/null "http://127.0.0.1:${PORT}${BASE_PATH}"; then
    break
  fi
  sleep 2
done
if ! curl -fsS -o /dev/null "http://127.0.0.1:${PORT}${BASE_PATH}"; then
  journalctl -u "$SERVICE" -n 60 --no-pager >&2 || true
  die "La aplicación no responde en http://127.0.0.1:${PORT}${BASE_PATH}"
fi

# ---------- Tailscale Funnel (opcional) ----------
if [ "$ENABLE_FUNNEL" = "1" ]; then
  if ! command -v tailscale >/dev/null 2>&1; then
    warn "tailscale no está instalado; se omite la configuración de Funnel."
  else
    log "Configurando Tailscale Funnel en el puerto ${FUNNEL_PORT} (solo la ruta ${BASE_PATH})"
    # Ambos handlers apuntan al backend con el basePath: Tailscale quita el
    # prefijo montado antes de reenviar, así que la ruta destino lo conserva.
    # El handler "/" sirve la app en la raíz; /odon y /pisos NO se publican.
    tailscale funnel --bg --https="${FUNNEL_PORT}" --yes --set-path="${BASE_PATH}" "http://127.0.0.1:${PORT}${BASE_PATH}"
    tailscale funnel --bg --https="${FUNNEL_PORT}" --yes --set-path=/ "http://127.0.0.1:${PORT}${BASE_PATH}"
    tailscale funnel status || true
  fi
fi

printf '\nDespliegue preparado.\n  App:      %s\n  Interno:  http://127.0.0.1:%s%s\n  Admin:    %s/admin\n  Servicio: systemctl status %s\n' \
  "$SERVER_URL" "$PORT" "$BASE_PATH" "$SERVER_URL" "$SERVICE"
