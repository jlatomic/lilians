import type { Config } from '@/payload-types'
import { cache } from 'react'
import { getPayloadClient } from './payload'

export type SiteSettings = Config['globals']['ajustes']
export type HomeContent = Config['globals']['inicio']

export const DEFAULT_SETTINGS: Partial<SiteSettings> = {
  nombreSitio: "Lilian's Artesanía",
  pieTexto1: "Lilian's Artesanía    WhatsApp: +34 722 500 927",
  pieTexto2: 'eMail: info@lilians.es',
  mostrarBuscador: true,
  mostrarBannerCookies: true,
}

export const getSiteSettings = cache(async (): Promise<SiteSettings> => {
  const payload = await getPayloadClient()
  const settings = await payload.findGlobal({ slug: 'ajustes', depth: 1 })
  return { ...DEFAULT_SETTINGS, ...settings }
})

export const getHomeContent = cache(async (): Promise<HomeContent> => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'inicio', depth: 1 })
})

export const getPageByPath = cache(async (segments: string[]): Promise<Config['collections']['paginas'] | null> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'paginas',
    where: { slug: { equals: segments.join('/') }, publicada: { equals: true } },
    limit: 1,
    depth: 1,
  })
  return docs[0] ?? null
})

export const getPublishedPages = async (): Promise<Config['collections']['paginas'][]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'paginas',
    where: { publicada: { equals: true } },
    limit: 500,
    depth: 0,
    sort: 'slug',
  })
  return docs
}

export const getPublishedCategories = async (): Promise<Config['collections']['categorias'][]> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'categorias',
    where: { publicada: { equals: true } },
    limit: 200,
    depth: 1,
    sort: ['orden', 'id'],
  })
  return docs
}
