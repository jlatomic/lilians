import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { load } from 'cheerio'

const OUT = fileURLToPath(new URL('./out/', import.meta.url))
const TARGET = fileURLToPath(new URL('../../src/seed/', import.meta.url))
const pages = JSON.parse(readFileSync(OUT + 'pages.json', 'utf8'))

const slugFile = (slug) => readFileSync(`${OUT}raw/${slug}.html`, 'utf8')

const cleanText = (html) => {
  const $ = load(`<div id="x">${html}</div>`, null, false)
  const blocks = []
  $('#x p, #x h1, #x h2, #x h3, #x h4, #x h5, #x h6, #x ul, #x ol').each((i, el) => {
    const tag = el.tagName
    if ($(el).parents('ul, ol, li').length) return
    const clone = $(el).clone()
    clone.find('span, div').contents().unwrap()
    clone.find('*').addBack().each((j, node) => {
      const href = node.tagName === 'a' ? $(node).attr('href') : null
      for (const attr of Object.keys(node.attribs ?? {})) $(node).removeAttr(attr)
      if (href) $(node).attr('href', href)
    })
    const inner = (clone.html() ?? '').replace(/&nbsp;|\u00a0/g, ' ').trim()
    const text = clone.text().replace(/\s+/g, ' ').trim()
    if (!text) return
    blocks.push(
      tag === 'p' ? `<p>${inner}</p>` : tag === 'ul' || tag === 'ol' ? $.html(clone) : `<${tag}>${inner}</${tag}>`,
    )
  })
  return { html: blocks.join('\n'), paragraphs: blocks }
}

const content = { ajustes: {}, inicio: {}, paginas: [], menu: [] }

// ---------- Inicio ----------
const home = load(slugFile('home'))
const sliderAlts = []
home('#gallery-0546c7ac-c270-420e-a8e6-d475a10f3a55 .splide__list').first().find('a.lightbox').each((i, el) => {
  const $li = home(el).closest('li')
  const img = $li.find('img')
  sliderAlts.push({ alt: img.attr('alt') ?? '', title: img.attr('title') ?? '' })
})
const tarjetas = []
home('a.image-link-grid-after').each((i, el) => {
  const img = home(el).find('img')
  tarjetas.push({ href: home(el).attr('href'), alt: img.attr('alt') ?? '', title: img.attr('title') ?? '' })
})
content.inicio = {
  titular: home('h1').first().text().trim(),
  galeria: sliderAlts.map((item, index) => ({
    file: index === 12 ? 'slider-13.png' : `slider-${String(index + 1).padStart(2, '0')}.jpg`,
    alt: item.alt || item.title,
  })),
  tarjetas: tarjetas.map((item, index) => ({
    file: `card-${index + 1}-${item.title.toLowerCase()}.jpg`,
    titulo: item.title.toUpperCase(),
    enlace: item.href,
    alt: item.alt || item.title,
  })),
}

// ---------- Ajustes ----------
content.ajustes = {
  nombreSitio: "Lilian's Artesanía",
  logotipo: 'logo.png',
  descripcionSeo: pages.home.description,
  email: 'info@lilians.es',
  emailPedidos: 'info@lilians.es',
  whatsapp: '+34 722 500 927',
  direccion: { calle: 'Cjón. del Pico, 1', poblacion: 'Santo Domingo', provincia: 'Madrid', pais: 'España' },
  horario: '07:00-18:00, 07:00-18:00, 07:00-18:00, 07:00-18:00, 07:00-18:00',
  latitud: 40.6244093,
  longitud: -3.5750075,
  pieTexto1: "Lilian's Artesanía    WhatsApp: +34 722 500 927",
  pieTexto2: 'eMail: info@lilians.es',
  tituloTienda: 'Tienda',
  imagenTienda: 'hero-tienda.png',
}

// ---------- Menú ----------
content.menu = [
  { etiqueta: 'Inicio', tipo: 'url', url: '/', orden: 1 },
  { etiqueta: 'Productos', tipo: 'categorias', orden: 2 },
  { etiqueta: 'Profesionales', tipo: 'pagina', pagina: 'profesionales', orden: 3 },
  { etiqueta: 'Promoción Profesionales', tipo: 'pagina', pagina: 'profesionales/promocion-profesionales', orden: 1, padre: 'Profesionales' },
  { etiqueta: 'Sobre nosotros', tipo: 'pagina', pagina: 'sobre-nosotros', orden: 4 },
  { etiqueta: 'Política de privacidad', tipo: 'pagina', pagina: 'politica-de-privacidad', orden: 5 },
  { etiqueta: 'Aviso legal', tipo: 'pagina', pagina: 'aviso-legal', orden: 6 },
  { etiqueta: 'Política de Cookies', tipo: 'pagina', pagina: 'politica-de-cookies', orden: 7 },
]

// ---------- Páginas ----------
const seo = (slug) => ({ titulo: pages[slug].title, descripcion: pages[slug].description })

const legal = (slug, titulo) => {
  const sections = pages[slug].sections.slice(1, -1)
  const heroSection = sections.find((section) => /<h1/.test(section.html) && !/<p[\s>]/.test(section.html))
  const contentSections = heroSection ? sections.filter((section) => section !== heroSection) : sections
  const html = contentSections
    .map((section) => cleanText(section.html).html)
    .join('\n')
    .replace(/<br>\s*<\/(h[1-6]|p)>/g, '</$1>')
    .replace(/(<h[1-6]>)(<br>\s*)+/g, '$1')
  const $ = load(`<div>${html}</div>`, null, false)
  const firstHeading = $('h1, h2').first()
  const headingText = firstHeading.text().replace(/<br>/g, '').trim()
  firstHeading.remove()
  const rest = $('div').html().trim()

  const bloques = []
  if (heroSection) {
    bloques.push({
      blockType: 'hero',
      texto: load(`<div>${heroSection.html}</div>`, null, false)('h1').first().text().trim(),
      image: 'hero-tienda.png',
      estilo: 'banda',
    })
  }
  bloques.push({ blockType: 'titulo', texto: headingText || titulo, nivel: 'h1', fuente: 'sans' })
  bloques.push({ blockType: 'texto', html: rest })

  return {
    slug,
    titulo: titulo ?? pages[slug].title,
    seoTitle: pages[slug].title,
    seoDescription: pages[slug].description,
    bloques,
  }
}

const aboutSections = pages['sobre-nosotros'].sections.slice(1, -1)
const aboutText = cleanText(aboutSections[1].html)
aboutText.html = aboutText.html
  .replace(/(<h[1-6]>)(<br>\s*)+/g, '$1')
  .replace(/<br>\s*<\/(h[1-6]|p)>/g, '</$1>')
  .replace(/^<h[1-6]>[^<]*<\/h[1-6]>\n?/, '')
const aboutGalleryCaptions = [
  'Feria de Novias',
  'Feria de Novias',
  'Feria de Novias',
  'Revistas Especializadas',
  'Bodas famosas',
  '',
  '',
  '',
]
const aboutGalleryAlts = [
  'FERIA DE NOVIAS',
  'FERIA DE NOVIAS',
  'FERIA DE NOVIAS',
  'REVISTAS ESPECIALIZADAS',
  'FAMOSOS CON NUESTROS PRODUCTOS',
  'Mantilla de novia',
  'Velo de novia bordado a mano',
  'Mantilla bordada a mano',
]

content.paginas = [
  {
    slug: 'sobre-nosotros',
    titulo: 'Sobre nosotros',
    seoTitle: pages['sobre-nosotros'].title,
    seoDescription: '',
    bloques: [
      {
        blockType: 'hero',
        texto: 'La mayor colección de velos y mantillas para novias y madrinas de España',
        image: 'slider-05.jpg',
        estilo: 'centrado',
      },
      {
        blockType: 'dosColumnas',
        image: 'fondo-seccion-about.png',
        alt: 'Mantilla bordada a mano presentada en revista',
        titulo: 'Sobre Nosotros',
        fuente: 'serif',
        html: aboutText.html,
        fondo: '#e9e3dd',
      },
      { blockType: 'titulo', texto: 'Galería de Imágenes', nivel: 'h1' },
      {
        blockType: 'galeria',
        porVista: '3',
        imagenes: aboutGalleryCaptions.map((pie, index) => ({
          file: `about-${String(index + 1).padStart(2, '0')}.jpg`,
          pie,
          alt: aboutGalleryAlts[index],
        })),
      },
    ],
  },
  {
    slug: 'profesionales',
    titulo: 'Profesionales',
    seoTitle: pages.profesionales.title,
    seoDescription: pages.profesionales.description,
    bloques: [
      {
        blockType: 'hero',
        texto: 'Profesionales',
        entradilla:
          'Tras el registro y confirmar que eres profesional del sector, te remitiremos un descuento directo en todas tus compras en nuestra plataforma.',
        image: 'hero-profesionales.jpg',
        estilo: 'tarjeta',
      },
      {
        blockType: 'formulario',
        tipo: 'profesionales',
        tituloLateral: 'Registro para Profesionales',
      },
    ],
  },
  {
    slug: 'profesionales/promocion-profesionales',
    titulo: 'Promoción Profesionales',
    seoTitle: pages['profesionales__promocion-profesionales'].title,
    seoDescription: pages['profesionales__promocion-profesionales'].description,
    bloques: [
      {
        blockType: 'hero',
        texto: 'Exclusivamente para Profesionales',
        entradilla:
          'Regístrate como profesional y te enviamos el cupón de descuento para la compra de este precioso Velo de Oro!',
        image: 'hero-profesionales.jpg',
        estilo: 'tarjeta',
        curvaInferior: true,
      },
      {
        blockType: 'formulario',
        tipo: 'promocion',
        tituloLateral: 'Registro para Profesionales',
      },
      { blockType: 'imagen', file: 'promo-velo-h2mo.jpg', enlace: '/productos/H2MO-Velo-Novia-p737420212', alt: 'Velo de novia H2MO' },
    ],
  },
  legal('politica-de-privacidad', 'Política de privacidad'),
  legal('aviso-legal', 'Aviso legal'),
  legal('politica-de-cookies', 'Política de Cookies'),
]

mkdirSync(TARGET, { recursive: true })
writeFileSync(TARGET + 'content.json', JSON.stringify(content, null, 2))
const SEED_ASSETS = fileURLToPath(new URL('../../seed-assets/img/', import.meta.url))
cpSync(OUT + 'assets/img', SEED_ASSETS, { recursive: true })
console.log('content.json escrito:', JSON.stringify(content).length, 'bytes')
console.log('legal html lengths:', content.paginas.slice(3).map((p) => p.bloques.at(-1).html.length).join(', '))
