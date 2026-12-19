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

## Despliegue en Ubuntu 24.04 (nginx, subruta `/lilians` y Tailscale Funnel)

En la máquina de producción conviven `/odon` (WordPress), `/pisos` (room-rental) y `/lilians` (esta aplicación). La aplicación se sirve con **nginx como proxy inverso** en la subruta `/lilians`, usando el `basePath` de Next.js y el server HTTPS de Tailscale que ya atiende el dominio `<equipo>.<tailnet>.ts.net`. La raíz `/` redirige a `/lilians` (aplicación por defecto).

### Despliegue actual

Estos son los datos concretos de la instalación actual (actualizado en diciembre de 2026):

| Elemento | Valor |
|---|---|
| Servidor | Ubuntu 24.04, IP `192.168.0.200` (usuario de mantenimiento `picaderos`) |
| URL pública (Internet) | https://picaderos-akoya-p5206-f-c015.tailf47365.ts.net:8443/lilians |
| Panel público | https://picaderos-akoya-p5206-f-c015.tailf47365.ts.net:8443/lilians/admin |
| URL privada Tailscale (443) | https://picaderos-akoya-p5206-f-c015.tailf47365.ts.net/lilians |
| Publicación a Internet | Tailscale Funnel en el puerto 8443, solo rutas `/` y `/lilians` |
| Repositorio de trabajo | `/home/picaderos/projects/lilians` |
| Aplicación desplegada | `/var/www/lilians` |
| Imágenes subidas | `/var/www/lilians/media` |
| Configuración y secretos | `/var/www/lilians/.env` (permisos `600`, no está en git) |
| Servicio systemd | `/etc/systemd/system/lilians.service`, usuario `lilians` |
| Node.js de la app | `/opt/lilians-node` (Node 24; el Node del sistema es la versión 20) |
| Proceso Next.js | `127.0.0.1:3001` (`next start`, solo loopback) |
| PostgreSQL | PostgreSQL 18 del sistema; rol y base de datos `lilians` |
| nginx (locations) | `/etc/nginx/snippets/lilians-locations.conf` |
| nginx (server HTTPS) | `/etc/nginx/sites-available/wordpress-staging.conf` (enlazado en `sites-enabled`) |
| Copias de nginx | `/var/backups/lilians-nginx/` |
| Copias de la app | `/var/backups/lilians/` |

Otras rutas que conviven en el mismo servidor y **no se modifican**: `/odon/` (WordPress) y `/pisos/` (room-rental). `/` redirige a `/lilians`. Las fuentes se sirven además en `/fonts/` porque `fonts.css` usa rutas absolutas. Esas otras aplicaciones siguen siendo privadas (solo accesibles por LAN/Tailscale); Funnel publica únicamente esta aplicación.

Comandos útiles de mantenimiento:

```bash
sudo systemctl status lilians
sudo journalctl -u lilians -f
sudo nginx -t && sudo systemctl reload nginx
sudo -u lilians git -C /var/www/lilians log --oneline -3
```

> Las credenciales del administrador no se guardan en el repositorio ni en este README. Se crean con `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` durante la primera instalación y se pueden cambiar desde el panel (`/lilians/admin`).

`deploy/setup.sh` deja todo preparado y es idempotente: instala Node.js 24 aparte en `/opt/lilians-node` (el Node del sistema puede ser la versión 20), crea el usuario `lilians`, clona el repositorio en `/var/www/lilians`, crea el rol y la base de datos en PostgreSQL, genera `.env`, ejecuta migraciones, seed inicial, build, instala systemd, incluye las locations de nginx en el server HTTPS existente y recarga nginx. Con `ENABLE_FUNNEL=1` configura además Tailscale Funnel en `FUNNEL_PORT` (8443) publicando solo `/` y `/lilians`. No toca `/odon` ni `/pisos`.

### Primera instalación / actualización completa

```bash
sudo SERVER_URL="https://<equipo>.<tailnet>.ts.net:8443/lilians" \
     EXTRA_ORIGINS="https://<equipo>.<tailnet>.ts.net" \
     ENABLE_FUNNEL=1 FUNNEL_PORT=8443 \
     SEED_ADMIN_EMAIL="admin@lilians.es" \
     SEED_ADMIN_PASSWORD="UnaClaveLarga!" \
     bash deploy/setup.sh
```

- `SERVER_URL` debe ser la URL pública **con** `/lilians` y sin barra final. Si se omite, se detecta el nombre de Tailscale.
- `ENABLE_FUNNEL=1` configura Tailscale Funnel en `FUNNEL_PORT` (8443) para publicar solo `/` y `/lilians`.
- `EXTRA_ORIGINS` añade orígenes permitidos para CORS/CSRF de Payload (la URL privada sin puerto, 443, para poder usar el panel también desde Tailscale).
- `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` solo se usan la primera vez; el seed no borra contenido si ya hay páginas.
- Si no se indican, no se crea el administrador inicial (se puede crear después en `/admin`).

Valores que escribe en `/var/www/lilians/.env`:

- `DATABASE_URL`: usuario/clave/base del rol `lilians` (se genera si no se pasa `DB_PASS`).
- `DB_PUSH=false`: el esquema se gestiona con `npm run migrate`.
- `PAYLOAD_SECRET`: `openssl rand -hex 24` si no existe.
- `NEXT_PUBLIC_SERVER_URL`: URL pública con `/lilians` (incluye `:8443` cuando se publica con Funnel).
- `NEXT_PUBLIC_BASE_PATH=/lilians`: prefijo de la app (lo usan Next.js y los enlaces/fetch/medios).
- `PAYLOAD_EXTRA_ORIGINS`: orígenes adicionales para CORS/CSRF (por ejemplo, `https://<equipo>.<tailnet>.ts.net`).
- `PORT=3001` y `SMTP_*` / `EMAIL_AVISOS` para los avisos.

### Actualizar una instalación ya desplegada

Primero subir los cambios a GitHub (`git push origin main`) y después, en el servidor:

```bash
cd /home/picaderos/projects/lilians
git pull --ff-only
sudo bash deploy/setup.sh          # o bien: bash /var/www/lilians/deploy/deploy.sh
```

`deploy/deploy.sh` hace `git pull`, `npm ci`, migraciones, build, reinicio y comprobación HTTP. `setup.sh` además reinstala/actualiza la configuración de nginx y systemd. Después de actualizar el código del repo hay que ejecutar uno de los dos para recompilar la aplicación.

### Servicio y nginx

- La app escucha en `127.0.0.1:3001`; systemd la arranca con Node 24 (`/opt/lilians-node/bin/node node_modules/next/dist/bin/next start`).
- `deploy/nginx/lilians-locations.conf` se instala en `/etc/nginx/snippets/lilians-locations.conf` y se incluye en el server HTTPS existente (el de Tailscale). Sirve `/lilians/media/`, `/lilians/_next/static/`, `/lilians/fonts/` y pasa el resto a `127.0.0.1:3001` conservando el prefijo `/lilians`.
- nginx sirve además `/fonts/` en la raíz porque `fonts.css` referencia las fuentes con ruta absoluta `/fonts/...`.
- La raíz `/` del server HTTPS se cambia a `return 302 /lilians;`; `/odon` y `/pisos` no se modifican.
- Si el servidor no tuviera ya un server HTTPS, `setup.sh` instala `deploy/nginx/lilians.conf` como server block propio.
- Comprobación: `sudo nginx -t && sudo systemctl reload nginx` y `journalctl -u lilians -f`.
- `https://<equipo>.<tailnet>.ts.net/lilians` y `https://<equipo>.<tailnet>.ts.net/lilians/admin`.

### Publicación en Internet con Tailscale Funnel

Tailscale Funnel publica la aplicación en Internet sin que el visitante necesite Tailscale. La configuración actual usa el **puerto 8443** y solo dos handlers:

```bash
sudo tailscale funnel --bg --https=8443 --yes --set-path=/lilians http://127.0.0.1:3001/lilians
sudo tailscale funnel --bg --https=8443 --yes --set-path=/ http://127.0.0.1:3001/lilians
sudo tailscale funnel status
```

- URL pública: `https://<equipo>.<tailnet>.ts.net:8443/lilians`
- `/` en el puerto 8443 redirige/sirve la aplicación; `/lilians/...` sirve todas sus rutas, assets, API y admin.
- `tailscale funnel` quita el prefijo montado antes de reenviar, por eso el destino incluye `/lilians`.
- `/odon` y `/pisos` en el puerto 8443 devuelven 404: no se publican a Internet.
- Para desactivar la publicación pública: `sudo tailscale funnel --https=8443 off`.
- La URL privada de Tailscale por el puerto 443 sigue funcionando (nginx con el certificado de `/etc/ssl/tailscale/`), y `/odon` y `/pisos` siguen disponibles solo dentro de la tailnet.
- Funnel solo admite los puertos 443, 8443 y 10000, y la publicación es por puerto completo. Si se usara 443 se publicarían también `/odon`, `/pisos` y el resto de rutas del nginx compartido.
- El certificado TLS de la URL pública lo gestiona Tailscale en su borde; no hay que instalar ningún fichero para Funnel. Los ficheros de `/etc/ssl/tailscale/` son los del nginx privado del puerto 443.

### Certificados TLS de Tailscale y reparto de tráfico en nginx

El dominio público actual es `picaderos-akoya-p5206-f-c015.tailf47365.ts.net` y el TLS lo termina nginx con el certificado emitido por Tailscale:

- Certificado: `/etc/ssl/tailscale/picaderos-akoya-p5206-f-c015.tailf47365.ts.net.crt`
- Clave privada: `/etc/ssl/tailscale/picaderos-akoya-p5206-f-c015.tailf47365.ts.net.key` (permisos `600`, solo root)
- Notas de esa carpeta: `/etc/ssl/tailscale/readme.md`
- Renovación: se genera/renueva con `tailscale cert` para ese nombre y se recarga nginx (`sudo nginx -t && sudo systemctl reload nginx`).

El fichero de nginx que reparte el tráfico entre todas las aplicaciones es:

- `/etc/nginx/sites-available/wordpress-staging.conf`
- Enlazado como `/etc/nginx/sites-enabled/wordpress-staging.conf`
- Se carga desde `/etc/nginx/nginx.conf` mediante `include /etc/nginx/sites-enabled/*;`

Dentro de ese fichero:

- El `server` de `443 ssl http2` es el que atiende el dominio de Tailscale y usa los certificados de `/etc/ssl/tailscale/`.
- `include /etc/nginx/snippets/room-rental-locations.conf;` → `/pisos` a `127.0.0.1:3005`.
- `include /etc/nginx/snippets/lilians-locations.conf;` → `/lilians` a `127.0.0.1:3001` y estáticos de esta app.
- `location /odon/` → WordPress con PHP-FPM.
- `location = / { return 302 /lilians; }` → la aplicación por defecto es esta.
- El `server` del puerto `80` redirige todo a `https://$host$request_uri`.

Las copias de seguridad de esa configuración que hace `setup.sh` quedan en `/var/backups/lilians-nginx/`. El sitio `/etc/nginx/sites-enabled/default` (puerto 80, `default_server`, `/var/www/html`) no interviene en el tráfico de este dominio.

### Copias de seguridad

```bash
sudo bash deploy/backup.sh  # volcado de Postgres + imágenes en /var/backups/lilians
```

Programa la copia con cron, por ejemplo `30 3 * * * root /var/www/lilians/deploy/backup.sh`.

## Correo

Los avisos (nuevos pedidos, registros de profesionales y correos del panel) salen por SMTP con las variables `SMTP_*`. Sin `SMTP_HOST` la web funciona igualmente, pero sin avisos.

## Migración desde la web original

Los scripts de `scripts/extract/` documentan cómo se obtuvo el contenido (HTML, textos legales, imágenes, fuentes y catálogo de la tienda) y generan `src/seed/*.json` y `seed-assets/`. No son necesarios para el funcionamiento diario.
