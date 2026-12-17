import { mkdirSync, readFileSync, readdirSync, writeFileSync, existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const OUT = fileURLToPath(new URL('./out/shop/', import.meta.url))
const TARGET = fileURLToPath(new URL('../../src/seed/', import.meta.url))
const IMAGES = fileURLToPath(new URL('../../seed-assets/shop/', import.meta.url))
mkdirSync(IMAGES, { recursive: true })

const read = (file) => JSON.parse(readFileSync(OUT + 'catalog/' + file, 'utf8'))
const root = read('root-limit100.json')
const rootGroup = root.expandedCategories[0]
const products = read('all-products.json')
const featured = rootGroup.products.slice(0, 3).map((p) => p.identifier.productId)
const OFERTAS = 179002252

// ---------- Categorías ----------
const categories = new Map()
const addCategory = (id, nombre, slug, extra = {}) => {
  if (!id || categories.has(id)) return
  categories.set(id, { idExterno: id, nombre, slug, descripcion: '', imagen: null, padre: null, ...extra })
}
for (const sub of rootGroup.subcategories ?? []) {
  addCategory(sub.id, sub.name, sub.slugs.forRouteWithId, { imagen: sub.mediaItem?.imageOriginalUrl ?? null })
}
for (const file of readdirSync(OUT + 'catalog').filter((f) => f.startsWith('category-'))) {
  const json = read(file)
  for (const group of json.expandedCategories ?? []) {
    const info = group.categoryInfo
    if (!info?.id) continue
    for (const sub of group.subcategories ?? []) {
      addCategory(sub.id, sub.name, sub.slugs.forRouteWithId, {
        imagen: sub.mediaItem?.imageOriginalUrl ?? null,
        padre: info.id,
      })
    }
    if (!categories.has(info.id)) addCategory(info.id, info.name, info.slugs.forRouteWithId)
    const category = categories.get(info.id)
    category.descripcion = category.descripcion || info.description || ''
    category.seoTitle = info.seo?.title || ''
    category.seoDescription = info.seo?.description || ''
  }
}

const download = async (url, file) => {
  const target = IMAGES + file
  if (existsSync(target)) return file
  const res = await fetch(url, { headers: { 'user-agent': 'Mozilla/5.0' } })
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  writeFileSync(target, Buffer.from(await res.arrayBuffer()))
  return file
}

const categoryList = [...categories.values()]
for (const category of categoryList) {
  if (category.imagen) category.imagen = await download(category.imagen, `categoria-${category.idExterno}.jpg`)
}

// ---------- Productos ----------
const parseModifier = (formatted) => {
  if (!formatted) return 0
  const match = /([+\-−])?\s*([\d.,]+)\s*€/.exec(formatted)
  if (!match) return 0
  const value = Number(match[2].replace(/\./g, '').replace(',', '.'))
  return match[1] === '-' || match[1] === '−' ? -value : value
}

const normalize = (html) =>
  (html ?? '')
    .replace(/<p>\s*<br>\s*<\/p>/g, '')
    .replace(/<p>\s*(&nbsp;|\s)*<\/p>/g, '')
    .replace(/\n/g, '')
    .trim()

const output = []
let imageCount = 0
for (const [index, product] of products.entries()) {
  const id = product.identifier.productId
  const overrides = product.defaultOptionsOverrides ?? {}
  const prices = overrides.pricesOverrides ?? {}
  const variation = overrides.variationOverrides ?? {}
  const media = (variation.mediaItems ?? []).slice().sort((a, b) => Number(b.isMain) - Number(a.isMain))
  const images = []
  for (const [n, item] of media.entries()) {
    const url = item.image1500pxUrl ?? item.imageOriginalUrl
    if (!url) continue
    images.push({ file: await download(url, `${id}-${n + 1}.jpg`), alt: item.alt || product.name })
    imageCount++
  }
  const categoryIds = [
    ...new Set(
      (product.categoryPaths ?? []).flatMap((path) => path.categoryPath.map((c) => c.id)).filter((cid) => cid && cid !== 0),
    ),
  ]
  const hasDiscount = Boolean(prices.strikethroughPrice?.price && prices.strikethroughPrice.price > prices.basePrice)
  output.push({
    idExterno: id,
    nombre: product.name,
    slug: product.slugs.forRouteWithId,
    sku: variation.sku ?? product.seo?.sku ?? '',
    descripcion: normalize(product.description),
    precio: hasDiscount ? prices.strikethroughPrice.price : prices.basePrice,
    precioOferta: hasDiscount ? prices.basePrice : null,
    controlStock: typeof variation.quantity === 'number',
    stock: variation.isSoldOut ? 0 : (variation.quantity ?? 0),
    destacado: featured.includes(id),
    orden: index,
    categorias: categoryIds.filter((cid) => hasDiscount || cid !== OFERTAS).map((cid) => String(cid)),
    opciones: (product.options ?? []).map((option) => ({
      nombre: (option.optionText || option.optionId).replace(/:\s*$/, ''),
      valores: (prices.optionsChoicesWithModifiersAndTaxes?.find((choice) => choice.optionId === option.optionId)?.choices ?? []).map(
        (choice) => ({ nombre: choice.choiceName, modificador: parseModifier(choice.modifierFormatted) }),
      ),
    })),
    imagenes: images,
    seoTitle: product.seo?.title || '',
    seoDescription: product.seo?.description || '',
  })
}

const catalog = {
  categories: categoryList.map((category) => ({
    ...category,
    esOfertas: category.idExterno === OFERTAS,
    orden: category.idExterno === OFERTAS ? 99 : undefined,
  })),
  products: output,
}
writeFileSync(TARGET + 'catalog.json', JSON.stringify(catalog, null, 1))
console.log('categories:', catalog.categories.map((c) => `${c.idExterno}:${c.nombre}${c.padre ? ` (padre ${c.padre})` : ''}`).join(' | '))
console.log('products:', output.length, 'images:', imageCount, 'with options:', output.filter((p) => p.opciones.length).length)
console.log('with discount:', output.filter((p) => p.precioOferta).length, 'stock control:', output.filter((p) => p.controlStock).length)
