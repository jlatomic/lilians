import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { load } from 'cheerio'

const OUT = fileURLToPath(new URL('./out/', import.meta.url))
const pages = JSON.parse(readFileSync(OUT + 'pages.json', 'utf8'))
const targets = process.argv.slice(2)

const shortUrl = (u) => (u || '').replace('/wp-content/uploads/go-x/u/', 'u/').replace(/\/([^/]+)$/, '/…/$1')

for (const [slug, page] of Object.entries(pages)) {
  if (targets.length && !targets.includes(slug)) continue
  console.log(`\n######## ${slug} — ${page.title}`)
  console.log(`description: ${page.description}`)
  const content = page.sections.slice(1, -1)
  content.forEach((section, sIndex) => {
    console.log(`\n--- section ${sIndex + 1}: ${section.classes}`)
    const $ = load(section.html, null, false)
    const out = []
    const walk = (node, depth) => {
      for (const child of node.children ?? []) {
        if (child.type !== 'tag') continue
        const tag = child.name
        const $el = $(child)
        if (['h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'p', 'figcaption', 'label', 'button', 'legend', 'span', 'a', 'img', 'input', 'textarea', 'select'].includes(tag)) {
          const text = $el.clone().children('svg').remove().end().text().replace(/\s+/g, ' ').trim()
          const href = $el.attr('href')
          const src = $el.attr('src')
          const type = $el.attr('type')
          const placeholder = $el.attr('placeholder')
          const cls = ($el.attr('class') || '').split(' ').slice(0, 3).join(' ')
          if (text || href || src) {
            out.push(`${'  '.repeat(Math.min(depth, 8))}${tag}${type ? `[${type}]` : ''}${cls ? ` .${cls}` : ''}: ${text}${href ? ` -> ${href}` : ''}${src ? ` src=${shortUrl(src)}` : ''}${placeholder ? ` ph="${placeholder}"` : ''}`)
          }
          if (['p', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'figcaption', 'label', 'button', 'a', 'img', 'input', 'textarea', 'select'].includes(tag)) continue
        }
        walk(child, depth + 1)
      }
    }
    walk($.root()[0], 0)
    console.log(out.join('\n'))
  })
}
