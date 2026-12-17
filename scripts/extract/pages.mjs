import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { load } from 'cheerio'

const BASE = 'https://www.lilians.es'
const PAGES = [
  '/',
  '/sobre-nosotros',
  '/profesionales',
  '/profesionales/promocion-profesionales',
  '/politica-de-privacidad',
  '/aviso-legal',
  '/politica-de-cookies',
  '/productos',
]

const OUT = fileURLToPath(new URL('./out/', import.meta.url))
mkdirSync(OUT + 'raw', { recursive: true })

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'

const trim = (html) =>
  html
    .replace(/ style="[^"]*"/g, '')
    .replace(/ (data-[a-z-]+|aria-[a-z-]+|rel|target|draggable|tabindex|role|srcset|sizes|decoding|loading)="[^"]*"/g, '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/\s+/g, ' ')
    .replace(/>\s+</g, '><')

const result = {}

for (const path of PAGES) {
  const url = BASE + path
  const res = await fetch(url, { headers: { 'user-agent': UA, 'accept-language': 'es-ES,es;q=0.9' } })
  const html = await res.text()
  const slug = path === '/' ? 'home' : path.replace(/^\//, '').replace(/\//g, '__')
  writeFileSync(`${OUT}raw/${slug}.html`, html)

  const $ = load(html)
  const sections = []
  $('#root .page-root > .section-root').each((i, el) => {
    const $s = $(el)
    const clone = $s.clone()
    clone.find('svg').replaceWith('<svg/>')
    clone.find('.image-gallery-loading-message').remove()
    sections.push({
      index: i,
      classes: $s.attr('class'),
      html: trim(clone.html() ?? ''),
    })
  })

  const icons = []
  $('link[rel*="icon"], link[rel="apple-touch-icon"]').each((i, el) => {
    icons.push({ rel: $(el).attr('rel'), href: $(el).attr('href'), sizes: $(el).attr('sizes'), type: $(el).attr('type') })
  })

  result[slug] = {
    path,
    status: res.status,
    title: $('title').text().trim(),
    description: $('meta[name="description"]').attr('content') ?? '',
    robots: $('meta[name="robots"]').attr('content') ?? '',
    jsonLd: $('script[type="application/ld+json"]').map((i, el) => $(el).html()).get(),
    icons,
    sectionCount: sections.length,
    sections,
  }
  console.log(slug, res.status, 'sections:', sections.length, sections.map((s) => s.html.length).join(','))
}

writeFileSync(`${OUT}pages.json`, JSON.stringify(result, null, 2))
