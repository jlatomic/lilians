import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const dir = fileURLToPath(new URL('./out/shop/api/', import.meta.url))
const j = JSON.parse(readFileSync(dir + '013-productos-1440.json', 'utf8'))
const p = j.expandedCategories[0].products[0]
const o = { ...p }
o.seo = { ...p.seo, jsonLD: JSON.parse(p.seo.jsonLD) }
writeFileSync(dir + '../sample-product.json', JSON.stringify(o, null, 1))
console.log('written', JSON.stringify(o).length)
