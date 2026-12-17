import { readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const dir = fileURLToPath(new URL('./out/shop/catalog/', import.meta.url))
const j = JSON.parse(readFileSync(dir + 'product-737420212.json', 'utf8'))

const walk = (obj, path = '', out = []) => {
  if (Array.isArray(obj)) obj.forEach((v, i) => walk(v, `${path}[${i}]`, out))
  else if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) {
      if (/featur|relat|adjac|recommended|popular|new|soldOut/i.test(k)) out.push(`${path}.${k} => ${JSON.stringify(v).slice(0, 160)}`)
      walk(v, `${path}.${k}`, out)
    }
  }
  return out
}

console.log('top keys:', Object.keys(j).join(','))
console.log('product keys:', Object.keys(j.product ?? {}).join(','))
console.log(walk(j).join('\n'))

const sample = readFileSync(dir + 'category-178813758.json', 'utf8')
const cj = JSON.parse(sample)
console.log('\ncategory response keys:', Object.keys(cj).join(','))
for (const g of cj.expandedCategories ?? []) {
  console.log(' group', g.categoryInfo?.id, g.categoryInfo?.name, 'products', g.products?.length, 'total', g.totalProductsCount, 'subcats', g.subcategories?.length)
  console.log(' categoryInfo:', JSON.stringify(g.categoryInfo).slice(0, 600))
}
console.log('collapsed:', JSON.stringify(cj.collapsedCategories).slice(0, 800))

const files = readdirSync(dir).filter((f) => f.startsWith('product-'))
let withDescription = 0
let withOptions = 0
let maxImages = 0
let totalImages = 0
let featured = 0
for (const f of files) {
  const p = JSON.parse(readFileSync(dir + f, 'utf8')).product
  if (p.description?.trim()) withDescription++
  if (p.options?.length) withOptions++
  const imgs = p.defaultOptionsOverrides?.variationOverrides?.mediaItems ?? []
  maxImages = Math.max(maxImages, imgs.length)
  totalImages += imgs.length
  if (JSON.stringify(p).toLowerCase().includes('featured')) featured++
}
console.log({ count: files.length, withDescription, withOptions, maxImages, totalImages, featured })
