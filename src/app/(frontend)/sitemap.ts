import type { MetadataRoute } from 'next'
import { getCategoryPath, getProductPath } from '@/lib/shop'
import { getPublishedCategories, getPublishedPages } from '@/lib/site'
import { findProducts } from '@/lib/shopServer'

export const dynamic = 'force-dynamic'

const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  const base = (process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3100').replace(/\/$/, '')
  const [pages, categories, products] = await Promise.all([
    getPublishedPages(),
    getPublishedCategories(),
    findProducts({ limit: 500 }),
  ])

  const entries: MetadataRoute.Sitemap = [{ url: `${base}/`, changeFrequency: 'weekly', priority: 1 }]
  for (const page of pages) {
    if (page.slug) entries.push({ url: `${base}/${page.slug}`, changeFrequency: 'monthly', priority: 0.6 })
  }
  for (const category of categories) {
    entries.push({ url: `${base}${getCategoryPath(category)}`, changeFrequency: 'weekly', priority: 0.8 })
  }
  for (const product of products.docs) {
    entries.push({
      url: `${base}${getProductPath(product)}`,
      lastModified: new Date(product.updatedAt),
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  }
  return entries
}

export default sitemap
