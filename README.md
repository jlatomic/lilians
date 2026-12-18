# Lilian's Artesanía

Reconstrucción de la web de [lilians.es](https://www.lilians.es/) sobre un stack propio: **Next.js 16 (App Router) + Payload CMS 3 + PostgreSQL + Tailwind CSS**. Un único proyecto incluye la web pública y el panel de administración (`/admin`).

## Qué incluye

- **Portada**: slider con miniaturas, titular y tarjetas de categoría.
- **Tienda propia** (sustituye a Ecwid): categorías anidadas, fichas de producto con opciones y suplementos de precio, stock, ofertas automáticas, buscador, carrito y solicitud de pedido.
- **Páginas de contenido**: Sobre nosotros (galería con lightbox), Profesionales y Promoción (formulario de registro), páginas legales.
- **Cabecera y pie con menú dinámico de dos niveles**, menú móvil, buscador, carrito y banner de cookies con configuración de privacidad.
- SEO: metadatos, JSON-LD (LocalBusiness y Product), `sitemap.xml` y `robots.txt`.
- Las URLs de la tienda conservan el formato original (`/productos/<slug>-c<id>` y `-p<id>`).

## Requisitos

- Node.js **22.23 o superior** (recomendado 24 LTS).
- En desarrollo no hace falta instalar Postgres: `npm run dev` arranca un Postgres embebido en `127.0.0.1:5433` (carpeta `.pgdata/`).
- En producción: Postgres, nginx y Node.js en el servidor (Ubuntu 24.04).

## Arranque en local

```bash
npm install
cp .env.example .env          # ajusta PAYLOAD_SECRET y NEXT_PUBLIC_SERVER_URL=http://localhost:3100
npm run dev                   # Postgres embebido + Next.js en http://localhost:3100
```

La primera vez la base de datos está vacía. Importa el contenido inicial (páginas, menú, 8 categorías, 60 productos con imágenes):

```bash
SEED_ADMIN_EMAIL=admin@lilians.local SEED_ADMIN_PASSWORD='UnaClaveLarga!' npm run seed
```

Abre `http://localhost:3100/admin` e inicia sesión con ese usuario. El seed solo corre si no hay páginas; para forzarlo y sustituir el contenido usa `SEED_FORCE=true`.

Otros comandos:

| Comando | Descripción |
|---|---|
| `npm run lint` / `npm run typecheck` | ESLint y TypeScript |
| `npm run build` / `npm run start` | Build de producción y arranque |
| `npm run migrate` | Aplica las migraciones pendientes |
| `npm run migrate:create -- nombre` | Genera una migración tras cambiar colecciones |
| `npm run db:stop` | Detiene el Postgres embebido |

> Nota para Windows: el puerto 3000 puede estar reservado por el sistema; por eso el desarrollo usa el **3100**.

## Estructura

```
src/
  app/(frontend)/        web pública (portada, páginas, tienda, sitemap, robots)
  app/(payload)/         panel de administración de Payload (/admin, /api)
  app/api/               endpoints de formularios (registros, pedidos)
  collections/           Menú, Páginas, Imágenes, Categorías, Productos, Pedidos, Registros, Usuarios
  globals/               Ajustes del sitio y Portada
  components/            cabecera, pie, slider, tienda, formularios, galería
  lib/                   acceso a datos, navegación, tienda, correo
  seed/                  importación inicial del contenido
deploy/                  systemd, nginx, despliegue y copias de seguridad
seed-assets/             imágenes usadas por el seed (no se sirven directamente)
scripts/extract/         scripts con los que se extrajo el contenido de la web original
```

## Gestión desde el panel (`/admin`)

| Sección | Qué se puede hacer |
|---|---|
| **Menú** | Añadir, quitar, ordenar y ocultar elementos; asignar un *Elemento padre* para crear submenús (2 niveles). El tipo *Lista de categorías* genera un submenú automático con las categorías publicadas. |
| **Productos** | Alta y edición con pestañas: datos, imágenes, precio y stock, opciones (con suplemente por valor), publicación y SEO. Un producto con *precio de oferta* aparece automáticamente en la categoría de ofertas. |
| **Categorías** | Nombre, slug, imagen, descripción, categoría padre, orden y visibilidad en el menú. |
| **Páginas** | Contenido por bloques: cabecera con imagen, título, texto, imagen y texto, galería, imagen con enlace, formulario. |
| **Portada** (global) | Titular, slider y tarjetas de la portada. |
| **Ajustes** (global) | Identidad, contacto, textos del pie, tienda, privacidad y servicios del banner de cookies. |
| **Pedidos / Registros** | Solicitudes de pedido y registros de profesionales recibidos. |

Flujo de compra: el carrito vive en el navegador del cliente; al tramitar el pedido se guarda en *Pedidos* y llega un aviso por correo. No hay pasarela de pago: el pedido es una solicitud que se confirma por correo o WhatsApp.

## Despliegue en Ubuntu 24.04

Partimos de un servidor con Postgres, Node.js y nginx ya instalados y con otras webs conviviendo.

### 1. Base de datos

```bash
sudo -u postgres psql
CREATE ROLE lilians LOGIN PASSWORD 'clave-larga';
CREATE DATABASE lilians OWNER lilians;
\q
```

### 2. Aplicación

```bash
sudo useradd --system --home /var/www/lilians --shell /usr/sbin/nologin lilians
sudo mkdir -p /var/www/lilians && sudo chown lilians:lilians /var/www/lilians
sudo -u lilians git clone <repositorio> /var/www/lilians
cd /var/www/lilians
sudo -u lilians cp .env.example .env
sudo -u lilians nano .env
```

Valores importantes del `.env`:

- `DATABASE_URL`: usuario, clave y base de datos del paso 1.
- `DB_PUSH=false` (el esquema se crea con migraciones).
- `PAYLOAD_SECRET`: `openssl rand -hex 24`.
- `NEXT_PUBLIC_SERVER_URL`: URL pública sin barra final (con Funnel, `https://<equipo>.<tailnet>.ts.net`).
- `SMTP_*` y `EMAIL_AVISOS`: avisos de pedidos y registros.

```bash
sudo -u lilians npm ci
sudo -u lilians npm run migrate      # crea el esquema (migración inicial)
sudo -u lilians SEED_ADMIN_EMAIL=... SEED_ADMIN_PASSWORD=... npm run seed   # solo la primera vez
sudo -u lilians npm run build
```

### 3. Servicio systemd

```bash
sudo cp deploy/lilians.service /etc/systemd/system/lilians.service
sudo systemctl daemon-reload
sudo systemctl enable --now lilians
journalctl -u lilians -f
```

La app escucha en `127.0.0.1:3001` (variable `PORT`). Si Node está instalado con nvm, ajusta la línea `Environment=PATH` del `.service`.

### 4. nginx

```bash
sudo cp deploy/nginx/funnel.conf /etc/nginx/conf.d/funnel.conf
sudo cp deploy/nginx/lilians.conf /etc/nginx/sites-available/lilians.conf
sudo nano /etc/nginx/sites-available/lilians.conf   # server_name con tu hostname
sudo ln -s /etc/nginx/sites-available/lilians.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

Es un `server` block independiente: no modifica la configuración de la web WordPress ni de otras apps. nginx sirve directamente `/media/` (imágenes subidas), `/_next/static/` y las fuentes; el resto pasa al puerto 3001.

### 5. Publicar con Tailscale Funnel

```bash
tailscale funnel --bg 80
```

Tailscale termina TLS y reenvía al nginx local. El nombre público es el del equipo (`<equipo>.<tailnet>.ts.net`); debe coincidir con `server_name` y con `NEXT_PUBLIC_SERVER_URL`. El fichero `funnel.conf` respeta la cabecera `X-Forwarded-Proto` para que las cookies de sesión sean seguras.

> Funnel solo sirve en el dominio `ts.net` y no tiene SLA. Si en el futuro necesitas `www.lilians.es`, opciones: un VPS público con nginx/Caddy que reenvíe por la tailnet, o Cloudflare Tunnel (admite dominios propios). La aplicación no cambia: solo `NEXT_PUBLIC_SERVER_URL` y `server_name`.

### 6. Actualizaciones y copias

```bash
bash deploy/deploy.sh       # git pull, npm ci, migrate, build, restart
sudo bash deploy/backup.sh  # volcado de Postgres + imágenes en /var/backups/lilians
```

Programa la copia con cron, por ejemplo `30 3 * * * root /var/www/lilians/deploy/backup.sh`.

## Correo

Los avisos (nuevos pedidos, registros de profesionales y correos del panel) salen por SMTP con las variables `SMTP_*`. Sin `SMTP_HOST` la web funciona igualmente, pero sin avisos.

## Migración desde la web original

Los scripts de `scripts/extract/` documentan cómo se obtuvo el contenido (HTML, textos legales, imágenes, fuentes y catálogo de la tienda) y generan `src/seed/*.json` y `seed-assets/`. No son necesarios para el funcionamiento diario.
