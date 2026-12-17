import { writeFileSync, mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const API = 'https://eu-fra2-storefront-api.ecwid.com/storefront/api/v1/114470310'
const OUT = fileURLToPath(new URL('./out/shop/', import.meta.url))
mkdirSync(OUT + 'catalog', { recursive: true })

const headers = {
  'content-type': 'application/json',
  'user-agent':
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
  origin: 'https://www.lilians.es',
  referer: 'https://www.lilians.es/',
  'accept-language': 'es-ES',
}

const urlParams = {
  urlType: 'CLEAN_URL',
  baseUrl: '/productos',
  canonicalBaseUrl: '',
  isCleanUrls: true,
  isCanonicalUrlsEnabled: false,
  isSlugsWithoutIds: false,
  isTrailingSlash: false,
}

const post = async (path, body) => {
  const res = await fetch(API + path, { method: 'POST', headers, body: JSON.stringify(body) })
  if (!res.ok) throw new Error(`${res.status} ${path}`)
  return res.json()
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

const root = await post('/catalog', {
  categoryViewMode: 'COLLAPSED',
  parentCategoryId: 0,
  pagination: { offset: 0, limit: 100 },
  urlParams,
})
writeFileSync(OUT + 'catalog/root-limit100.json', JSON.stringify(root, null, 1))
const expanded = root.expandedCategories?.[0]
console.log('root: products', expanded?.products?.length, 'total', expanded?.totalProductsCount, 'hasMore', expanded?.hasMoreProducts)
console.log('names:', expanded?.products?.map((p) => p.name).join(' | '))
console.log('subcategories:', root.expandedCategories?.[0]?.subcategories?.map((c) => `${c.id}:${c.name}`).join(' | '))

const allProducts = new Map()
const addProducts = (json) => {
  for (const group of json.expandedCategories ?? []) {
    for (const p of group.products ?? []) allProducts.set(p.identifier.productId, p)
  }
  if (json.product) allProducts.set(json.product.identifier.productId, json.product)
}
addProducts(root)

for (const category of expanded?.subcategories ?? []) {
  await sleep(400)
  const json = await post('/catalog', {
    categoryViewMode: 'EXPANDED',
    parentCategoryId: category.id,
    pagination: { offset: 0, limit: 100 },
    urlParams,
  })
  writeFileSync(OUT + `catalog/category-${category.id}.json`, JSON.stringify(json, null, 1))
  addProducts(json)
  const group = json.expandedCategories?.[0]
  console.log('category', category.id, category.name, 'products', group?.products?.length, 'total', group?.totalProductsCount)
}

let index = 0
for (const id of [...allProducts.keys()]) {
  await sleep(300)
  const json = await post('/catalog/product', { productIdentifier: { type: 'PUBLISHED', productId: id }, urlParams })
  writeFileSync(OUT + `catalog/product-${id}.json`, JSON.stringify(json, null, 1))
  if (json.product) allProducts.set(id, json.product)
  index++
}
console.log('product details fetched:', index, 'unique products:', allProducts.size)
writeFileSync(OUT + 'catalog/all-products.json', JSON.stringify([...allProducts.values()], null, 1))
