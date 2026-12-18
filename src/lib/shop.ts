import type { Categoria, Producto } from '@/payload-types'
import { mediaUrl, type MediaLike } from './media'

export const PRODUCTS_PER_PAGE = 9
export type ProductSort = 'defecto' | 'precio-asc' | 'precio-desc' | 'nombre-asc' | 'nombre-desc' | 'novedades'

export const SORT_OPTIONS: { value: ProductSort; label: string }[] = [
  { value: 'defecto', label: 'Orden por defecto' },
  { value: 'novedades', label: 'Novedades' },
  { value: 'precio-asc', label: 'Precio: menor a mayor' },
  { value: 'precio-desc', label: 'Precio: mayor a menor' },
  { value: 'nombre-asc', label: 'Nombre: A-Z' },
  { value: 'nombre-desc', label: 'Nombre: Z-A' },
]


export type ProductLike = Pick<
  Producto,
  'id' | 'nombre' | 'slug' | 'precio' | 'precioOferta' | 'imagenPrincipal' | 'opciones' | 'controlStock' | 'stock'
> & { idExterno?: number | null }

export const formatPrice = (value: number): string =>
  new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR' }).format(value)

export const parseLegacySegment = (
  segment: string,
): { kind: 'categoria'; id: number } | { kind: 'producto'; id: number } | { kind: 'slug'; slug: string } => {
  const match = /^(.*)-(c|p)(\d+)$/.exec(segment)
  if (match) {
    return match[2] === 'c' ? { kind: 'categoria', id: Number(match[3]) } : { kind: 'producto', id: Number(match[3]) }
  }
  return { kind: 'slug', slug: segment }
}

type CategoryLike = Pick<Categoria, 'slug'> & { idExterno?: number | null }

export const getCategoryPath = (category: CategoryLike): string =>
  category.idExterno ? `/productos/${category.slug}-c${category.idExterno}` : `/productos/categoria/${category.slug}`

export const getProductPath = (product: ProductLike): string =>
  product.idExterno ? `/productos/${product.slug}-p${product.idExterno}` : `/productos/articulo/${product.slug}`

export const hasOferta = (product: Pick<Producto, 'precio' | 'precioOferta'>): boolean =>
  typeof product.precioOferta === 'number' && product.precioOferta < product.precio

export const finalPrice = (product: Pick<Producto, 'precio' | 'precioOferta'>): number =>
  hasOferta(product) ? (product.precioOferta as number) : product.precio

export const discountPercent = (product: Pick<Producto, 'precio' | 'precioOferta'>): number =>
  hasOferta(product) ? Math.round((1 - (product.precioOferta as number) / product.precio) * 100) : 0

export type ProductOption = { nombre: string; valores: { nombre: string; modificador: number }[] }

export const parseOptions = (product: Pick<Producto, 'opciones'>): ProductOption[] =>
  (product.opciones ?? []).map((opcion) => ({
    nombre: opcion.nombre,
    valores: (opcion.valores ?? []).map((valor) => ({
      nombre: valor.nombre,
      modificador: typeof valor.modificador === 'number' ? valor.modificador : 0,
    })),
  }))

export type ProductImage = { url: string | null; alt: string; width?: number; height?: number }

const toImage = (media: MediaLike, alt: string): ProductImage | null => {
  const url = mediaUrl(media, 'gallery')
  if (!url) return null
  const doc = typeof media === 'object' ? media : null
  const sized = doc?.sizes?.gallery
  return { url, alt, width: sized?.width ?? doc?.width ?? undefined, height: sized?.height ?? doc?.height ?? undefined }
}

export const productImages = (product: Pick<Producto, 'nombre' | 'imagenPrincipal' | 'galeria'>): ProductImage[] => {
  const images: ProductImage[] = []
  const main = toImage(product.imagenPrincipal, (product.imagenPrincipal as { alt?: string } | undefined)?.alt ?? product.nombre)
  if (main) images.push(main)
  for (const item of product.galeria ?? []) {
    const image = toImage(item.image, item.alt || product.nombre)
    if (image) images.push(image)
  }
  return images
}

export const productCardImage = (product: Pick<Producto, 'nombre' | 'imagenPrincipal'>): ProductImage | null => {
  const media = product.imagenPrincipal
  const url = mediaUrl(media, 'card')
  if (!url) return null
  const doc = typeof media === 'object' ? media : null
  return {
    url,
    alt: doc?.alt || product.nombre,
    width: doc?.sizes?.card?.width ?? doc?.width ?? undefined,
    height: doc?.sizes?.card?.height ?? doc?.height ?? undefined,
  }
}

export const isAgotado = (product: Pick<Producto, 'controlStock' | 'stock'>): boolean =>
  Boolean(product.controlStock) && (product.stock ?? 0) <= 0

export type CategoryTreeNode = Categoria & { hijos?: CategoryTreeNode[] }

export const buildCategoryTree = (categories: Categoria[]): CategoryTreeNode[] => {
  const byParent = new Map<number | null, Categoria[]>()
  for (const category of categories) {
    const parent = typeof category.padre === 'object' && category.padre ? category.padre.id : null
    const list = byParent.get(parent) ?? []
    list.push(category)
    byParent.set(parent, list)
  }
  const build = (parent: number | null): CategoryTreeNode[] =>
    (byParent.get(parent) ?? []).map((category) => ({ ...category, hijos: build(category.id) }))
  return build(null)
}
