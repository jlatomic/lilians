import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_menu_tipo" AS ENUM('pagina', 'categoria', 'categorias', 'url');
  CREATE TYPE "public"."enum_paginas_blocks_hero_estilo" AS ENUM('centrado', 'tarjeta', 'banda');
  CREATE TYPE "public"."enum_paginas_blocks_titulo_nivel" AS ENUM('h1', 'h2', 'h3');
  CREATE TYPE "public"."enum_paginas_blocks_titulo_fuente" AS ENUM('sans', 'serif');
  CREATE TYPE "public"."enum_paginas_blocks_dos_columnas_fuente" AS ENUM('sans', 'serif');
  CREATE TYPE "public"."enum_paginas_blocks_galeria_por_vista" AS ENUM('2', '3', '4');
  CREATE TYPE "public"."enum_paginas_blocks_formulario_tipo" AS ENUM('profesionales', 'promocion');
  CREATE TYPE "public"."enum_pedidos_estado" AS ENUM('nuevo', 'contactado', 'completado', 'cancelado');
  CREATE TYPE "public"."enum_registros_profesionales_origen" AS ENUM('profesionales', 'promocion');
  CREATE TABLE "menu" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"etiqueta" varchar NOT NULL,
  	"tipo" "enum_menu_tipo" DEFAULT 'pagina' NOT NULL,
  	"pagina_id" integer,
  	"categoria_id" integer,
  	"url" varchar,
  	"padre_id" integer,
  	"orden" numeric DEFAULT 0,
  	"visible" boolean DEFAULT true,
  	"nueva_pestana" boolean,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "paginas_blocks_hero" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"texto" varchar NOT NULL,
  	"entradilla" varchar,
  	"curva_inferior" boolean,
  	"estilo" "enum_paginas_blocks_hero_estilo" DEFAULT 'centrado' NOT NULL,
  	"block_name" varchar
  );
  
  CREATE TABLE "paginas_blocks_titulo" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"texto" varchar NOT NULL,
  	"nivel" "enum_paginas_blocks_titulo_nivel" DEFAULT 'h2' NOT NULL,
  	"fuente" "enum_paginas_blocks_titulo_fuente" DEFAULT 'sans',
  	"ancla" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "paginas_blocks_texto" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"contenido" jsonb,
  	"block_name" varchar
  );
  
  CREATE TABLE "paginas_blocks_dos_columnas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"alt" varchar,
  	"titulo" varchar,
  	"fuente" "enum_paginas_blocks_dos_columnas_fuente" DEFAULT 'sans',
  	"contenido" jsonb,
  	"fondo" varchar DEFAULT '#e9e3dd',
  	"block_name" varchar
  );
  
  CREATE TABLE "paginas_blocks_galeria_imagenes" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"pie" varchar,
  	"alt" varchar
  );
  
  CREATE TABLE "paginas_blocks_galeria" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"por_vista" "enum_paginas_blocks_galeria_por_vista" DEFAULT '3',
  	"block_name" varchar
  );
  
  CREATE TABLE "paginas_blocks_imagen" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"alt" varchar,
  	"enlace" varchar,
  	"nueva_pestana" boolean,
  	"block_name" varchar
  );
  
  CREATE TABLE "paginas_blocks_formulario" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"_path" text NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"tipo" "enum_paginas_blocks_formulario_tipo" DEFAULT 'profesionales' NOT NULL,
  	"titulo_lateral" varchar,
  	"texto_lateral" jsonb,
  	"texto_legal" varchar,
  	"block_name" varchar
  );
  
  CREATE TABLE "paginas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar NOT NULL,
  	"slug" varchar,
  	"publicada" boolean DEFAULT true,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"alt" varchar NOT NULL,
  	"titulo" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumb_url" varchar,
  	"sizes_thumb_width" numeric,
  	"sizes_thumb_height" numeric,
  	"sizes_thumb_mime_type" varchar,
  	"sizes_thumb_filesize" numeric,
  	"sizes_thumb_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_slider_url" varchar,
  	"sizes_slider_width" numeric,
  	"sizes_slider_height" numeric,
  	"sizes_slider_mime_type" varchar,
  	"sizes_slider_filesize" numeric,
  	"sizes_slider_filename" varchar,
  	"sizes_gallery_url" varchar,
  	"sizes_gallery_width" numeric,
  	"sizes_gallery_height" numeric,
  	"sizes_gallery_mime_type" varchar,
  	"sizes_gallery_filesize" numeric,
  	"sizes_gallery_filename" varchar,
  	"sizes_large_url" varchar,
  	"sizes_large_width" numeric,
  	"sizes_large_height" numeric,
  	"sizes_large_mime_type" varchar,
  	"sizes_large_filesize" numeric,
  	"sizes_large_filename" varchar
  );
  
  CREATE TABLE "categorias" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"slug" varchar,
  	"id_externo" numeric,
  	"descripcion" jsonb,
  	"padre_id" integer,
  	"imagen_id" integer,
  	"orden" numeric DEFAULT 0,
  	"publicada" boolean DEFAULT true,
  	"mostrar_en_menu" boolean DEFAULT true,
  	"es_ofertas" boolean,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "productos_galeria" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer,
  	"alt" varchar
  );
  
  CREATE TABLE "productos_opciones_valores" (
  	"_order" integer NOT NULL,
  	"_parent_id" varchar NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"modificador" numeric
  );
  
  CREATE TABLE "productos_opciones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL
  );
  
  CREATE TABLE "productos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar NOT NULL,
  	"slug" varchar,
  	"id_externo" numeric,
  	"sku" varchar,
  	"descripcion" jsonb,
  	"imagen_principal_id" integer,
  	"precio" numeric NOT NULL,
  	"precio_oferta" numeric,
  	"control_stock" boolean,
  	"stock" numeric DEFAULT 0,
  	"publicado" boolean DEFAULT true,
  	"destacado" boolean,
  	"orden" numeric DEFAULT 0,
  	"seo_title" varchar,
  	"seo_description" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "productos_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"categorias_id" integer
  );
  
  CREATE TABLE "pedidos_articulos" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"producto_id" integer,
  	"nombre" varchar NOT NULL,
  	"detalle" varchar,
  	"cantidad" numeric NOT NULL,
  	"precio" numeric NOT NULL
  );
  
  CREATE TABLE "pedidos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"numero" varchar,
  	"nombre" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"telefono" varchar,
  	"direccion_calle" varchar,
  	"direccion_codigo_postal" varchar,
  	"direccion_poblacion" varchar,
  	"direccion_provincia" varchar,
  	"direccion_pais" varchar DEFAULT 'España',
  	"comentarios" varchar,
  	"total" numeric NOT NULL,
  	"estado" "enum_pedidos_estado" DEFAULT 'nuevo' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "registros_profesionales" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre_negocio" varchar NOT NULL,
  	"cif_nif" varchar NOT NULL,
  	"sector" varchar NOT NULL,
  	"persona_contacto" varchar NOT NULL,
  	"telefono" varchar NOT NULL,
  	"email" varchar NOT NULL,
  	"direccion" varchar,
  	"codigo_postal" varchar,
  	"poblacion" varchar,
  	"provincia" varchar,
  	"pais" varchar,
  	"consentimiento" boolean DEFAULT false NOT NULL,
  	"origen" "enum_registros_profesionales_origen" DEFAULT 'profesionales' NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "users_sessions" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"created_at" timestamp(3) with time zone,
  	"expires_at" timestamp(3) with time zone NOT NULL
  );
  
  CREATE TABLE "users" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"email" varchar NOT NULL,
  	"reset_password_token" varchar,
  	"reset_password_expiration" timestamp(3) with time zone,
  	"salt" varchar,
  	"hash" varchar,
  	"reset_password_requested_at" timestamp(3) with time zone,
  	"login_attempts" numeric DEFAULT 0,
  	"lock_until" timestamp(3) with time zone
  );
  
  CREATE TABLE "payload_kv" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar NOT NULL,
  	"data" jsonb NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"global_slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_locked_documents_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"menu_id" integer,
  	"paginas_id" integer,
  	"media_id" integer,
  	"categorias_id" integer,
  	"productos_id" integer,
  	"pedidos_id" integer,
  	"registros_profesionales_id" integer,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_preferences" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"key" varchar,
  	"value" jsonb,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "payload_preferences_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"users_id" integer
  );
  
  CREATE TABLE "payload_migrations" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"name" varchar,
  	"batch" numeric,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "inicio_galeria" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"alt" varchar,
  	"enlace" varchar
  );
  
  CREATE TABLE "inicio_tarjetas" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"image_id" integer NOT NULL,
  	"titulo" varchar NOT NULL,
  	"enlace" varchar NOT NULL,
  	"alt" varchar
  );
  
  CREATE TABLE "inicio" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titular" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "ajustes_servicios" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"identificador" varchar NOT NULL,
  	"nombre" varchar NOT NULL,
  	"descripcion" varchar
  );
  
  CREATE TABLE "ajustes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre_sitio" varchar DEFAULT 'Lilian''s Artesanía' NOT NULL,
  	"logotipo_id" integer,
  	"descripcion_seo" varchar,
  	"email" varchar,
  	"whatsapp" varchar,
  	"direccion_calle" varchar,
  	"direccion_codigo_postal" varchar,
  	"direccion_poblacion" varchar,
  	"direccion_provincia" varchar,
  	"direccion_pais" varchar DEFAULT 'España',
  	"horario" varchar,
  	"latitud" numeric,
  	"longitud" numeric,
  	"email_pedidos" varchar,
  	"pie_texto1" varchar,
  	"pie_texto2" varchar,
  	"mostrar_cuenta" boolean,
  	"url_cuenta" varchar,
  	"mostrar_buscador" boolean DEFAULT true,
  	"titulo_tienda" varchar DEFAULT 'Tienda',
  	"imagen_tienda_id" integer,
  	"texto_bienvenida" jsonb,
  	"mostrar_banner_cookies" boolean DEFAULT true,
  	"texto_banner_cookies" varchar,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "menu" ADD CONSTRAINT "menu_pagina_id_paginas_id_fk" FOREIGN KEY ("pagina_id") REFERENCES "public"."paginas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "menu" ADD CONSTRAINT "menu_categoria_id_categorias_id_fk" FOREIGN KEY ("categoria_id") REFERENCES "public"."categorias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "menu" ADD CONSTRAINT "menu_padre_id_menu_id_fk" FOREIGN KEY ("padre_id") REFERENCES "public"."menu"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "paginas_blocks_hero" ADD CONSTRAINT "paginas_blocks_hero_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "paginas_blocks_hero" ADD CONSTRAINT "paginas_blocks_hero_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."paginas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "paginas_blocks_titulo" ADD CONSTRAINT "paginas_blocks_titulo_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."paginas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "paginas_blocks_texto" ADD CONSTRAINT "paginas_blocks_texto_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."paginas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "paginas_blocks_dos_columnas" ADD CONSTRAINT "paginas_blocks_dos_columnas_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "paginas_blocks_dos_columnas" ADD CONSTRAINT "paginas_blocks_dos_columnas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."paginas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "paginas_blocks_galeria_imagenes" ADD CONSTRAINT "paginas_blocks_galeria_imagenes_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "paginas_blocks_galeria_imagenes" ADD CONSTRAINT "paginas_blocks_galeria_imagenes_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."paginas_blocks_galeria"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "paginas_blocks_galeria" ADD CONSTRAINT "paginas_blocks_galeria_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."paginas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "paginas_blocks_imagen" ADD CONSTRAINT "paginas_blocks_imagen_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "paginas_blocks_imagen" ADD CONSTRAINT "paginas_blocks_imagen_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."paginas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "paginas_blocks_formulario" ADD CONSTRAINT "paginas_blocks_formulario_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."paginas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "categorias" ADD CONSTRAINT "categorias_padre_id_categorias_id_fk" FOREIGN KEY ("padre_id") REFERENCES "public"."categorias"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "categorias" ADD CONSTRAINT "categorias_imagen_id_media_id_fk" FOREIGN KEY ("imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "productos_galeria" ADD CONSTRAINT "productos_galeria_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "productos_galeria" ADD CONSTRAINT "productos_galeria_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."productos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "productos_opciones_valores" ADD CONSTRAINT "productos_opciones_valores_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."productos_opciones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "productos_opciones" ADD CONSTRAINT "productos_opciones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."productos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "productos" ADD CONSTRAINT "productos_imagen_principal_id_media_id_fk" FOREIGN KEY ("imagen_principal_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "productos_rels" ADD CONSTRAINT "productos_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."productos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "productos_rels" ADD CONSTRAINT "productos_rels_categorias_fk" FOREIGN KEY ("categorias_id") REFERENCES "public"."categorias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "pedidos_articulos" ADD CONSTRAINT "pedidos_articulos_producto_id_productos_id_fk" FOREIGN KEY ("producto_id") REFERENCES "public"."productos"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "pedidos_articulos" ADD CONSTRAINT "pedidos_articulos_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."pedidos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "users_sessions" ADD CONSTRAINT "users_sessions_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_locked_documents"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_menu_fk" FOREIGN KEY ("menu_id") REFERENCES "public"."menu"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_paginas_fk" FOREIGN KEY ("paginas_id") REFERENCES "public"."paginas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_categorias_fk" FOREIGN KEY ("categorias_id") REFERENCES "public"."categorias"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_productos_fk" FOREIGN KEY ("productos_id") REFERENCES "public"."productos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_pedidos_fk" FOREIGN KEY ("pedidos_id") REFERENCES "public"."pedidos"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_registros_profesionales_fk" FOREIGN KEY ("registros_profesionales_id") REFERENCES "public"."registros_profesionales"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."payload_preferences"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_users_fk" FOREIGN KEY ("users_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "inicio_galeria" ADD CONSTRAINT "inicio_galeria_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "inicio_galeria" ADD CONSTRAINT "inicio_galeria_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."inicio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "inicio_tarjetas" ADD CONSTRAINT "inicio_tarjetas_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "inicio_tarjetas" ADD CONSTRAINT "inicio_tarjetas_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."inicio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ajustes_servicios" ADD CONSTRAINT "ajustes_servicios_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."ajustes"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "ajustes" ADD CONSTRAINT "ajustes_logotipo_id_media_id_fk" FOREIGN KEY ("logotipo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "ajustes" ADD CONSTRAINT "ajustes_imagen_tienda_id_media_id_fk" FOREIGN KEY ("imagen_tienda_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "menu_pagina_idx" ON "menu" USING btree ("pagina_id");
  CREATE INDEX "menu_categoria_idx" ON "menu" USING btree ("categoria_id");
  CREATE INDEX "menu_padre_idx" ON "menu" USING btree ("padre_id");
  CREATE INDEX "menu_updated_at_idx" ON "menu" USING btree ("updated_at");
  CREATE INDEX "menu_created_at_idx" ON "menu" USING btree ("created_at");
  CREATE INDEX "paginas_blocks_hero_order_idx" ON "paginas_blocks_hero" USING btree ("_order");
  CREATE INDEX "paginas_blocks_hero_parent_id_idx" ON "paginas_blocks_hero" USING btree ("_parent_id");
  CREATE INDEX "paginas_blocks_hero_path_idx" ON "paginas_blocks_hero" USING btree ("_path");
  CREATE INDEX "paginas_blocks_hero_image_idx" ON "paginas_blocks_hero" USING btree ("image_id");
  CREATE INDEX "paginas_blocks_titulo_order_idx" ON "paginas_blocks_titulo" USING btree ("_order");
  CREATE INDEX "paginas_blocks_titulo_parent_id_idx" ON "paginas_blocks_titulo" USING btree ("_parent_id");
  CREATE INDEX "paginas_blocks_titulo_path_idx" ON "paginas_blocks_titulo" USING btree ("_path");
  CREATE INDEX "paginas_blocks_texto_order_idx" ON "paginas_blocks_texto" USING btree ("_order");
  CREATE INDEX "paginas_blocks_texto_parent_id_idx" ON "paginas_blocks_texto" USING btree ("_parent_id");
  CREATE INDEX "paginas_blocks_texto_path_idx" ON "paginas_blocks_texto" USING btree ("_path");
  CREATE INDEX "paginas_blocks_dos_columnas_order_idx" ON "paginas_blocks_dos_columnas" USING btree ("_order");
  CREATE INDEX "paginas_blocks_dos_columnas_parent_id_idx" ON "paginas_blocks_dos_columnas" USING btree ("_parent_id");
  CREATE INDEX "paginas_blocks_dos_columnas_path_idx" ON "paginas_blocks_dos_columnas" USING btree ("_path");
  CREATE INDEX "paginas_blocks_dos_columnas_image_idx" ON "paginas_blocks_dos_columnas" USING btree ("image_id");
  CREATE INDEX "paginas_blocks_galeria_imagenes_order_idx" ON "paginas_blocks_galeria_imagenes" USING btree ("_order");
  CREATE INDEX "paginas_blocks_galeria_imagenes_parent_id_idx" ON "paginas_blocks_galeria_imagenes" USING btree ("_parent_id");
  CREATE INDEX "paginas_blocks_galeria_imagenes_image_idx" ON "paginas_blocks_galeria_imagenes" USING btree ("image_id");
  CREATE INDEX "paginas_blocks_galeria_order_idx" ON "paginas_blocks_galeria" USING btree ("_order");
  CREATE INDEX "paginas_blocks_galeria_parent_id_idx" ON "paginas_blocks_galeria" USING btree ("_parent_id");
  CREATE INDEX "paginas_blocks_galeria_path_idx" ON "paginas_blocks_galeria" USING btree ("_path");
  CREATE INDEX "paginas_blocks_imagen_order_idx" ON "paginas_blocks_imagen" USING btree ("_order");
  CREATE INDEX "paginas_blocks_imagen_parent_id_idx" ON "paginas_blocks_imagen" USING btree ("_parent_id");
  CREATE INDEX "paginas_blocks_imagen_path_idx" ON "paginas_blocks_imagen" USING btree ("_path");
  CREATE INDEX "paginas_blocks_imagen_image_idx" ON "paginas_blocks_imagen" USING btree ("image_id");
  CREATE INDEX "paginas_blocks_formulario_order_idx" ON "paginas_blocks_formulario" USING btree ("_order");
  CREATE INDEX "paginas_blocks_formulario_parent_id_idx" ON "paginas_blocks_formulario" USING btree ("_parent_id");
  CREATE INDEX "paginas_blocks_formulario_path_idx" ON "paginas_blocks_formulario" USING btree ("_path");
  CREATE UNIQUE INDEX "paginas_slug_idx" ON "paginas" USING btree ("slug");
  CREATE INDEX "paginas_updated_at_idx" ON "paginas" USING btree ("updated_at");
  CREATE INDEX "paginas_created_at_idx" ON "paginas" USING btree ("created_at");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumb_sizes_thumb_filename_idx" ON "media" USING btree ("sizes_thumb_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_slider_sizes_slider_filename_idx" ON "media" USING btree ("sizes_slider_filename");
  CREATE INDEX "media_sizes_gallery_sizes_gallery_filename_idx" ON "media" USING btree ("sizes_gallery_filename");
  CREATE INDEX "media_sizes_large_sizes_large_filename_idx" ON "media" USING btree ("sizes_large_filename");
  CREATE INDEX "categorias_slug_idx" ON "categorias" USING btree ("slug");
  CREATE INDEX "categorias_id_externo_idx" ON "categorias" USING btree ("id_externo");
  CREATE INDEX "categorias_padre_idx" ON "categorias" USING btree ("padre_id");
  CREATE INDEX "categorias_imagen_idx" ON "categorias" USING btree ("imagen_id");
  CREATE INDEX "categorias_updated_at_idx" ON "categorias" USING btree ("updated_at");
  CREATE INDEX "categorias_created_at_idx" ON "categorias" USING btree ("created_at");
  CREATE INDEX "productos_galeria_order_idx" ON "productos_galeria" USING btree ("_order");
  CREATE INDEX "productos_galeria_parent_id_idx" ON "productos_galeria" USING btree ("_parent_id");
  CREATE INDEX "productos_galeria_image_idx" ON "productos_galeria" USING btree ("image_id");
  CREATE INDEX "productos_opciones_valores_order_idx" ON "productos_opciones_valores" USING btree ("_order");
  CREATE INDEX "productos_opciones_valores_parent_id_idx" ON "productos_opciones_valores" USING btree ("_parent_id");
  CREATE INDEX "productos_opciones_order_idx" ON "productos_opciones" USING btree ("_order");
  CREATE INDEX "productos_opciones_parent_id_idx" ON "productos_opciones" USING btree ("_parent_id");
  CREATE INDEX "productos_slug_idx" ON "productos" USING btree ("slug");
  CREATE INDEX "productos_id_externo_idx" ON "productos" USING btree ("id_externo");
  CREATE INDEX "productos_imagen_principal_idx" ON "productos" USING btree ("imagen_principal_id");
  CREATE INDEX "productos_updated_at_idx" ON "productos" USING btree ("updated_at");
  CREATE INDEX "productos_created_at_idx" ON "productos" USING btree ("created_at");
  CREATE INDEX "productos_rels_order_idx" ON "productos_rels" USING btree ("order");
  CREATE INDEX "productos_rels_parent_idx" ON "productos_rels" USING btree ("parent_id");
  CREATE INDEX "productos_rels_path_idx" ON "productos_rels" USING btree ("path");
  CREATE INDEX "productos_rels_categorias_id_idx" ON "productos_rels" USING btree ("categorias_id");
  CREATE INDEX "pedidos_articulos_order_idx" ON "pedidos_articulos" USING btree ("_order");
  CREATE INDEX "pedidos_articulos_parent_id_idx" ON "pedidos_articulos" USING btree ("_parent_id");
  CREATE INDEX "pedidos_articulos_producto_idx" ON "pedidos_articulos" USING btree ("producto_id");
  CREATE UNIQUE INDEX "pedidos_numero_idx" ON "pedidos" USING btree ("numero");
  CREATE INDEX "pedidos_updated_at_idx" ON "pedidos" USING btree ("updated_at");
  CREATE INDEX "pedidos_created_at_idx" ON "pedidos" USING btree ("created_at");
  CREATE INDEX "registros_profesionales_updated_at_idx" ON "registros_profesionales" USING btree ("updated_at");
  CREATE INDEX "registros_profesionales_created_at_idx" ON "registros_profesionales" USING btree ("created_at");
  CREATE INDEX "users_sessions_order_idx" ON "users_sessions" USING btree ("_order");
  CREATE INDEX "users_sessions_parent_id_idx" ON "users_sessions" USING btree ("_parent_id");
  CREATE INDEX "users_updated_at_idx" ON "users" USING btree ("updated_at");
  CREATE INDEX "users_created_at_idx" ON "users" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_email_idx" ON "users" USING btree ("email");
  CREATE UNIQUE INDEX "payload_kv_key_idx" ON "payload_kv" USING btree ("key");
  CREATE INDEX "payload_locked_documents_global_slug_idx" ON "payload_locked_documents" USING btree ("global_slug");
  CREATE INDEX "payload_locked_documents_updated_at_idx" ON "payload_locked_documents" USING btree ("updated_at");
  CREATE INDEX "payload_locked_documents_created_at_idx" ON "payload_locked_documents" USING btree ("created_at");
  CREATE INDEX "payload_locked_documents_rels_order_idx" ON "payload_locked_documents_rels" USING btree ("order");
  CREATE INDEX "payload_locked_documents_rels_parent_idx" ON "payload_locked_documents_rels" USING btree ("parent_id");
  CREATE INDEX "payload_locked_documents_rels_path_idx" ON "payload_locked_documents_rels" USING btree ("path");
  CREATE INDEX "payload_locked_documents_rels_menu_id_idx" ON "payload_locked_documents_rels" USING btree ("menu_id");
  CREATE INDEX "payload_locked_documents_rels_paginas_id_idx" ON "payload_locked_documents_rels" USING btree ("paginas_id");
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_categorias_id_idx" ON "payload_locked_documents_rels" USING btree ("categorias_id");
  CREATE INDEX "payload_locked_documents_rels_productos_id_idx" ON "payload_locked_documents_rels" USING btree ("productos_id");
  CREATE INDEX "payload_locked_documents_rels_pedidos_id_idx" ON "payload_locked_documents_rels" USING btree ("pedidos_id");
  CREATE INDEX "payload_locked_documents_rels_registros_profesionales_id_idx" ON "payload_locked_documents_rels" USING btree ("registros_profesionales_id");
  CREATE INDEX "payload_locked_documents_rels_users_id_idx" ON "payload_locked_documents_rels" USING btree ("users_id");
  CREATE INDEX "payload_preferences_key_idx" ON "payload_preferences" USING btree ("key");
  CREATE INDEX "payload_preferences_updated_at_idx" ON "payload_preferences" USING btree ("updated_at");
  CREATE INDEX "payload_preferences_created_at_idx" ON "payload_preferences" USING btree ("created_at");
  CREATE INDEX "payload_preferences_rels_order_idx" ON "payload_preferences_rels" USING btree ("order");
  CREATE INDEX "payload_preferences_rels_parent_idx" ON "payload_preferences_rels" USING btree ("parent_id");
  CREATE INDEX "payload_preferences_rels_path_idx" ON "payload_preferences_rels" USING btree ("path");
  CREATE INDEX "payload_preferences_rels_users_id_idx" ON "payload_preferences_rels" USING btree ("users_id");
  CREATE INDEX "payload_migrations_updated_at_idx" ON "payload_migrations" USING btree ("updated_at");
  CREATE INDEX "payload_migrations_created_at_idx" ON "payload_migrations" USING btree ("created_at");
  CREATE INDEX "inicio_galeria_order_idx" ON "inicio_galeria" USING btree ("_order");
  CREATE INDEX "inicio_galeria_parent_id_idx" ON "inicio_galeria" USING btree ("_parent_id");
  CREATE INDEX "inicio_galeria_image_idx" ON "inicio_galeria" USING btree ("image_id");
  CREATE INDEX "inicio_tarjetas_order_idx" ON "inicio_tarjetas" USING btree ("_order");
  CREATE INDEX "inicio_tarjetas_parent_id_idx" ON "inicio_tarjetas" USING btree ("_parent_id");
  CREATE INDEX "inicio_tarjetas_image_idx" ON "inicio_tarjetas" USING btree ("image_id");
  CREATE INDEX "ajustes_servicios_order_idx" ON "ajustes_servicios" USING btree ("_order");
  CREATE INDEX "ajustes_servicios_parent_id_idx" ON "ajustes_servicios" USING btree ("_parent_id");
  CREATE INDEX "ajustes_logotipo_idx" ON "ajustes" USING btree ("logotipo_id");
  CREATE INDEX "ajustes_imagen_tienda_idx" ON "ajustes" USING btree ("imagen_tienda_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP TABLE "menu" CASCADE;
  DROP TABLE "paginas_blocks_hero" CASCADE;
  DROP TABLE "paginas_blocks_titulo" CASCADE;
  DROP TABLE "paginas_blocks_texto" CASCADE;
  DROP TABLE "paginas_blocks_dos_columnas" CASCADE;
  DROP TABLE "paginas_blocks_galeria_imagenes" CASCADE;
  DROP TABLE "paginas_blocks_galeria" CASCADE;
  DROP TABLE "paginas_blocks_imagen" CASCADE;
  DROP TABLE "paginas_blocks_formulario" CASCADE;
  DROP TABLE "paginas" CASCADE;
  DROP TABLE "media" CASCADE;
  DROP TABLE "categorias" CASCADE;
  DROP TABLE "productos_galeria" CASCADE;
  DROP TABLE "productos_opciones_valores" CASCADE;
  DROP TABLE "productos_opciones" CASCADE;
  DROP TABLE "productos" CASCADE;
  DROP TABLE "productos_rels" CASCADE;
  DROP TABLE "pedidos_articulos" CASCADE;
  DROP TABLE "pedidos" CASCADE;
  DROP TABLE "registros_profesionales" CASCADE;
  DROP TABLE "users_sessions" CASCADE;
  DROP TABLE "users" CASCADE;
  DROP TABLE "payload_kv" CASCADE;
  DROP TABLE "payload_locked_documents" CASCADE;
  DROP TABLE "payload_locked_documents_rels" CASCADE;
  DROP TABLE "payload_preferences" CASCADE;
  DROP TABLE "payload_preferences_rels" CASCADE;
  DROP TABLE "payload_migrations" CASCADE;
  DROP TABLE "inicio_galeria" CASCADE;
  DROP TABLE "inicio_tarjetas" CASCADE;
  DROP TABLE "inicio" CASCADE;
  DROP TABLE "ajustes_servicios" CASCADE;
  DROP TABLE "ajustes" CASCADE;
  DROP TYPE "public"."enum_menu_tipo";
  DROP TYPE "public"."enum_paginas_blocks_hero_estilo";
  DROP TYPE "public"."enum_paginas_blocks_titulo_nivel";
  DROP TYPE "public"."enum_paginas_blocks_titulo_fuente";
  DROP TYPE "public"."enum_paginas_blocks_dos_columnas_fuente";
  DROP TYPE "public"."enum_paginas_blocks_galeria_por_vista";
  DROP TYPE "public"."enum_paginas_blocks_formulario_tipo";
  DROP TYPE "public"."enum_pedidos_estado";
  DROP TYPE "public"."enum_registros_profesionales_origen";`)
}
