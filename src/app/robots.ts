import type { MetadataRoute } from 'next'
import { siteOrigin, withBasePath } from '@/lib/base'

export const dynamic = 'force-dynamic'

const robots = (): MetadataRoute.Robots => {
  const base = siteOrigin()
  return {
    rules: {
      userAgent: '*',
      allow: withBasePath('/'),
      disallow: ['/admin', '/api/', '/productos/carrito', '/productos/pedido', '/productos/buscar'].map(withBasePath),
    },
    sitemap: `${base}${withBasePath('/sitemap.xml')}`,
    host: base,
  }
}

export default robots
