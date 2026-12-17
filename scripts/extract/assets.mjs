import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { load } from 'cheerio'

const BASE = 'https://www.lilians.es'
const OUT = fileURLToPath(new URL('./out/', import.meta.url))
const ASSETS = OUT + 'assets/'
mkdirSync(ASSETS + 'img', { recursive: true })
mkdirSync(ASSETS + 'fonts', { recursive: true })
mkdirSync(ASSETS + 'favicon', { recursive: true })

const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36'

const manifest = []
const download = async (url, file, label, group) => {
  const target = ASSETS + file
  if (!existsSync(target)) {
    const res = await fetch(url, { headers: { 'user-agent': UA } })
    if (!res.ok) throw new Error(`${res.status} ${url}`)
    writeFileSync(target, Buffer.from(await res.arrayBuffer()))
  }
  manifest.push({ group, label, file, source: url })
  console.log('ok', group, label, file)
}

const read = (slug) => readFileSync(`${OUT}raw/${slug}.html`, 'utf8')

// ---------- Home ----------
const home = load(read('home'))
await download(BASE + home('.logo-image').attr('src'), 'img/logo.png', 'logo', 'brand')

const slider = []
home('#gallery-0546c7ac-c270-420e-a8e6-d475a10f3a55 .splide__list').first().find('a.lightbox').each((i, el) => {
  slider.push(home(el).attr('href'))
})
for (const [i, href] of slider.entries()) {
  const ext = href.split('.').pop()
  await download(BASE + href, `img/slider-${String(i + 1).padStart(2, '0')}.${ext}`, `slider-${i + 1}`, 'slider')
}

const cards = []
home('a.image-link-grid-after').each((i, el) => {
  const img = home(el).find('img')
  cards.push({ href: home(el).attr('href'), src: img.attr('src'), title: img.attr('title'), alt: img.attr('alt') })
})
for (const [i, card] of cards.entries()) {
  await download(BASE + card.src, `img/card-${i + 1}-${card.title.toLowerCase()}.jpg`, card.title, 'card')
}

// ---------- About ----------
const about = load(read('sobre-nosotros'))
const aboutGallery = []
about('a.lightbox').each((i, el) => {
  const href = about(el).attr('href')
  if (!href || aboutGallery.some((g) => g.href === href)) return
  const caption = about(el).parent().find('figcaption, .image-gallery-caption, p').first().text().trim()
  aboutGallery.push({ href, caption })
})
for (const [i, item] of aboutGallery.entries()) {
  const ext = item.href.split('.').pop()
  await download(BASE + item.href, `img/about-${String(i + 1).padStart(2, '0')}.${ext}`, item.caption || `about-${i + 1}`, 'about')
}
writeFileSync(OUT + 'about-gallery.json', JSON.stringify(aboutGallery, null, 2))

// ---------- Promoción ----------
const promo = load(read('profesionales__promocion-profesionales'))
const promoImg = promo('a[href*="-p737420212"] img').first()
if (promoImg.attr('src')) {
  await download(BASE + promoImg.attr('src'), 'img/promo-velo-h2mo.jpg', 'Velo H2MO', 'promo')
  const orig = promoImg.attr('src').replace(/\/l[^/]+\//, '/')
  await download(BASE + orig, 'img/promo-velo-h2mo-original.jpg', 'Velo H2MO (original)', 'promo')
}

// ---------- Fondos de cabecera de página ----------
const fondos = [
  ['/wp-content/uploads/go-x/u/cbbcd3c2-f12d-4f55-8e41-cad9e46413d8/image.png', 'img/fondo-seccion-about.png'],
  ['/wp-content/uploads/go-x/u/43797b0f-0855-470d-bff0-2c212ceeeb7d/image.jpg', 'img/hero-profesionales.jpg'],
  ['/wp-content/uploads/go-x/a/77b7d2a5-7814-4150-b579-890588a28151/image.png', 'img/hero-tienda.png'],
]
for (const [path, file] of fondos) {
  await download(BASE + path, file, file.split('/').pop(), 'fondo')
}

// ---------- Favicon ----------
const favicon = load(read('home'))('link[rel="apple-touch-icon"]').attr('href')
const favBase = new URL(favicon, BASE)
const favParts = favBase.pathname.split('/').filter(Boolean)
const favDir = '/' + favParts.slice(0, -2).join('/') + '/'
const favQuery = favBase.search
const favs = [
  ['w180,h180,rtfit,bgdde1e5,el1,ex1,fpng/image.png', 'favicon/apple-touch-icon.png'],
  ['w192,h192,rtfit,bg,el1,ex1,fpng/image.png', 'favicon/icon-192.png'],
  ['w32,h32,rtfit,bg,el1,ex1,fpng/image.png', 'favicon/icon-32.png'],
  ['w16,h16,rtfit,bg,el1,ex1,fico/image.ico', 'favicon/favicon.ico'],
]
for (const [variant, file] of favs) {
  await download(BASE + favDir + variant + favQuery, file, file.split('/').pop(), 'favicon')
}

// ---------- Fonts (Roboto, Apache-2.0) ----------
const cssRes = await fetch('https://fonts.googleapis.com/css2?family=Roboto:ital,wght@0,400;0,500;0,700;1,400&display=swap', {
  headers: { 'user-agent': UA },
})
const css = await cssRes.text()
writeFileSync(ASSETS + 'fonts/roboto-source.css', css)
const blocks = css.split('/* ').slice(1)
let fontCss = ''
for (const block of blocks) {
  const subset = block.slice(0, block.indexOf('*/')).trim()
  if (subset !== 'latin' && subset !== 'latin-ext') continue
  const weight = /font-weight:\s*(\d+)/.exec(block)?.[1]
  const style = /font-style:\s*(\w+)/.exec(block)?.[1]
  const url = /url\(([^)]+)\)/.exec(block)?.[1]
  const range = /unicode-range:\s*([^;]+);/.exec(block)?.[1]
  if (!url) continue
  const file = `Roboto-${weight}${style === 'italic' ? 'italic' : ''}-${subset}.woff2`
  await download(url, 'fonts/' + file, file, 'font')
  fontCss += `@font-face{font-family:Roboto;font-style:${style};font-weight:${weight};font-display:swap;src:url(/fonts/${file}) format('woff2');unicode-range:${range}}\n`
}
writeFileSync(ASSETS + 'fonts/fonts.css', fontCss)

writeFileSync(OUT + 'assets.json', JSON.stringify(manifest, null, 2))
console.log('DONE', manifest.length, 'assets')
