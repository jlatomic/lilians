import type { Categoria, Menu, Pagina } from '@/payload-types'
import { cache } from 'react'
import { getPayloadClient } from './payload'
import { getCategoryPath } from './shop'

export type NavItem = {
  id: string
  label: string
  href: string
  newTab: boolean
  children: NavItem[]
}

export type NavTree = {
  items: NavItem[]
  flat: NavItem[]
}

const idOf = (relation: unknown): number | null => {
  if (relation === null || relation === undefined) return null
  if (typeof relation === 'object') return Number((relation as { id: number }).id)
  const value = Number(relation)
  return Number.isNaN(value) ? null : value
}

const isPage = (value: unknown): value is Pagina => typeof value === 'object' && value !== null && 'slug' in value
const isCategory = (value: unknown): value is Categoria => typeof value === 'object' && value !== null && 'slug' in value

const toNavItem = (doc: Menu): NavItem => {
  let href = '/'
  switch (doc.tipo) {
    case 'pagina':
      href = isPage(doc.pagina) && doc.pagina.slug ? `/${doc.pagina.slug}` : '/'
      break
    case 'categoria':
      href = isCategory(doc.categoria) && doc.categoria.slug ? getCategoryPath(doc.categoria) : '/productos'
      break
    case 'categorias':
      href = '/productos'
      break
    case 'url':
      href = doc.url || '/'
      break
  }
  return { id: String(doc.id), label: doc.etiqueta, href, newTab: Boolean(doc.nuevaPestana), children: [] }
}

/**
 * Árbol de navegación a partir de la colección "menu".
 * Los elementos de tipo "categorias" reciben como hijos las categorías publicadas de primer nivel.
 */
export const getNavTree = cache(async (): Promise<NavTree> => {
  const payload = await getPayloadClient()
  const { docs } = await payload.find({
    collection: 'menu',
    sort: ['orden', 'id'],
    limit: 300,
    depth: 1,
    where: { visible: { equals: true } },
  })

  const needsCategories = docs.some((doc) => doc.tipo === 'categorias')
  const categories = needsCategories
    ? (
        await payload.find({
          collection: 'categorias',
          where: { publicada: { equals: true }, mostrarEnMenu: { equals: true }, padre: { exists: false } },
          sort: ['orden', 'id'],
          limit: 100,
          depth: 0,
        })
      ).docs
    : []

  const items = new Map<string, NavItem>()
  for (const doc of docs) {
    const item = toNavItem(doc)
    if (doc.tipo === 'categorias') {
      item.children = categories.map((category) => ({
        id: `categoria-${category.id}`,
        label: category.nombre,
        href: getCategoryPath(category),
        newTab: false,
        children: [],
      }))
    }
    items.set(String(doc.id), item)
  }

  const roots: NavItem[] = []
  for (const doc of docs) {
    const item = items.get(String(doc.id))
    if (!item) continue
    const parentId = idOf(doc.padre)
    if (parentId && items.has(String(parentId))) {
      const parentDoc = docs.find((candidate) => candidate.id === parentId)
      const grandId = parentDoc ? idOf(parentDoc.padre) : null
      const target = (grandId && items.get(String(grandId))) || items.get(String(parentId))
      if (target) {
        target.children.push(item)
        continue
      }
    }
    roots.push(item)
  }

  const flat: NavItem[] = []
  const collect = (list: NavItem[]) => {
    for (const item of list) {
      flat.push(item)
      collect(item.children)
    }
  }
  collect(roots)

  return { items: roots, flat }
})
