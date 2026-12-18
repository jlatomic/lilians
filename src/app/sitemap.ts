import type { MetadataRoute } from 'next'
import { getCategoryPath, getProductPath } from '@/lib/shop'
import { getPublishedCategories, getPublishedPages } from '@/lib/site'
import { findProducts } from '@/lib/shopServer'
import { BASE_PATH, siteOrigin, withBasePath } from '@/lib/base'

export const dynamic = 'force-dynamic'

const sitemap = async (): Promise<MetadataRoute.Sitemap> => {
  const base = siteOrigin()
  const [pages, categories, products] = await Promise.all([
    getPublishedPages(),
    getPublishedCategories(),
    findProducts({ limit: 500 }),
  ])

  const home = BASE_PATH ? `${base}${BASE_PATH}` : `${base}/`
  const entries: MetadataRoute.Sitemap = [{ url: home, changeFrequency: 'weekly', priority: 1 }]
  for (const page of pages) {
    if (page.slug) entries.push({ url: `${base}${withBasePath(`/${page.slug}`)}`, changeFrequency: 'monthly', priority: 0.6 })
  }
  for (const category of categories) {
    entries.push({ url: `${base}${withBasePath(getCategoryPath(category))}`, changeFrequency: 'weekly', priority: 0.8 })
  }
  for (const product of products.docs) {
    entries.push({
      url: `${base}${withBasePath(getProductPath(product))}`,
      lastModified: new Date(product.updatedAt),
      changeFrequency: 'weekly',
      priority: 0.7,
    })
  }
  return entries
}

export default sitemap
