import type { Where } from 'payload'
import { getPayloadClient } from './payload'
import { PRODUCTS_PER_PAGE, type ProductSort } from './shop'

export type { ProductSort } from './shop'
export { SORT_OPTIONS, PRODUCTS_PER_PAGE } from './shop'

const sortFor = (sort: ProductSort): string => {
  switch (sort) {
    case 'precio-asc':
      return 'precio'
    case 'precio-desc':
      return '-precio'
    case 'nombre-asc':
      return 'nombre'
    case 'nombre-desc':
      return '-nombre'
    case 'novedades':
      return '-createdAt'
    default:
      return 'destacado,orden'
  }
}

export type ProductQuery = {
  where?: Where
  search?: string
  categoryIds?: (number | string)[]
  ofertas?: boolean
  destacados?: boolean
  page?: number
  limit?: number
  sort?: ProductSort
}

export const findProducts = async (query: ProductQuery = {}) => {
  const payload = await getPayloadClient()
  const conditions: Where[] = [{ publicado: { equals: true } }]
  if (query.where) conditions.push(query.where)
  if (query.categoryIds?.length) {
    conditions.push(
      query.ofertas
        ? { or: [{ categorias: { in: query.categoryIds } }, { precioOferta: { exists: true } }] }
        : { categorias: { in: query.categoryIds } },
    )
  } else if (query.ofertas) {
    conditions.push({ precioOferta: { exists: true } })
  }
  if (query.destacados) conditions.push({ destacado: { equals: true } })
  return payload.find({
    collection: 'productos',
    where: { and: conditions },
    ...(query.search ? { search: query.search } : {}),
    page: query.page ?? 1,
    limit: query.limit ?? PRODUCTS_PER_PAGE,
    sort: sortFor(query.sort ?? 'defecto'),
    depth: 1,
  })
}

export const findCategory = async (idExterno: number) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'categorias',
    where: { idExterno: { equals: idExterno }, publicada: { equals: true } },
    limit: 1,
    depth: 1,
  })
  return docs[0] ?? null
}

export const findCategoryBySlug = async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'categorias',
    where: { slug: { equals: slug }, publicada: { equals: true } },
    limit: 1,
    depth: 1,
  })
  return docs[0] ?? null
}

export const findProduct = async (idExterno: number) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'productos',
    where: { idExterno: { equals: idExterno }, publicado: { equals: true } },
    limit: 1,
    depth: 1,
  })
  return docs[0] ?? null
}

export const findProductBySlug = async (slug: string) => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'productos',
    where: { slug: { equals: slug }, publicado: { equals: true } },
    limit: 1,
    depth: 1,
  })
  return docs[0] ?? null
}

