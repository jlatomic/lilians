import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { load } from 'cheerio'

const OUT = fileURLToPath(new URL('./out/', import.meta.url))
const pages = JSON.parse(readFileSync(OUT + 'pages.json', 'utf8'))
const s = pages['aviso-legal'].sections[1].html
const $ = load('<div id="x">' + s + '</div>', null, false)
console.log('p count', $('#x p').length, 'h1', $('#x h1').length, 'text len', $('#x').text().length)
console.log('classes with text:', [...new Set($('#x p').map((i, el) => $(el).parent().attr('class')?.split(' ')[0]).get())].join(' | '))
console.log(s.slice(0, 700))
