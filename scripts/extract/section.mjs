import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const OUT = fileURLToPath(new URL('./out/', import.meta.url))
const pages = JSON.parse(readFileSync(OUT + 'pages.json', 'utf8'))
const [slug, index] = process.argv.slice(2)
const section = pages[slug].sections[Number(index)]
const html = section.html
  .replace(/\/wp-content\/uploads\/go-x\/u\//g, 'u/')
  .replace(/class="([^"]*)"/g, (m, c) => `class="${c.split(' ').filter((x) => !/^(grid-column-small|grid-column-medium|grid-column-large)-?\d*$/.test(x)).join(' ')}"`)
console.log(html)
