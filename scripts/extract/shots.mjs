import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const BASE = process.env.ORIGIN ?? 'https://www.lilians.es'
const OUT = fileURLToPath(new URL('./out/', import.meta.url))
mkdirSync(OUT + 'shots', { recursive: true })
mkdirSync(OUT + 'shop/api', { recursive: true })

const only = process.argv[2]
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
]
const VIEWPORTS = only === 'mobile' ? [{ name: '390', width: 390, height: 844 }] : [{ name: '1440', width: 1440, height: 900 }]

const browser = await chromium.launch()
let apiIndex = 0

for (const vp of VIEWPORTS) {
  const context = await browser.newContext({
    viewport: { width: vp.width, height: vp.height },
    locale: 'es-ES',
    userAgent:
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
  })
  for (const [name, path] of PAGES) {
    const page = await context.newPage()
    const onResponse = async (response) => {
      const url = response.url()
      if (!url.includes('storefront-api.ecwid.com')) return
      try {
        const body = await response.text()
        const file = `${OUT}shop/api/${String(++apiIndex).padStart(3, '0')}-${name}-${vp.name}.json`
        writeFileSync(file, body)
        writeFileSync(file + '.url.txt', `${response.request().method()} ${url}\nSTATUS ${response.status()}`)
      } catch {
        // ignore body read errors
      }
    }
    page.on('response', onResponse)
    try {
      await page.goto(BASE + path, { waitUntil: 'networkidle', timeout: 60000 })
      await page.waitForTimeout(5000)
      for (let y = 0; y < 6000; y += 700) {
        await page.mouse.wheel(0, 700)
        await page.waitForTimeout(400)
      }
      await page.evaluate(() => window.scrollTo(0, 0))
      await page.waitForTimeout(800)
      await page.screenshot({ path: `${OUT}shots/${name}-${vp.name}.png`, fullPage: true })
      const title = await page.title()
      console.log('shot', name, vp.name, title)
    } catch (err) {
      console.log('ERR', name, vp.name, err.message)
    }
    page.off('response', onResponse)
    await page.close()
  }
  await context.close()
}

await browser.close()
