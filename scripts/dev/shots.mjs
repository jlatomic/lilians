import { chromium } from 'playwright'
import { mkdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const BASE = process.env.ORIGIN ?? 'http://localhost:3100'
const OUT = fileURLToPath(new URL('../extract/out/shots-clone/', import.meta.url))
mkdirSync(OUT, { recursive: true })

const mode = process.argv[2] ?? 'desktop'
const PAGES = [
  ['home', '/'],
  ['sobre-nosotros', '/sobre-nosotros'],
  ['profesionales', '/profesionales'],
  ['promocion-profesionales', '/profesionales/promocion-profesionales'],
  ['politica-de-cookies', '/politica-de-cookies'],
  ['productos', '/productos'],
  ['cat-mantillas', '/productos/Mantillas-c178815017'],
  ['cat-velos', '/productos/Velos-de-Novia-c178813758'],
  ['cat-ofertas', '/productos/OFERTAS-c179002252'],
  ['product', '/productos/H2MO-Velo-Novia-p737420212'],
]
const VIEWPORTS =
  mode === 'mobile' ? [{ name: '390', width: 390, height: 844 }] : [{ name: '1440', width: 1440, height: 900 }]

const browser = await chromium.launch()
for (const vp of VIEWPORTS) {
  const context = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, locale: 'es-ES' })
  for (const [name, path] of PAGES) {
    const page = await context.newPage()
    try {
      await page.goto(BASE + path, { waitUntil: 'load', timeout: 120000 })
      await page.waitForTimeout(3000)
      await page.screenshot({ path: `${OUT}${name}-${vp.name}${process.env.TAG ? '-' + process.env.TAG : ''}.png`, fullPage: true })
      console.log('shot', name, vp.name)
    } catch (error) {
      console.log('ERR', name, vp.name, error.message)
    }
    await page.close()
  }
  await context.close()
}
await browser.close()
