import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import config from '@payload-config'
import { getPayload, type Payload } from 'payload'
import type { Config } from '@/payload-types'
import { htmlToLexical } from './htmlToLexical'

type MediaDoc = { id: number }

type PageBlocks = NonNullable<Config['collections']['paginas']['bloques']>

type Block = Record<string, unknown> & { blockType: string; file?: string; html?: string }

type PageSeed = {
  slug: string
  titulo: string
  seoTitle?: string
  seoDescription?: string
  bloques: Block[]
}

type ProductSeed = {
  idExterno: number
  nombre: string
  slug: string
  sku?: string
  descripcion: string
  precio: number
  precioOferta: number | null
  controlStock: boolean
  stock: number
  destacado: boolean
  orden: number
  categorias: string[]
  opciones: { nombre: string; valores: { nombre: string; modificador: number }[] }[]
  imagenes: { file: string; alt: string }[]
  seoTitle?: string
  seoDescription?: string
}

const SEED_DIR = fileURLToPath(new URL('./', import.meta.url))
const ROOT = path.resolve(SEED_DIR, '../..')
const STATIC_IMAGES = path.resolve(process.env.SEED_STATIC_DIR ?? path.join(ROOT, 'seed-assets/img'))
const SHOP_IMAGES = path.resolve(process.env.SEED_IMAGES_DIR ?? path.join(ROOT, 'seed-assets/shop'))

const read = (file: string) => JSON.parse(readFileSync(path.join(SEED_DIR, file), 'utf8'))

const content = read('content.json') as {
  ajustes: Record<string, unknown>
  inicio: { titular: string; galeria: { file: string; alt: string }[]; tarjetas: { file: string; titulo: string; enlace: string; alt: string }[] }
  paginas: PageSeed[]
  menu: { etiqueta: string; tipo: string; url?: string; pagina?: string; orden: number; padre?: string }[]
}

const catalog = read('catalog.json') as {
  categories: {
    idExterno: number
    nombre: string
    slug: string
    descripcion: string
    seoTitle?: string
    seoDescription?: string
    imagen: string | null
    padre: number | null
    esOfertas: boolean
    orden?: number
  }[]
  products: ProductSeed[]
}

const upload = async (payload: Payload, filePath: string, alt: string): Promise<MediaDoc | null> => {
  if (!existsSync(filePath)) {
    payload.logger.warn(`[seed] Falta la imagen ${filePath}`)
    return null
  }
  return payload.create({ collection: 'media', data: { alt }, filePath })
}

const uploadStatic = (payload: Payload, file: string, alt: string) => upload(payload, path.join(STATIC_IMAGES, file), alt)
const uploadShop = (payload: Payload, file: string, alt: string) => upload(payload, path.join(SHOP_IMAGES, file), alt)

const wipe = async (payload: Payload, collection: 'menu' | 'paginas' | 'productos' | 'categorias' | 'media') => {
  const { docs } = await payload.find({ collection, limit: 1000, depth: 0 })
  for (const doc of docs) {
    await payload.delete({ collection, id: doc.id })
  }
}

const resolveBlocks = async (payload: Payload, bloques: Block[]) => {
  const resolved: Record<string, unknown>[] = []
  for (const block of bloques) {
    switch (block.blockType) {
      case 'hero': {
        const file = String(block.file ?? block.image ?? '')
        const image = file ? await uploadStatic(payload, file, String(block.texto)) : null
        resolved.push({
          blockType: 'hero',
          texto: block.texto,
          entradilla: block.entradilla,
          estilo: block.estilo,
          curvaInferior: Boolean(block.curvaInferior),
          image: image?.id ?? null,
        })
        break
      }
      case 'titulo':
        resolved.push({ blockType: 'titulo', texto: block.texto, nivel: block.nivel ?? 'h2', fuente: block.fuente ?? 'sans' })
        break
      case 'texto':
        resolved.push({ blockType: 'texto', contenido: htmlToLexical(String(block.html ?? '')) })
        break
      case 'dosColumnas': {
        const file = String(block.file ?? block.image ?? '')
        const image = file ? await uploadStatic(payload, file, String(block.alt ?? block.titulo)) : null
        resolved.push({
          blockType: 'dosColumnas',
          image: image?.id ?? null,
          alt: block.alt,
          titulo: block.titulo,
          fuente: block.fuente ?? 'sans',
          contenido: htmlToLexical(String(block.html ?? '')),
          fondo: block.fondo,
        })
        break
      }
      case 'galeria': {
        const imagenes = []
        for (const item of (block.imagenes as { file: string; pie?: string; alt?: string }[]) ?? []) {
          const image = await uploadStatic(payload, item.file, item.alt || item.pie || 'Galería')
          imagenes.push({ image: image?.id ?? null, pie: item.pie, alt: item.alt })
        }
        resolved.push({ blockType: 'galeria', porVista: block.porVista ?? '3', imagenes })
        break
      }
      case 'imagen': {
        const image = await uploadStatic(payload, String(block.file), String(block.alt ?? ''))
        resolved.push({ blockType: 'imagen', image: image?.id ?? null, alt: block.alt, enlace: block.enlace })
        break
      }
      case 'formulario':
        resolved.push({ blockType: 'formulario', tipo: block.tipo, tituloLateral: block.tituloLateral })
        break
      default:
        resolved.push(block)
    }
  }
  return resolved
}

export const seed = async (): Promise<void> => {
  const payload = await getPayload({ config })
  const { docs: existing } = await payload.find({ collection: 'paginas', limit: 1, depth: 0 })
  if (existing.length && process.env.SEED_FORCE !== 'true') {
    payload.logger.info('[seed] Ya existen páginas. Usa SEED_FORCE=true para volver a importar el contenido inicial.')
    return
  }
  if (existing.length) {
    payload.logger.info('[seed] Borrando el contenido anterior…')
    await payload.updateGlobal({ slug: 'inicio', data: { galeria: [], tarjetas: [] } })
    await payload.updateGlobal({ slug: 'ajustes', data: { logotipo: null, imagenTienda: null } })
    for (const collection of ['menu', 'paginas', 'productos', 'categorias', 'media'] as const) {
      await wipe(payload, collection)
    }
  }

  // ---------- Usuario administrador ----------
  const { docs: users } = await payload.find({ collection: 'users', limit: 1, depth: 0 })
  if (!users.length) {
    const email = process.env.SEED_ADMIN_EMAIL
    const password = process.env.SEED_ADMIN_PASSWORD
    if (!email || !password) {
      payload.logger.warn(
        '[seed] No se creó el usuario administrador: define SEED_ADMIN_EMAIL y SEED_ADMIN_PASSWORD y crea la cuenta en /admin.',
      )
    } else {
      await payload.create({ collection: 'users', data: { email, password } })
      payload.logger.info(`[seed] Usuario administrador creado: ${email}`)
    }
  }

  // ---------- Ajustes e inicio ----------
  const ajustes = content.ajustes as Record<string, unknown>
  const logo = ajustes.logotipo ? await uploadStatic(payload, String(ajustes.logotipo), 'Lilians Artesanía') : null
  const imagenTienda = ajustes.imagenTienda
    ? await uploadStatic(payload, String(ajustes.imagenTienda), 'Tienda')
    : null
  await payload.updateGlobal({
    slug: 'ajustes',
    data: {
      ...ajustes,
      logotipo: logo?.id ?? null,
      imagenTienda: imagenTienda?.id ?? null,
      mostrarBuscador: true,
      mostrarBannerCookies: true,
      mostrarCuenta: false,
      servicios: [
        {
          identificador: 'tienda',
          nombre: 'Carrito de la tienda',
          descripcion: 'Guarda los artículos de tu carrito en tu propio navegador. No se envía información a terceros.',
        },
      ],
    },
  })

  const galeria = []
  for (const item of content.inicio.galeria) {
    const image = await uploadStatic(payload, item.file, item.alt || 'Mantillas y velos de novia Lilians')
    if (image) galeria.push({ image: image.id, alt: item.alt || 'Mantillas y velos de novia Lilians' })
  }
  const tarjetas = []
  for (const item of content.inicio.tarjetas) {
    const image = await uploadStatic(payload, item.file, item.alt || item.titulo)
    if (image) tarjetas.push({ image: image.id, titulo: item.titulo, enlace: item.enlace, alt: item.alt })
  }
  await payload.updateGlobal({ slug: 'inicio', data: { titular: content.inicio.titular, galeria, tarjetas } })

  // ---------- Páginas ----------
  const pageIds = new Map<string, number>()
  for (const page of content.paginas) {
    const doc = await payload.create({
      collection: 'paginas',
      data: {
        titulo: page.titulo,
        slug: page.slug,
        seoTitle: page.seoTitle,
        seoDescription: page.seoDescription,
        bloques: (await resolveBlocks(payload, page.bloques)) as PageBlocks,
        publicada: true,
      },
    })
    pageIds.set(page.slug, doc.id)
  }

  // ---------- Categorías ----------
  const categoryIds = new Map<number, number>()
  const sorted = [...catalog.categories].sort((a, b) => Number(Boolean(a.padre)) - Number(Boolean(b.padre)))
  for (const category of sorted) {
    const image = category.imagen ? await uploadShop(payload, category.imagen, category.nombre) : null
    const doc = await payload.create({
      collection: 'categorias',
      data: {
        nombre: category.nombre,
        slug: category.slug,
        idExterno: category.idExterno,
        descripcion: htmlToLexical(category.descripcion ?? ''),
        imagen: image?.id ?? null,
        padre: category.padre ? (categoryIds.get(category.padre) ?? null) : null,
        orden: category.orden ?? 0,
        publicada: true,
        mostrarEnMenu: !category.padre,
        esOfertas: category.esOfertas,
        seoTitle: category.seoTitle,
        seoDescription: category.seoDescription,
      },
    })
    categoryIds.set(category.idExterno, doc.id)
  }

  // ---------- Productos ----------
  for (const product of catalog.products) {
    const images: MediaDoc[] = []
    for (const item of product.imagenes) {
      const image = await uploadShop(payload, item.file, item.alt || product.nombre)
      if (image) images.push(image)
    }
    await payload.create({
      collection: 'productos',
      data: {
        nombre: product.nombre,
        slug: product.slug,
        idExterno: product.idExterno,
        sku: product.sku,
        descripcion: htmlToLexical(product.descripcion ?? ''),
        categorias: product.categorias.map((id) => categoryIds.get(Number(id))).filter((id): id is number => typeof id === 'number'),
        imagenPrincipal: images[0]?.id ?? null,
        galeria: images.slice(1).map((image, index) => ({
          image: image.id,
          alt: product.imagenes[index + 1]?.alt || product.nombre,
        })),
        precio: product.precio,
        precioOferta: product.precioOferta,
        controlStock: product.controlStock,
        stock: product.stock,
        opciones: product.opciones.map((opcion) => ({
          nombre: opcion.nombre,
          valores: opcion.valores.map((valor) => ({ nombre: valor.nombre, modificador: valor.modificador })),
        })),
        destacado: product.destacado,
        publicado: true,
        orden: product.orden,
        seoTitle: product.seoTitle,
        seoDescription: product.seoDescription,
      },
    })
  }

  // ---------- Menú ----------
  const menuIds = new Map<string, number>()
  for (const item of [...content.menu].sort((a, b) => Number(Boolean(a.padre)) - Number(Boolean(b.padre)))) {
    const data: {
      etiqueta: string
      tipo: 'pagina' | 'categoria' | 'url' | 'categorias'
      url?: string
      orden: number
      visible: boolean
      nuevaPestana: boolean
      pagina?: number | null
      padre?: number | null
    } = {
      etiqueta: item.etiqueta,
      tipo: item.tipo === 'categorias' || item.tipo === 'categoria' || item.tipo === 'url' ? item.tipo : 'pagina',
      url: item.url,
      orden: item.orden,
      visible: true,
      nuevaPestana: false,
    }
    if (item.pagina) data.pagina = pageIds.get(item.pagina) ?? null
    if (item.padre) data.padre = menuIds.get(item.padre) ?? null
    const doc = await payload.create({ collection: 'menu', data })
    menuIds.set(item.etiqueta, doc.id)
  }

  payload.logger.info(
    `[seed] Contenido importado: ${pageIds.size} páginas, ${categoryIds.size} categorías, ${catalog.products.length} productos, ${menuIds.size} elementos de menú.`,
  )
}

seed()
  .then(() => {
    console.log('Seed completado.')
    process.exit(0)
  })
  .catch((error) => {
    console.error('[seed] Error:', error)
    process.exit(1)
  })
