import type { MetadataRoute } from 'next'

export const dynamic = 'force-dynamic'

const robots = (): MetadataRoute.Robots => {
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3100').replace(/\/$/, '')
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api/', '/productos/carrito', '/productos/pedido', '/productos/buscar'],
    },
    sitemap: `${base}/sitemap.xml`,
    host: base,
  }
}

export default robots
