import { chromium } from 'playwright'
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const BASE = process.env.ORIGIN ?? 'https://www.lilians.es'
const OUT = fileURLToPath(new URL('./out/shop/', import.meta.url))
mkdirSync(OUT + 'req', { recursive: true })

const browser = await chromium.launch()
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  locale: 'es-ES',
  userAgent:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
})
const page = await context.newPage()

page.on('request', (request) => {
  const url = request.url()
  if (!url.includes('storefront-api.ecwid.com')) return
  const name = url.split('/').pop()
  const index = String(Date.now()).slice(-6)
  const headers = request.headers()
  writeFileSync(
    `${OUT}req/${name}-${index}.json`,
    JSON.stringify({ method: request.method(), url, headers, postData: request.postData() }, null, 2),
  )
})

await page.goto(BASE + '/productos', { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForTimeout(6000)
await page.goto(BASE + '/productos/H2MO-Velo-Novia-p737420212', { waitUntil: 'networkidle', timeout: 60000 })
await page.waitForTimeout(6000)
await page.screenshot({ path: OUT + '../shots/product-1440.png', fullPage: true })
await browser.close()
console.log('done')
