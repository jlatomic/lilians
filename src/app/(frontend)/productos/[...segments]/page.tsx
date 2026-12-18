import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import { RichText } from '@payloadcms/richtext-lexical/react'
import { Breadcrumb, ShopHero } from '@/components/shop/ShopParts'
import CategoryTiles from '@/components/shop/CategoryTiles'
import ProductGrid from '@/components/shop/ProductGrid'
import Pagination from '@/components/shop/Pagination'
import SortSelect from '@/components/shop/SortSelect'
import BuyPanel from '@/components/shop/BuyPanel'
import ProductGallery from '@/components/shop/ProductGallery'
import {
  buildCategoryTree,
  getCategoryPath,
  getProductPath,
  hasOferta,
  parseLegacySegment,
  productImages,
} from '@/lib/shop'
import {
  findCategory,
  findCategoryBySlug,
  findProduct,
  findProductBySlug,
  findProducts,
  PRODUCTS_PER_PAGE,
  SORT_OPTIONS,
  type ProductSort,
} from '@/lib/shopServer'
import { getPublishedCategories, getSiteSettings } from '@/lib/site'

export const metadata: Metadata = { title: 'Tienda' }

const toSort = (value?: string | string[]): ProductSort => {
  const raw = Array.isArray(value) ? value[0] : value
  return SORT_OPTIONS.some((option) => option.value === raw) ? (raw as ProductSort) : 'defecto'
}

type Props = {
  params: Promise<{ segments: string[] }>
  searchParams: Promise<Record<string, string | string[] | undefined>>
}

const ShopSegmentPage = async ({ params, searchParams }: Props) => {
  const { segments } = await params
  const query = await searchParams
  if (segments.length === 2 && segments[0] === 'cart') redirect('/productos/carrito')
  if (segments.length === 2 && segments[0] === 'signIn') redirect('/productos')
  if (segments.length !== 1 && segments.length !== 2) notFound()
  const [first, second] = segments

  let categoryId: number | null = null
  let categorySlug: string | null = null
  let productId: number | null = null
  let productSlug: string | null = null

  if (segments.length === 2) {
    if (first === 'categoria') categorySlug = second
    else if (first === 'articulo') productSlug = second
    else notFound()
  } else {
    const parsed = parseLegacySegment(first)
    if (parsed.kind === 'categoria') categoryId = parsed.id
    else if (parsed.kind === 'producto') productId = parsed.id
    else categorySlug = parsed.slug
  }

  if (productSlug === null && productId === null) {
    const category = categoryId !== null ? await findCategory(categoryId) : await findCategoryBySlug(categorySlug ?? '')
    if (category) {
      if (categoryId !== null && first !== `${category.slug}-c${category.idExterno}`) {
        redirect(getCategoryPath(category))
      }
      return <CategoryView category={category} query={query} />
    }
  }

  const product = productId !== null ? await findProduct(productId) : await findProductBySlug(productSlug ?? '')
  if (product) {
    if (productId !== null && first !== `${product.slug}-p${product.idExterno}`) {
      redirect(getProductPath(product))
    }
    return <ProductView product={product} />
  }

  notFound()
}

const CategoryView = async ({
  category,
  query,
}: {
  category: Awaited<ReturnType<typeof findCategory>> & object
  query: Record<string, string | string[] | undefined>
}) => {
  const page = Math.max(1, Math.floor(Number(Array.isArray(query.page) ? query.page[0] : query.page)) || 1)
  const orden = toSort(query.orden)
  const [settings, categories, result] = await Promise.all([
    getSiteSettings(),
    getPublishedCategories(),
    findProducts({ categoryIds: [category.id], ofertas: Boolean(category.esOfertas), page, sort: orden }),
  ])
  const tree = buildCategoryTree(categories)
  const node = tree.find((item) => item.id === category.id)
  const crumbs: { label: string; href?: string }[] = []
  if (typeof category.padre === 'object' && category.padre) {
    crumbs.push({ label: category.padre.nombre, href: getCategoryPath(category.padre) })
  }
  crumbs.push({ label: category.nombre })
  const path = getCategoryPath(category)

  return (
    <>
      <ShopHero titulo={settings.tituloTienda || 'Tienda'} imagen={settings.imagenTienda} />
      <div className="contenedor pb-20 pt-4">
        <Breadcrumb items={crumbs} />
        <h1 className="mt-3">{category.nombre}</h1>
        {category.descripcion && (
          <div className="texto-rico mt-4 max-w-3xl">
            <RichText data={category.descripcion} />
          </div>
        )}
        {node?.hijos && node.hijos.length > 0 && (
          <div className="mt-8">
            <CategoryTiles categories={node.hijos} />
          </div>
        )}
        <div className="mt-10 flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl md:text-[28px]">Productos</h2>
          <SortSelect value={orden} params={{ orden: orden === 'defecto' ? undefined : orden }} />
        </div>
        <div className="mt-6">
          <ProductGrid products={result.docs} />
        </div>
        <Pagination
          page={result.page ?? 1}
          perPage={PRODUCTS_PER_PAGE}
          total={result.totalDocs}
          basePath={path}
          params={{ orden: orden === 'defecto' ? undefined : orden }}
        />
      </div>
    </>
  )
}

const ProductView = async ({ product }: { product: Awaited<ReturnType<typeof findProduct>> & object }) => {
  const [settings, categories] = await Promise.all([getSiteSettings(), getPublishedCategories()])
  const images = productImages(product)
  const firstCategory = Array.isArray(product.categorias) ? product.categorias[0] : null
  const categoryDoc =
    firstCategory && typeof firstCategory === 'object'
      ? firstCategory
      : categories.find((item) => item.id === firstCategory)
  const parent =
    categoryDoc && typeof categoryDoc.padre === 'object' && categoryDoc.padre ? categoryDoc.padre : null
  const crumbs: { label: string; href?: string }[] = []
  if (parent) crumbs.push({ label: parent.nombre, href: getCategoryPath(parent) })
  if (categoryDoc) crumbs.push({ label: categoryDoc.nombre, href: getCategoryPath(categoryDoc) })

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.nombre,
    image: images.map((image) => image.url),
    sku: product.sku || undefined,
    description: product.seoDescription || undefined,
    offers: {
      '@type': 'Offer',
      price: hasOferta(product) ? product.precioOferta : product.precio,
      priceCurrency: 'EUR',
      availability: product.controlStock && (product.stock ?? 0) <= 0 ? 'https://schema.org/OutOfStock' : 'https://schema.org/InStock',
      itemCondition: 'https://schema.org/NewCondition',
    },
  }

  return (
    <>
      <ShopHero titulo={settings.tituloTienda || 'Tienda'} imagen={settings.imagenTienda} />
      <div className="contenedor pb-20 pt-4">
        <Breadcrumb items={crumbs.length ? crumbs : [{ label: product.nombre }]} />
        <div className="mt-6 grid gap-10 md:grid-cols-2 md:gap-14">
          <ProductGallery images={images} name={product.nombre} />
          <div>
            <h1 className="text-[26px] text-tinta md:text-[32px]">{product.nombre}</h1>
            <BuyPanel product={product} />
            {product.descripcion && (
              <>
                <h2 className="mt-10 text-xl text-tinta">Información del producto</h2>
                <div className="texto-rico mt-3">
                  <RichText data={product.descripcion} />
                </div>
              </>
            )}
          </div>
        </div>
      </div>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
      />
    </>
  )
}

export default ShopSegmentPage
