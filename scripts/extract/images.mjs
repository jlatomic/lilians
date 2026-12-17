import { readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { load } from 'cheerio'

const OUT = fileURLToPath(new URL('./out/', import.meta.url))
const slugs = ['home', 'sobre-nosotros', 'profesionales', 'profesionales__promocion-profesionales', 'politica-de-privacidad', 'aviso-legal', 'politica-de-cookies', 'productos']
const report = {}
for (const slug of slugs) {
  const html = readFileSync(`${OUT}raw/${slug}.html`, 'utf8')
  const $ = load(html)
  const urls = new Set()
  const add = (u) => {
    if (!u) return
    const m = String(u).match(/\/wp-content\/uploads\/go-x\/[^"')\s]+/g)
    if (m) m.forEach((x) => urls.add(x))
  }
  $('img').each((i, el) => add($(el).attr('src')))
  $('a.lightbox').each((i, el) => add($(el).attr('href')))
  add(html.match(/url\(([^)]+)\)/g)?.join(' '))
  const inlineStyles = []
  $('[style*="background"]').each((i, el) => inlineStyles.push($(el).attr('style')))
  report[slug] = { urls: [...urls], inlineStyles: inlineStyles.slice(0, 12) }
  console.log('\n##', slug, urls.size)
  for (const u of urls) console.log('  ', u)
  for (const s of inlineStyles) console.log('   STYLE', s.slice(0, 300))
}
writeFileSync(OUT + 'image-report.json', JSON.stringify(report, null, 1))
